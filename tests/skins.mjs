import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 600 },
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.drawn = new Set();
    window.poses = new Set();
    window.portraits = new Set();
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
      if (img.alt === "Retratos de skins")
        window.portraits.add(Number(args[0] > 0) + 2 * Number(args[1] > 0));
      if (img.alt?.startsWith("Disfraz:") && args.length === 8) {
        window.drawn.add(img.alt);
        window.poses.add(img.alt + ":" + args[1]);
      }
      return draw.call(this, img, ...args);
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.keyboard.press("Enter");
  const canvas = page.locator("#frame>canvas");
  const toggle = async (x) => {
    const b = await canvas.boundingBox();
    await page.mouse.click(
      b.x + (x * b.width) / 640,
      b.y + (275 * b.height) / 360,
    );
  };
  await toggle(242);
  await toggle(397);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("pibardos.skin.v1.1")),
    "2",
  );
  await page.reload();
  await page.keyboard.press("Enter");
  const both = () =>
    page.waitForFunction(() => window.drawn.size === 2, null, {
      timeout: 4000,
    });
  const portraits = async (ids) => {
    await page.waitForFunction((n) => window.portraits.size === n, ids.length, {
      timeout: 4000,
    });
    assert.deepEqual(
      await page.evaluate(() => [...window.portraits].sort()),
      ids,
    );
  };
  await portraits([1, 2]);
  for (const key of ["d", "ArrowRight", "Enter", "Enter"])
    await page.keyboard.press(key);
  await page.waitForTimeout(1650);
  await page.evaluate(() => window.drawn.clear());
  await both();
  assert.match(
    await canvas.getAttribute("aria-label"),
    /J1 LIZORZO · J2 GASTY/,
  );
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "skins.png") });
  await page.keyboard.press("h");
  await page.waitForFunction(
    () => window.poses.has("Disfraz: LUFFY:444"),
    null,
    { timeout: 3000 },
  );
  await page.reload();
  await page.keyboard.press("Enter");
  await toggle(242);
  await toggle(397);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("pibardos.skin.v1.1")),
    "3",
  );
  await toggle(242);
  await toggle(397);
  await page.reload();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => window.drawn.size), 0);
  await portraits([]);
  await toggle(87);
  await toggle(552);
  await toggle(242);
  await toggle(397);
  await page.waitForTimeout(160);
  await portraits([0, 1, 2, 3]);
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "disfraces.png") });
  await toggle(242);
  await toggle(397);
  await toggle(242);
  await toggle(397);
  await page.reload();
  await page.keyboard.press("Enter");
  await portraits([0, 3]);
  for (const key of ["ArrowLeft", "ArrowLeft", "Enter", "Enter"])
    await page.keyboard.press(key);
  await page.waitForTimeout(1650);
  await page.evaluate(() => window.drawn.clear());
  await both();
  assert.deepEqual(await page.evaluate(() => Array.from(window.drawn).sort()), [
    "Disfraz: BARAKA",
    "Disfraz: COURTOIS",
  ]);
  assert.match(await canvas.getAttribute("aria-label"), /J1 RAMA · J2 LLANOS/);
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "skins2.png") });
  await page.keyboard.press("h");
  await page.waitForFunction(
    () => window.poses.has("Disfraz: BARAKA:470"),
    null,
    { timeout: 3000 },
  );
  await page.reload();
  await page.keyboard.press("Enter");
  for (const x of [87, 242, 242, 397, 397, 552]) await toggle(x);
  for (const [keys, names, shot] of [
    [[], ["EZREAL", "RAGNAR"], "nordicos"],
    [["a", "ArrowRight"], ["CHICO BESTIA", "EZIO AUDITORE"], "asesinos"],
  ]) {
    await page.reload();
    await page.keyboard.press("Enter");
    await portraits([0, 1, 2, 3]);
    if (!keys.length && process.env.TOOL_ROOT)
      await canvas.screenshot({ path: resolve(root, "nuevas-skins.png") });
    for (const key of [...keys, "Enter", "Enter"])
      await page.keyboard.press(key);
    await page.waitForTimeout(1650);
    await both();
    assert.deepEqual(
      await page.evaluate(() => [...window.drawn].sort()),
      names.map((n) => "Disfraz: " + n),
    );
    if (process.env.TOOL_ROOT)
      await canvas.screenshot({ path: resolve(root, shot + ".png") });
    await page.keyboard.press("h");
    await page.waitForFunction(
      () => [...window.poses].some((p) => p.endsWith(":425")),
      null,
      { timeout: 3000 },
    );
  }
  assert.deepEqual(errors, []);
  console.log("Skins selection, reload, fight and originals OK");
} finally {
  await browser.close();
}
