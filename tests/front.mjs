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
    assert.equal(await page.locator("#pressStart").count(), 1);
    assert.equal(
      (await page.locator("#pressStart").textContent()).trim(),
      "PRESIONÁ START",
    );
    assert.ok(await page.locator("#lastMode").isHidden());
    await page.locator("#introToggle").click();
    assert.equal(
      await page.locator("#cover").getAttribute("data-intro"),
      "off",
    );
    await snap("inicio");
    assert.equal(await page.locator("#homeMenu button").count(), 8);
    if (mobile) {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const button of await page.locator("#homeMenu button").all()) {
        const box = await button.boundingBox();
        assert.ok(box.height >= 44 && box.y + box.height <= 844);
      }
      await snap("vertical");
      await page.setViewportSize({ width: 844, height: 390 });
    }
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
      await wait("Recorrido");
      await key("Enter");
    } else await tap(320, 313);
    await wait("Arcade 1/3");
    await key("Enter");
    await wait("Combate");
    await page.reload();
    assert.equal(
      await page.locator("#cover").getAttribute("data-intro"),
      "off",
    );
    assert.match(await page.locator("#lastMode").innerText(), /arcade/i);
    await snap("ultimo");
    if (mobile) await page.locator("#lastMode").tap();
    else await key("r");
    assert.ok(await page.locator("#difficulty").isVisible());
    await key("Escape");
    await page.locator("#introToggle").click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    assert.equal(
      await page.locator("#introToggle").getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await page
        .locator("#cover img")
        .evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    await page.locator("#pressStart").click();
    await wait("Inicio");
    assert.equal(
      await page.locator('nav [data-mode="0"]').getAttribute("aria-current"),
      "true",
    );
    if (!mobile) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.evaluate(() => {
        localStorage.setItem(
          "pibardos.options.v1",
          JSON.stringify({ motion: 1 }),
        );
        localStorage.setItem("pibardos.lastMode.v1", "99");
      });
      await page.reload();
      assert.ok(await page.locator("#lastMode").isHidden());
      assert.equal(
        await page
          .locator("#cover img")
          .evaluate((el) => getComputedStyle(el).animationName),
        "none",
      );
      await page.addInitScript(() =>
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new Error("Blocked");
          },
        }),
      );
      await page.reload();
      await page.locator("#introToggle").click();
      await key("Enter");
      await wait("Inicio");
    }
    await page.reload();
    await page.locator('[data-home="7"]').click();
    await snap("caos");
    const rule = (key) => page.locator('[data-rule="' + key + '"]');
    const presets = page.locator(".chaos-presets");
    const preset = (name) => presets.getByRole("button", { name, exact: true });
    const activeRules = () =>
      page
        .locator("[data-rule][aria-pressed=true]")
        .evaluateAll((nodes) => nodes.map((b) => b.dataset.rule));
    assert.equal(await presets.count(), 1);
    assert.equal(await preset("Modo Tilt").count(), 1);
    await preset("Modo Tilt").click();
    assert.deepEqual(await activeRules(), ["fast", "short"]);
    await snap("tilt");
    assert.equal(await preset("Gesell Descontrolado").count(), 1);
    await preset("Gesell Descontrolado").click();
    assert.deepEqual(await activeRules(), ["moon", "items"]);
    await snap("gesell-caos");
    await preset("No sé qué estoy jugando").click();
    assert.deepEqual(await activeRules(), ["random", "fighters", "stage"]);
    await preset("Apocalipsis 925").click();
    assert.deepEqual(await activeRules(), ["unlimited"]);
    await rule("moon").click();
    await preset("Guardar mezcla").click();
    assert.equal(
      await presets.locator("output").textContent(),
      mobile ? "GUARDADA" : "SOLO SESIÓN",
    );
    if (mobile) {
      await page.reload();
      await page.locator('[data-home="7"]').click();
    } else {
      await key("Escape");
      await page.locator('[data-home="7"]').click();
    }
    await preset("Una y a casa").click();
    await preset("Mi mezcla").click();
    assert.deepEqual(await activeRules(), ["moon", "unlimited"]);
    await preset("Apocalipsis 925").click();
    assert.deepEqual(await activeRules(), ["unlimited"]);
    await preset("Una y a casa").click();
    assert.deepEqual(await activeRules(), ["sudden"]);
    await snap("presets");
    assert.equal(await rule("random").getAttribute("aria-pressed"), "false");
    await page.locator("#chaosStart").click();
    await key("Enter");
    await wait("Muerte súbita");
    await key("Enter");
    await key("Escape");
    await page.locator("nav [data-mode]").first().click();
    await page.waitForFunction(
      () =>
        !document
          .querySelector("canvas")
          .getAttribute("aria-label")
          .includes("Muerte súbita"),
    );
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
