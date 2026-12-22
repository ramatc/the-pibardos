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
      if (img.alt === "Retrato: DODO NEÓN") window.portraits.add(0);
      if (img.alt === "Retrato: CUMPLEAÑERO") window.portraits.add(3);
      if (img.alt === "Retrato: EL TORITO") window.portraits.add(2);
      if (img.alt === "Retrato: 925 LIVE") window.portraits.add(1);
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
  assert.equal(
    await page.evaluate(() => localStorage.getItem("pibardos.skin.v1.1")),
    null,
    "A new player cannot equip Luffy",
  );
  await page.evaluate(() => {
    localStorage.setItem("pibardos.skin.v1.0", "3");
    localStorage.setItem(
      "pibardos.wardrobe.v1.0",
      JSON.stringify({ wins: 2, dates: 0 }),
    );
    localStorage.setItem(
      "pibardos.wardrobe.v1.1",
      JSON.stringify({ wins: 3, dates: 0 }),
    );
    localStorage.setItem(
      "pibardos.wardrobe.v1.2",
      JSON.stringify({ wins: 7, dates: 0 }),
    );
    localStorage.setItem(
      "pibardos.career.v1.3",
      JSON.stringify({ training: [0, 1], answers: [0, 0], results: [-1, -2] }),
    );
  });
  await page.reload();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  assert.equal(
    await page.evaluate(() => window.portraits.size),
    0,
    "Stored choices cannot bypass a lock",
  );
  for (const x of [87, 242, 397, 552]) await toggle(x);
  await page.waitForFunction(() => window.portraits.size === 3, null, {
    timeout: 3500,
  });
  assert.deepEqual(
    await page.evaluate(() => [...window.portraits].sort()),
    [1, 2, 3],
  );
  await page.keyboard.press("v");
  await page.keyboard.press("ArrowRight");
  assert.match(
    await canvas.getAttribute("aria-label"),
    /Ficha · LIZORZO.*3 victorias virtuales.*LUFFY equipada.*EZREAL bloqueada/,
  );
  await page.keyboard.press("Escape");
  for (const x of [242, 397, 552]) await toggle(x);
  assert.deepEqual(
    await page.evaluate(() =>
      [1, 2, 3].map((i) => localStorage.getItem("pibardos.skin.v1." + i)),
    ),
    ["0", "0", "0"],
  );
  await page.evaluate(() => {
    for (let id = 0; id < 4; id++) {
      localStorage.removeItem("pibardos.skin.v1." + id);
      localStorage.setItem(
        "pibardos.wardrobe.v1." + id,
        JSON.stringify({ wins: 8, dates: 0 }),
      );
    }
  });
  await page.reload();
  await page.keyboard.press("Enter");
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
  for (const wins of [11, 12]) {
    await page.evaluate((wins) => {
      for (const id of [0, 1, 2, 3]) {
        localStorage.setItem("pibardos.skin.v1." + id, "3");
        localStorage.setItem(
          "pibardos.wardrobe.v1." + id,
          JSON.stringify({ wins, dates: 4 }),
        );
      }
    }, wins);
    await page.reload();
    await page.keyboard.press("Enter");
    for (const id of [0, 1, 2, 3]) {
      await toggle(87 + 155 * id);
      assert.equal(
        await page.evaluate(
          (id) => localStorage.getItem("pibardos.skin.v1." + id),
          id,
        ),
        wins === 12 ? "4" : "0",
      );
    }
  }
  await page.reload();
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () =>
      window.portraits.has(0) &&
      window.portraits.has(1) &&
      window.portraits.has(2) &&
      window.portraits.has(3),
  );
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "live-select.png") });
  for (const key of ["Enter", "Enter"]) await page.keyboard.press(key);
  await page.waitForTimeout(1650);
  await page.waitForFunction(
    () =>
      window.drawn.has("Disfraz: DODO NEÓN") &&
      window.drawn.has("Disfraz: 925 LIVE"),
  );
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "live.png") });
  await page.reload();
  for (const key of ["Enter", "ArrowRight", "Enter", "Enter"])
    await page.keyboard.press(key);
  await page.waitForTimeout(1650);
  await page.waitForFunction(() => window.drawn.has("Disfraz: EL TORITO"));
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "torito.png") });
  await page.keyboard.press("o");
  await page.waitForFunction(
    () => window.poses.has("Disfraz: EL TORITO:461"),
    null,
    { timeout: 3000 },
  );
  await page.reload();
  for (const key of ["Enter", "ArrowLeft", "ArrowLeft", "Enter", "Enter"])
    await page.keyboard.press(key);
  await page.waitForTimeout(1650);
  await page.waitForFunction(() => window.drawn.has("Disfraz: CUMPLEAÑERO"));
  if (process.env.TOOL_ROOT)
    await canvas.screenshot({ path: resolve(root, "party.png") });
  await page.keyboard.press("o");
  await page.waitForFunction(
    () => window.poses.has("Disfraz: CUMPLEAÑERO:471"),
    null,
    { timeout: 3000 },
  );
  assert.deepEqual(errors, []);
  console.log("Skins selection, reload, fight and originals OK");
} finally {
  await browser.close();
}
