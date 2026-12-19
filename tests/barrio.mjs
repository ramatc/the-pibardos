import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    offline: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const tap = (name) => btn(name).tap();
  const start = async (name) => {
    await tap("Carrera");
    await tap(name);
    await page.locator(".barrio").waitFor();
  };
  const snap = async (name) => {
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, name + ".png") });
  };
  const info = () => page.locator(".barrio-info").innerText();
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await start("RAMA");
  assert.equal(await page.locator("[data-place]").count(), 7);
  await snap("barrio");
  await tap("Estación");
  assert.equal(await btn("Pelear").count(), 0);
  await tap("Pizzería");
  assert.equal(await btn("Canjear vale").count(), 0);
  await tap("Laburo");
  await tap("Hacer un turno");
  await page.reload();
  await start("RAMA");
  await tap("Pizzería");
  await tap("Canjear vale");
  await tap("Casa");
  assert.equal(await btn("Descansar").count(), 0);
  await tap("Gimnasio");
  await page.locator("[data-train]").nth(2).tap();
  await page.locator("[data-answer]").first().tap();
  await tap("Estación");
  await tap("Pelear");
  await page.locator("#frame > canvas[aria-label*='Energía 10%']").waitFor();
  await page.reload();
  await start("GASTY");
  await tap("Cancha");
  await tap("Ver el partido");
  assert.match(await info(), /Técnica/i);
  await tap("Laburo");
  assert.equal(await btn("Hacer un turno").count(), 0);
  await tap("‹ Luchadores");
  await tap("LLANOS");
  await tap("Casa");
  await tap("Descansar");
  assert.match(await info(), /Guardia/i);
  await page.setViewportSize({ width: 844, height: 390 });
  await tap("Gimnasio");
  await snap("barrio-mobile");
  for (const [width, height] of [
    [844, 390],
    [667, 375],
    [740, 360],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    const bounds = await page.evaluate(() => {
      const p = document.querySelector("#panel").getBoundingClientRect(),
        map = document.querySelector(".barrio-map").getBoundingClientRect(),
        stats = document.querySelector(".trip-stats").getBoundingClientRect();
      return { panel: p.bottom, map: map.bottom, stats: stats.bottom };
    });
    assert.ok(
      bounds.map <= bounds.panel + 1 && bounds.stats <= bounds.panel + 1,
      JSON.stringify({ width, ...bounds }),
    );
  }
  await page.setViewportSize({ width: 844, height: 390 });
  assert.equal(await page.locator("[data-train]").count(), 3);
  const clear = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll("[data-place]")].map((b) =>
      b.getBoundingClientRect(),
    );
    return boxes.every(
      (a, i) =>
        a.width > 0 &&
        a.left >= 0 &&
        a.right <= innerWidth &&
        boxes.every(
          (b, j) =>
            i === j ||
            b.right <= a.left ||
            a.right <= b.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top,
        ),
    );
  });
  assert.ok(clear);
  assert.deepEqual(errors, []);
  console.log(
    "Seven landmarks, three optional paths, no double spending, saved voucher, J1 bonus and touch layout OK",
  );
} finally {
  await browser.close();
}
