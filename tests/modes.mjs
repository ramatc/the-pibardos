import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 800 },
  });
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    window.time = 500;
    window.run = (n = 1) => {
      while (n--) window.next((window.time += 100));
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const run = (n) => page.evaluate((n) => window.run(n), n);
  const click = (label) =>
    page.getByRole("button", { name: label, exact: true }).click();
  const key = (k) => page.keyboard.press(k);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  const snap = async (name) => {
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, name + ".png") });
  };
  await run();
  await click("Opciones");
  await page.locator("#level").selectOption("2");
  await page.reload();
  await run();
  await click("Opciones");
  assert.equal(await page.locator("#level").inputValue(), "2");
  await click("Entrenamiento");
  await key("Enter");
  await run(5);
  await key("x");
  await run(2);
  assert.match(await state(), /Entrenamiento.*Áreas/);
  await page.keyboard.down("d");
  await run(17);
  await page.keyboard.up("d");
  await key("g");
  await run(6);
  assert.match(await state(), /Daño 75/);
  await snap("lab");
  await key("Backspace");
  await run();
  assert.match(await state(), /Daño 0/);
  await key("Escape");
  await run();
  await click("Arcade");
  await run();
  await key("Enter");
  await run(5);
  assert.match(await state(), /Arcade 1\/3/);
  await key("Enter");
  await run(200);
  assert.doesNotMatch(await state(), /J1 1000/);
  await key("Escape");
  await run();
  await click("Pibardolimpiadas");
  await click("Todos CPU");
  await page.locator("#bronze").check();
  await snap("bracket");
  for (let i = 0; i < 4; i++) {
    await click("Pelear");
    await run(2);
    await key("Enter");
    const result = await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const methods = [
        "drawImage",
        "fillText",
        "fillRect",
        "strokeRect",
        "stroke",
        "fill",
      ];
      for (const m of methods) ctx[m] = () => {};
      for (
        let n = 0;
        n < 5400 && !canvas.getAttribute("aria-label").includes("Ganó");
        n++
      )
        window.run();
      for (const m of methods) delete ctx[m];
      return canvas.getAttribute("aria-label");
    });
    assert.match(result, /Ganó/);
    await key("Enter");
    await run();
  }
  assert.match(await page.locator("#panel").innerText(), /CAMPEÓN/i);
  await page
    .locator(".faces")
    .evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
    );
  await snap("podium");
  await page.reload();
  await run();
  await click("Salón de la Fama");
  assert.match(await page.locator("#panel").innerText(), /Oro:/i);
  await snap("hall");
  await click("Arcade");
  await key("d");
  for (let fight = 1; fight <= 3; fight++) {
    if (fight === 1) await key("Enter");
    await run();
    assert.ok((await state()).includes("Arcade " + fight + "/3"));
    await key("Enter");
    await page.evaluate(() => {
      window.run(12);
      window.next((window.time += 50));
      const canvas = document.querySelector("canvas"),
        ctx = canvas.getContext("2d");
      const methods = [
        "drawImage",
        "fillText",
        "fillRect",
        "strokeRect",
        "stroke",
        "fill",
      ];
      for (const m of methods) ctx[m] = () => {};
      const send = (code, down) =>
        window.dispatchEvent(
          new KeyboardEvent(down ? "keydown" : "keyup", { code }),
        );
      send("KeyD", true);
      for (
        let n = 0;
        n < 4000 && !canvas.getAttribute("aria-label").includes("Ganó");
        n++
      ) {
        send("KeyD", true);
        send("KeyF", n % 2 === 0);
        window.run();
      }
      send("KeyD", false);
      send("KeyF", false);
      for (const m of methods) delete ctx[m];
      window.run();
    });
    assert.match(await state(), /Ganó J1/);
    if (fight < 3) await key("Enter");
  }
  await snap("arcade");
  await key("Enter");
  await run();
  assert.match(await state(), /Inicio/);
  await page.evaluate(() => {
    navigator.getGamepads = () => {
      throw new Error("Unavailable");
    };
    window.run();
  });
  await page.evaluate(() => {
    window.pads = [
      { axes: [1, 0], buttons: [] },
      { axes: [-1, 0], buttons: [] },
    ];
    navigator.getGamepads = () => window.pads;
  });
  await key("Enter");
  await key("Enter");
  await run(25);
  await page.evaluate(() => {
    window.pads[1].buttons[2] = { pressed: true };
    window.run(5);
  });
  assert.match(await state(), /J1 925/);
  assert.deepEqual(errors, []);
  console.log(
    "Options, training, Arcade CPU, all four cup matches, podium and history OK",
  );
} finally {
  await browser.close();
}
