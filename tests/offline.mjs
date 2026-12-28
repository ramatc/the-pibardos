import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");

const webHtml = readFileSync("dist/web/index.html", "utf8");
const referenced = [...new Set(Array.from(webHtml.matchAll(/art\/([a-z0-9]+\.png)/g), (match) => match[1]))].sort();
const shipped = readdirSync("dist/web/art").sort();
assert.ok(referenced.length > 0, "Web build must reference its art");
assert.deepEqual(shipped, referenced, "Web build must ship exactly the PNGs it references");
{
  const standalone = readFileSync("dist/index.html", "utf8");
  const embedded = new Set(Array.from(
    standalone.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]+)/g),
    (match) => match[1],
  ));
  for (const file of referenced) {
    assert.ok(
      embedded.has(readFileSync(resolve("dist/web/art", file)).toString("base64")),
      `Standalone build is missing ${file}`,
    );
  }
}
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
    window.notes = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.notes++;
      return start.apply(this, args);
    };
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
  assert.ok(await page.locator('link[rel="icon"]').count(), "embedded favicon");
  await page.locator('link[rel="icon"]').evaluate(async (link) => {
    const image = new Image();
    image.src = link.href;
    await image.decode();
  });
  const title = page.locator("#cover");
  assert.ok(await title.isVisible(), "Arcade cover on launch");
  await title.locator("img").evaluate((img) => img.decode());
  if (process.env.TOOL_ROOT)
    await page.screenshot({ path: resolve(root, "cover.png") });
  assert.equal(await page.evaluate(() => window.notes), 0);
  await page.locator("#theme").click();
  assert.equal(
    await page.locator("#theme").getAttribute("aria-pressed"),
    "true",
  );
  await page.waitForFunction(() => window.notes >= 4, null, { timeout: 3000 });
  await page.locator("#theme").click();
  const stopped = await page.evaluate(() => window.notes);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => window.notes), stopped);
  await page.locator("#startGame").click();
  assert.ok(await title.isHidden());
  await page.locator('[data-mode="5"]').click();
  await page.locator("#bindings").click({ timeout: 2000 });
  await page.locator("#bind0-0").selectOption("1");
  assert.equal(await page.locator("#bind0-1").inputValue(), "0");
  await page.locator("#bind2-0").selectOption("5");
  await page.reload();
  await page.locator("#startGame").click();
  assert.match(await page.locator("section").innerText(), /G F H/);
  await page.locator('[data-mode="5"]').click();
  await page.locator("#bindings").click();
  assert.equal(await page.locator("#bind2-5").inputValue(), "0");
  await page.locator("#resetBindings").click();
  assert.match(await page.locator("section").innerText(), /F G H/);
  await page.locator('[data-mode="0"]').click();
  await page.keyboard.press("Escape");
  assert.ok(await title.isVisible());
  await page.keyboard.press("Enter");
  assert.ok(await title.isHidden());
  const sizes = await page.evaluate(async () => {
    await Promise.all(window.sheets.map((img) => img.decode()));
    return window.sheets.map((img) => img.naturalWidth);
  });
  assert.ok(sizes.length > 0 && sizes.every((w) => w > 0));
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
