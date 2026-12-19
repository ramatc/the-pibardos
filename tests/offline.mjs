import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 1366, height: 768 },
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (/^https?:/.test(req.url())) errors.push("External request");
  });
  await page.addInitScript(() => {
    const Original = window.Image;
    window.sheets = [];
    window.Image = class extends Original {
      constructor(...args) {
        super(...args);
        window.sheets.push(this);
      }
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const sizes = await page.evaluate(async () => {
    await Promise.all(window.sheets.map((img) => img.decode()));
    return window.sheets.map((img) => img.naturalWidth);
  });
  assert.equal(sizes.length, 12);
  assert.ok(sizes.every((w) => w > 0));
  const canvas = page.locator("#frame > canvas");
  await page.waitForFunction(() =>
    document
      .querySelector("canvas")
      .getAttribute("aria-label")
      .includes("Inicio"),
  );
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1024, 768],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    const box = await canvas.boundingBox();
    assert.ok(
      box.x >= 0 &&
        box.y >= 0 &&
        box.y + box.height <= height &&
        box.x + box.width <= width,
    );
    assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.01);
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() =>
    document
      .querySelector("canvas")
      .getAttribute("aria-label")
      .includes("Combate"),
  );
  const elapsed = await page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const start = await frame();
    let last;
    for (let n = 0; n < 120; n++) last = await frame();
    return last - start;
  });
  console.log(
    `Chromium offline: ${sizes.length} images decoded, desktop bounds OK; 120 animation callbacks in`,
    Math.round(elapsed),
    "ms",
  );
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.waitForFunction(() =>
    document
      .querySelector("canvas")
      .getAttribute("aria-label")
      .includes("Pausa"),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
