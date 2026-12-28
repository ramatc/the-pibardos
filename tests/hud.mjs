import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(resolve(process.env.TOOL_ROOT || ".", "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    let frame;
    let time = 100;
    window.requestAnimationFrame = (callback) => { frame = callback; return 1; };
    window.advance = (n = 1) => {
      while (n--) frame((time += 1000 / 60));
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.locator("#startGame").click();
  await page.keyboard.press("Enter");
  await page.evaluate(() => window.advance(2));
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  const grid = await page.evaluate(() => {
    const canvas = document.querySelector("#frame > canvas");
    const ctx = canvas.getContext("2d");
    window.advance(85);
    let segments = 0;
    let rectangles = 0;
    const rect = ctx.fillRect;
    ctx.fillRect = function (x, y, w, h) {
      rectangles++;
      if (y === 28 && w === 1 && h === 12) segments++;
      return rect.call(this, x, y, w, h);
    };
    window.advance(60);
    delete ctx.fillRect;
    const bars = [10, 365].map((x) => {
      const { data } = ctx.getImageData(x, 28, 257, 12);
      return data.reduce((hash, pixel) => (Math.imul(hash, 31) + pixel) | 0, 0);
    });
    return { segments, rectangles, bars, state: canvas.getAttribute("aria-label") };
  });
  console.log("HUD rectangles / 60 frames:", grid.rectangles, "marks:", grid.segments, "bar pixels:", grid.bars);
  assert.match(grid.state, /^Combate · J1 1000 · J2 1000/);
  assert.equal(grid.segments, 0, "Health dividers must not be submitted as individual rectangles");
  assert.deepEqual(grid.bars, [-103570641, -1312566679], "Health-bar pixels must match the original HUD");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
