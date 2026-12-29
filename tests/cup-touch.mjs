import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.nextFrame = fn;
      return 1;
    };
    let time = 500;
    window.run = (n = 1) => {
      while (n--) window.nextFrame((time += 100));
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const run = (n) => page.evaluate((n) => window.run(n), n);
  const canvas = page.locator("#frame > canvas");
  const state = () => canvas.getAttribute("aria-label");
  const tap = (name) => page.getByRole("button", { name, exact: true }).tap();
  const touchCanvas = () => canvas.tap({ position: { x: 200, y: 150 } });
  await page.locator("#startGame").tap();
  await run();
  await tap("Pibardolimpiadas");
  assert.equal(await page.locator("#bronze").isChecked(), false);
  for (const name of [
    "ANDÉN DE LINIERS", "POTRERO DE MATADEROS", "TERRAZA DE NAÓN", "PIZZERÍA DE GUARDIA", "GYM ATENEO",
  ]) {
    assert.equal(await page.locator("#arenaPick option").filter({ hasText: name }).count(), 1);
  }
  await page.locator("#arenaPick").selectOption({ label: "GYM ATENEO" });
  assert.equal(await page.locator("[data-fixture]").count(), 3);
  assert.ok(await page.locator(".cup-tree").evaluate((el) => el.scrollWidth <= el.clientWidth));

  await tap("Pelear");
  await run(3);
  assert.match(await state(), /GYM ATENEO/);
  await touchCanvas();
  await run(22);
  await page.evaluate(() => {
    const right = document.querySelector('[data-touch-key="KeyD"]');
    const pointer = { bubbles: true, pointerId: 20, pointerType: "touch" };
    right.dispatchEvent(new PointerEvent("pointerdown", pointer));
    window.run(18);
    right.dispatchEvent(new PointerEvent("pointerup", pointer));
  });
  await page.locator('[data-touch-key="KeyH"]').tap();
  await run(5);
  assert.match(await state(), /J2 880/);
  await touchCanvas();
  await run();
  await tap("Pibardolimpiadas");
  assert.equal(await page.locator("[data-cup-result]").count(), 0);
  await tap("Todos CPU");

  async function play(phase) {
    await tap("Pelear");
    await run(5);
    assert.ok((await state()).startsWith(phase + " · "), await state());
    await touchCanvas();
    await page.evaluate(() => {
      const canvas = document.querySelector("#frame > canvas");
      const ctx = canvas.getContext("2d");
      const methods = ["drawImage", "fillText", "fillRect", "strokeRect", "stroke", "fill"];
      for (const method of methods) ctx[method] = () => {};
      for (let i = 0; i < 8500 && !canvas.getAttribute("aria-label").includes("Ganó"); i++) {
        window.run();
      }
      for (const method of methods) delete ctx[method];
    });
    assert.match(await state(), /Ganó/);
    await run(18);
    await touchCanvas();
    await run();
  }
  const medals = () =>
    page.locator(".cup-ceremony [data-medal]").evaluateAll((nodes) =>
      nodes.map((n) => n.dataset.medal),
    );
  for (const phase of ["SEMIFINAL 1", "SEMIFINAL 2", "FINAL"]) await play(phase);
  assert.deepEqual(await medals(), ["oro", "plata"]);
  await page.getByText("Estadísticas de la sesión", { exact: true }).tap();
  assert.equal(await page.locator("[data-cup-result]:visible").count(), 3);
  await tap("Nuevo torneo");
  await page.locator("#bronze").tap();
  for (const phase of ["SEMIFINAL 1", "SEMIFINAL 2", "TERCER PUESTO", "FINAL"])
    await play(phase);
  assert.deepEqual(await medals(), ["oro", "plata", "bronce"]);
  await tap("Nuevo torneo");
  await page.locator("#league").tap();
  for (let i = 0; i < 6; i++) await play("FECHA " + (1 + Math.floor(i / 2)) + " / 3");
  assert.equal(await page.locator("[data-standing]").count(), 4);
  assert.deepEqual(await medals(), ["oro", "plata", "bronce"]);
  assert.deepEqual(errors, []);
  console.log("Touch tournament: attack, abandoned bout excluded, both elimination formats and league podiums OK");
} finally {
  await browser.close();
}
