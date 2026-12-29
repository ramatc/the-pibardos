import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    window.time = 0;
    window.run = (n) => {
      while (n--) window.next(100 + (1000 * window.time++) / 60);
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.locator("#startGame").tap();

  const run = (n) => page.evaluate((n) => window.run(n), n);
  await run(4);
  const controls = page.locator("#touch-controls");
  await assert.doesNotReject(() => controls.waitFor({ state: "visible" }));
  await expectBounds(page);
  await page.setViewportSize({ width: 568, height: 320 });
  await expectBounds(page);
  await page.setViewportSize({ width: 844, height: 390 });

  const received = await page.evaluate(async () => {
    const seen = [];
    addEventListener("keydown", (event) => seen.push("down:" + event.code));
    addEventListener("keyup", (event) => seen.push("up:" + event.code));
    const left = document.querySelector('[data-touch-key="KeyA"]');
    const light = document.querySelector('[data-touch-key="KeyF"]');
    const medium = document.querySelector('[data-touch-key="KeyG"]');
    const event = (type, id) =>
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: id,
        pointerType: "touch",
      });
    left.dispatchEvent(event("pointerdown", 1));
    light.dispatchEvent(event("pointerdown", 2));
    light.dispatchEvent(event("pointerup", 2));
    medium.dispatchEvent(event("pointerdown", 3));
    medium.dispatchEvent(event("pointerup", 3));
    dispatchEvent(new Event("blur"));
    return seen;
  });
  assert.deepEqual(received.slice(0, 6), [
    "down:KeyA",
    "down:KeyF",
    "up:KeyF",
    "down:KeyG",
    "up:KeyG",
    "up:KeyA",
  ]);

  await page.getByRole("button", { name: "Opciones" }).tap();
  await page.locator("#level").waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Versus" }).tap();
  await run(2);
  const game = page.locator("#frame > canvas");
  const tapProfile = async (x, y) => {
    const box = await game.boundingBox();
    await page.touchscreen.tap(
      box.x + (box.width * x) / 640,
      box.y + (box.height * y) / 360,
    );
    await run(3);
  };
  for (const [x, name] of [
    [434, "ANDÉN DE LINIERS"], [474, "POTRERO DE MATADEROS"],
    [514, "TERRAZA DE NAÓN"], [554, "PIZZERÍA DE GUARDIA"], [594, "GYM ATENEO"],
  ]) {
    await tapProfile(x, 55);
    assert.ok((await game.getAttribute("aria-label")).includes(name), name + " touch selection");
  }
  const initial = await game.getAttribute("aria-label");
  await tapProfile(142, 170);
  assert.match(await game.getAttribute("aria-label"), /Ficha · RAMA/);
  assert.ok(await controls.isHidden());
  await tapProfile(567, 338);
  await tapProfile(316, 150);
  assert.match(
    await game.getAttribute("aria-label"),
    /Vista previa: FREESTYLE/,
  );
  await tapProfile(75, 332);
  assert.equal(await game.getAttribute("aria-label"), initial);
  assert.ok(await controls.isVisible());
  const tapStart = async () => {
    const b = await game.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.86);
  };
  await tapStart();
  await run(2);
  await tapStart();
  await run(85);
  await page.evaluate(() => {
    const dir = document.querySelector('[data-touch-key="KeyD"]');
    for (const type of ["pointerdown", "pointerup"]) {
      dir.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 22,
          pointerType: "touch",
        }),
      );
      if (type === "pointerdown") window.run(95);
    }
  });
  await page.locator('[data-touch-key="KeyH"]').tap();
  await run(18);
  assert.match(await game.getAttribute("aria-label"), /J2 880/);
  await expectBounds(page);
  assert.equal(await page.locator("nav").isVisible(), false);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
  );
  await tapStart();
  await run(2);
  assert.match(await game.getAttribute("aria-label"), /Pausa/);
  await tapStart();
  await run(2);
  assert.match(await game.getAttribute("aria-label"), /Combate/);
  await page.screenshot({ path: resolve(root, "touch7.png") });
  for (const [width, height] of [
    [844, 390],
    [667, 375],
    [1024, 768],
    [740, 360],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await expectBounds(page);
    if (width === 568 && process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "touch-568.png") });
  }
  assert.deepEqual(errors, []);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".touch-rotate").waitFor({ state: "visible" });
  await page
    .locator("#touch-controls [data-touch-key]")
    .first()
    .waitFor({ state: "hidden" });
  await context.close();
  console.log("Touch controls dispatch multi-input safely outside the canvas");
} finally {
  await browser.close();
}

async function expectBounds(page) {
  const bounds = await page.evaluate(() => {
    const c = document.querySelector("#frame > canvas").getBoundingClientRect();
    const buttons = [...document.querySelectorAll(".touch-key")].map((b) =>
      b.getBoundingClientRect(),
    );
    return {
      aspect: c.width / c.height,
      count: buttons.length,
      minWidth: Math.min(...buttons.map((button) => button.width)),
      minHeight: Math.min(...buttons.map((button) => button.height)),
      inside:
        c.bottom <= innerHeight + 1 &&
        buttons.every(
          (b) =>
            b.width > 0 &&
            b.bottom <= innerHeight + 1 &&
            b.right <= innerWidth + 1 &&
            b.left >= -1 &&
            (b.left >= c.right - 1 ||
              b.right <= c.left + 1 ||
              b.top >= c.bottom - 1),
        ),
    };
  });
  assert.ok(
    bounds.count >= 11 &&
      bounds.inside &&
      bounds.minWidth >= 44 &&
      bounds.minHeight >= 44 &&
      Math.abs(bounds.aspect - 16 / 9) < 0.01,
    JSON.stringify(bounds),
  );
}
