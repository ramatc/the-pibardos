import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    let frame,
      time = 100;
    window.requestAnimationFrame = (fn) => {
      frame = fn;
      return 1;
    };
    window.advance = (n = 1) => {
      while (n--) frame((time += 100));
    };
    window.pad = { index: 0, buttons: [], axes: [0, 0] };
    navigator.getGamepads = () => (window.connected ? [pad] : []);
  });
  await page.goto(pathToFileURL(resolve("dist/web/index.html")).href);
  await page.evaluate(() => advance(2));
  await page.locator('[data-home="0"]').click();
  for (const key of ["Enter", "Enter"]) {
    await page.keyboard.press(key);
    await page.evaluate(() => advance(2));
  }
  await page.waitForTimeout(700);
  const states = await page.evaluate(() => {
    const canvas = document.querySelector("#frame>canvas");
    const send = (code, on) =>
      window.dispatchEvent(
        new KeyboardEvent(on ? "keydown" : "keyup", { code }),
      );
    advance(40);
    for (let n = 0; n < 170 && !canvas.ariaLabel.includes("Gan"); n++) {
      send("KeyD", true);
      advance(3);
      send("KeyD", false);
      send("KeyH", true);
      advance(2);
      send("KeyH", false);
      advance(7);
    }
    const log = [canvas.ariaLabel];
    send("KeyC", true);
    send("KeyC", false);
    advance();
    log.push(canvas.ariaLabel);
    window.connected = true;
    for (let n = 0; n < 22; n++) {
      pad.buttons[n % 2] = { pressed: true };
      advance();
      pad.buttons[n % 2].pressed = false;
    }
    log.push(canvas.ariaLabel);
    send("Enter", true);
    advance(20);
    send("Enter", false);
    canvas.click();
    advance();
    log.push(canvas.ariaLabel);
    pad.buttons[1].pressed = true;
    advance(20);
    log.push(canvas.ariaLabel);
    pad.buttons[1].pressed = false;
    canvas.dispatchEvent(new PointerEvent("pointerdown"));
    advance(5);
    canvas.dispatchEvent(new MouseEvent("click", { detail: 1 }));
    advance();
    log.push(canvas.ariaLabel);
    pad.buttons[0].pressed = true;
    advance();
    log.push(canvas.ariaLabel);
    return log;
  });
  for (const state of states.slice(0, -1)) assert.match(state, /Ganó J1/);
  assert.doesNotMatch(states.at(-1), /Ganó|Inicio/);
  assert.deepEqual(errors, []);
  console.log(
    "KO: selection, pad mash, held Enter, tap, held B and fresh A OK",
  );
} finally {
  await browser.close();
}
