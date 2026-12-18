import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 820 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 1000)),
  );
  const press = (k) => page.keyboard.press(k);
  const wait = (n) => page.clock.runFor(n);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "open.png"),
  });
  await press("Enter");
  await wait(1600);
  await page.keyboard.down("d");
  await wait(1550);
  await page.keyboard.up("d");
  await press("h");
  await wait(340);
  console.log(await state());
  assert.match(await state(), /880/);
  await press("Escape");
  await wait(40);
  assert.match(await state(), /Pausa/);
  await press("Escape");
  await wait(500);
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "fight.png"),
  });
  await page.keyboard.down("d");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.keyboard.up("d");
  await wait(50);
  assert.match(await state(), /Pausa/);
  await press("Escape");
  for (let i = 0; i < 32 && !(await state()).includes("Ganó"); i++) {
    await page.keyboard.down("d");
    await wait(270);
    await page.keyboard.up("d");
    await press("h");
    await wait(870);
  }
  console.log(await state());
  assert.match(await state(), /Ganó J1/);
  await press("Enter");
  await wait(1550);
  assert.match(await state(), /1000.*1000/);
  assert.deepEqual(errors, []);
  console.log("Revancha OK");
} finally {
  await browser.close();
}
