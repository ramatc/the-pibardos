import { createRequire } from "node:module";
import { resolve } from "node:path";
import { statSync, readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const deployment = JSON.parse(readFileSync("vercel.json", "utf8"));
assert.equal(deployment.outputDirectory, "dist/web");
const file = resolve(deployment.outputDirectory, "index.html");
assert.ok(statSync(file).size < 500000);
const assets = readdirSync("dist/web/art");
assert.equal(assets.length, 40);
for (const name of ["liniers.png", "potrero.png", "naon.png", "pizzeria.png", "ateneo.png"])
  assert.ok(assets.includes(name));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [],
    files = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push(r.url()));
  page.on("request", (r) => {
    if (r.url().endsWith(".png")) files.push(r.url().split("/").pop());
  });
  const origin = "http://pibardos.test/";
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (!url.startsWith(origin)) return route.abort();
    const name = url.slice(origin.length);
    if (name === "")
      return route.fulfill({
        path: file,
        contentType: "text/html; charset=utf-8",
      });
    if (!assets.some((asset) => name === "art/" + asset)) return route.abort();
    return route.fulfill({
      path: resolve("dist/web", name),
      contentType: "image/png",
    });
  });
  await page.goto(origin);
  await page.locator("#cover img").evaluate((img) => img.decode());
  assert.deepEqual(files, ["cover.png"]);
  const initial = statSync(file).size + statSync("dist/web/art/cover.png").size;
  assert.ok(initial < 3000000);
  let release;
  const delayed = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/rama.png", async (route) => {
    await delayed;
    await route.fallback();
  });
  await page.locator("#startGame").click();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  try {
    await page.waitForFunction(
      () =>
        document
          .querySelector("canvas")
          .getAttribute("aria-label")
          .includes("Cargando"),
      null,
      { timeout: 2500 },
    );
  } finally {
    release();
  }
  await page.waitForFunction(() =>
    document
      .querySelector("canvas")
      .getAttribute("aria-label")
      .includes("Combate"),
  );
  assert.ok(
    files.includes("rama.png") &&
      files.includes("nina.png") &&
      files.includes("pets.png") &&
      files.includes("duo.png") &&
      files.includes("larrap.png"),
  );
  assert.ok(!files.some((f) => /costume|barrio|portraits/.test(f)));
  assert.ok(!files.includes("llanos.png") && !files.includes("gasty.png"));
  const fightFiles = files.length - 1;
  await page.evaluate(() => {
    localStorage.setItem("pibardos.skin.v1.0", "2");
    localStorage.setItem(
      "pibardos.wardrobe.v1.0",
      JSON.stringify({ wins: 8, dates: 0 }),
    );
  });
  await page.reload();
  await page.locator("#startGame").click();
  await page.waitForLoadState("networkidle");
  assert.ok(files.includes("costume0.png") && files.includes("portraits.png"));
  assert.ok(!files.includes("costume1.png"));
  await page.evaluate(() => localStorage.setItem("pibardos.skin.v1.0", "3"));
  files.length = 0;
  await page.reload();
  await page.locator("#startGame").click();
  await page.waitForLoadState("networkidle");
  assert.ok(files.includes("costume4.png") && files.includes("portraits2.png"));
  assert.ok(
    !files.includes("costume0.png") && !files.includes("portraits.png"),
  );
  await page.reload();
  await page.locator('[data-home="6"]').click();
  await page.getByRole("button", { name: "RAMA", exact: true }).click();
  await page
    .locator(".barrio img")
    .first()
    .evaluate((img) => img.decode());
  assert.ok(files.includes("barrio.png"));
  assert.deepEqual(errors, []);
  console.log(
    "Web launch bytes:",
    initial,
    "additional PNGs through first fight:",
    fightFiles,
  );
} finally {
  await browser.close();
}
