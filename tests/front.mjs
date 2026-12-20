import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 844, height: 390 }
        : { width: 1366, height: 768 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(resolve("dist/web/index.html")).href);
    const snap = async (name) => {
      if (process.env.TOOL_ROOT)
        await page.screenshot({
          path: resolve(root, name + (mobile ? "-touch" : "") + ".png"),
        });
    };
    const key = (k) => page.keyboard.press(k);
    const label = () =>
      page.locator("#frame>canvas").getAttribute("aria-label");
    const wait = async (text) =>
      page.waitForFunction(
        (t) =>
          document
            .querySelector("canvas")
            .getAttribute("aria-label")
            .includes(t),
        text,
        { timeout: 3500 },
      );
    await snap("inicio");
    assert.equal(await page.locator("#homeMenu button").count(), 7);
    if (mobile) await page.locator('[data-home="1"]').tap();
    else {
      await key("ArrowDown");
      await key("Enter");
    }
    assert.ok(
      await page.locator("#difficulty").isVisible(),
      "Arcade opens the level picker",
    );
    await snap("nivel");
    if (mobile) await page.locator('[data-level="2"]').tap();
    else {
      await key("ArrowRight");
      await key("Enter");
    }
    await wait("DIFÍCIL");
    await page.waitForLoadState("networkidle");
    await snap("elegir");
    const tap = async (x, y) => {
      const b = await page.locator("#frame>canvas").boundingBox();
      await page.touchscreen.tap(
        b.x + (x * b.width) / 640,
        b.y + (y * b.height) / 360,
      );
    };
    if (mobile) {
      await tap(240, 155);
      await tap(319, 313);
    } else {
      await key("d");
      await key("Enter");
    }
    await wait("Recorrido");
    assert.match(await label(), /LIZORZO/);
    await snap("recorrido");
    if (mobile)
      assert.equal(await page.locator("#touch-controls").isVisible(), false);
    if (!mobile) {
      await key("Escape");
      await wait("Inicio");
      await key("Escape");
      assert.ok(await page.locator("#difficulty").isVisible());
      await key("Escape");
      assert.ok(await page.locator("#homeMenu").isVisible());
      await key("Enter");
      await key("Enter");
      await key("Enter");
    } else await tap(320, 313);
    await wait("Arcade 1/3");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
