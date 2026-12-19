import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    window.time = 100;
    window.run = (n = 1) => {
      while (n--) window.next((window.time += 100));
    };
  });
  const run = () => page.evaluate(() => window.run());
  const state = () => page.locator("#frame>canvas").getAttribute("aria-label");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const enter = () => page.keyboard.press("Enter");
  const panel = page.locator("#panel");
  const shot = async (name) => {
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, name + ".png") });
  };
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await run();
  await click("Carrera");
  await shot("career-roster");
  await click("LIZORZO");
  for (let n = 0; n < 4; n++) {
    assert.match(await panel.innerText(), n < 3 ? /Fecha/i : /Final/i);
    await page.locator("[data-train]").first().click();
    if (n === 0) {
      await shot("career-event");
      await page.reload();
      await run();
      await click("Carrera");
      await click("LIZORZO");
      assert.equal(await page.locator("[data-train]").count(), 0);
    }
    await page.locator("[data-answer]").first().click();
    if (n === 1) await shot("career-hub");
    if (n === 3) assert.match(await panel.innerText(), /GESELL/);
    await click("Pelear");
    await run();
    const label = await state();
    assert.ok(label.includes("Carrera " + (n + 1) + "/4"), label);
    assert.match(label, /Foco [1-8]/);
    if (n === 0) assert.match(label, /Energía 10%/);
    await enter();
    await page.evaluate(() => {
      const c = document.querySelector("canvas"),
        ctx = c.getContext("2d");
      const methods = [
        "drawImage",
        "fillText",
        "fillRect",
        "strokeRect",
        "stroke",
        "fill",
      ];
      for (const m of methods) ctx[m] = () => {};
      window.run(12);
      window.next((window.time += 50));
      const send = (code, down) =>
        window.dispatchEvent(
          new KeyboardEvent(down ? "keydown" : "keyup", { code }),
        );
      for (
        let i = 0;
        i < 4000 && !c.getAttribute("aria-label").includes("Ganó");
        i++
      ) {
        send("KeyD", true);
        send("KeyF", i % 2 === 0);
        window.run();
      }
      send("KeyD", false);
      send("KeyF", false);
      for (const m of methods) delete ctx[m];
      window.run();
    });
    assert.match(await state(), /Ganó/);
    await enter();
    await run();
  }
  assert.match(await panel.innerText(), /Temporada terminada/i);
  await shot("career-end");
  await click("Versus");
  await run();
  await enter();
  await run();
  assert.doesNotMatch(await state(), /Carrera|Foco/);
  await page.reload();
  await run();
  await click("Carrera");
  await click("LIZORZO");
  assert.match(await panel.innerText(), /Temporada terminada/i);
  await click("Salón de la Fama");
  assert.match(await panel.innerText(), /Carrera/);
  assert.deepEqual(errors, []);
  console.log(
    "Four career matches, training, events, saves, finale, history and exit OK",
  );
} finally {
  await browser.close();
}
