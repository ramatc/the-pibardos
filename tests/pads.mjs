import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    window.now = 100;
    window.pads = [0, 1].map((index) => ({ index, buttons: [], axes: [0, 0] }));
    navigator.getGamepads = () => window.pads;
    window.frame = (n = 1) => {
      while (n--) window.next((window.now += 1000 / 60));
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const run = (n) => page.evaluate((n) => window.frame(n), n);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  const button = (id, side = 0) =>
    page.evaluate(
      ([key, index]) => {
        const pad = window.pads[index];
        pad.buttons[key] = { pressed: true };
        window.frame(3);
        pad.buttons[key] = { pressed: false };
        window.frame(2);
      },
      [id, side],
    );
  await page.evaluate(() => localStorage.setItem("pibardos.lastMode.v1", "1"));
  await page.reload();
  await run(4);
  await button(5);
  assert.ok(await page.locator("#difficulty").isVisible());
  await button(1);
  await button(12);
  await button(9);
  assert.ok(await page.locator("#cover").isHidden());
  await button(15);
  assert.match(await state(), /J1 LIZORZO/);
  await button(15, 1);
  assert.match(await state(), /J2 GASTY/);
  await button(5);
  assert.match(await state(), /EL MC/);
  for (const name of [
    "FÁBRICA DHARMA", "ERROR 500", "GESELL", "ANDÉN DE LINIERS", "POTRERO DE MATADEROS",
    "TERRAZA DE NAÓN", "PIZZERÍA DE GUARDIA", "GYM ATENEO", "LARRAP", "EL MC",
  ]) {
    await button(5);
    assert.ok((await state()).includes(name), name + " pad rotation");
  }
  const beforeProfile = await state();
  await button(3, 1);
  assert.match(await state(), /Ficha · GASTY/);
  await button(15);
  await button(0);
  assert.match(await state(), /Vista previa: TURNO TARDE/);
  await button(1);
  assert.equal(await state(), beforeProfile);
  await button(7);
  assert.ok(await page.locator("#difficulty").isVisible());
  await button(14);
  assert.ok(
    await page.locator('[data-level="0"][data-active=true]').isVisible(),
  );
  await button(0);
  assert.equal(
    await page.locator("nav button[aria-current=true]").textContent(),
    "Arcade",
  );
  await button(6);
  await button(0);
  await button(9);
  await run(85);
  assert.match(await state(), /Combate/);
  await button(6);
  assert.match(await state(), /Torito/);
  await page.evaluate(() => {
    window.pads[0].axes = [1, 0];
    window.frame(18);
    window.pads[0] = null;
    window.frame(3);
  });
  assert.match(await state(), /Pausa/);
  await page.evaluate(() => {
    window.pads[0] = { index: 0, buttons: [], axes: [0, 0] };
    window.frame(8);
  });
  assert.match(await state(), /Pausa/);
  await button(9);
  assert.match(await state(), /Combate/);
  await button(9);
  await button(1);
  assert.match(await state(), /Inicio/);
  await page.getByRole("button", { name: "Opciones" }).click();
  await page.locator("#deadzone").fill("60");
  await page.locator("#sensitivity").fill("40");
  await page.reload();
  await run(3);
  await page.getByRole("button", { name: "Opciones" }).click();
  assert.equal(await page.locator("#deadzone").inputValue(), "60");
  assert.equal(await page.locator("#sensitivity").inputValue(), "40");
  await page.keyboard.press("Escape");
  await run(2);
  await page.evaluate(() => {
    window.pads[0].axes = [0.42, 0];
    window.frame(5);
  });
  assert.match(await state(), /J1 RAMA/);
  await page.evaluate(() => {
    window.pads[0].axes = [1, 0];
    window.frame(15);
  });
  assert.match(await state(), /J1 LIZORZO/);
  await page.evaluate(() => {
    window.pads[0].axes = [0, 0];
    window.frame(2);
  });
  await button(6);
  assert.equal(await page.locator("#panel").isVisible(), true);
  await page.locator('[data-mode="5"]').click();
  await page.locator("#bindings").click();
  await page.locator("#bind2-7").selectOption("0");
  await page.locator('[data-mode="0"]').click();
  await button(0);
  await button(9);
  await run(85);
  assert.match(await state(), /Combate/);
  const before = await state();
  await button(0);
  assert.notEqual(await state(), before, "A now triggers the fighter's taunt");
  assert.deepEqual(errors, []);
  console.log(
    "Simulated dual-pad selection, modes, unplug/pause, reconnect, sensitivity and dead zone OK",
  );
} finally {
  await browser.close();
}
