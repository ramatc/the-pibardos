import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const legacy = {
  "pibardos.options.v1": { volume: 37, fx: 60, music: 40, motion: 1, level: 2 },
  "pibardos.album.v1": { cards: 1, winners: 1, meals: 2 },
  "pibardos.wardrobe.v1.0": { wins: 3, dates: 0 },
  "pibardos.skin.v1.0": 1,
  "pibardos.career.v1.3": {
    training: [0, 1],
    answers: [0, 0],
    results: [-1, -2],
  },
};
const browser = await chromium.launch();
try {
  for (const build of ["dist/web/index.html", "dist/index.html"]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(pathToFileURL(resolve(build)).href);
    await page.evaluate((data) => {
      for (const [key, value] of Object.entries(data))
        localStorage.setItem(key, JSON.stringify(value));
    }, legacy);
    await page.reload();
    await page.locator('[data-home="5"]').click();
    assert.equal(await page.locator("#level").inputValue(), "2");
    assert.equal(await page.locator("#voices").inputValue(), "80");
    assert.ok(await page.locator("#subtitles").isChecked());
    await page.locator('nav [data-mode="4"]').click();
    assert.match(
      await page.locator(".album").innerText(),
      /AHORA SÍ FUI A GESELL/,
    );
    await page.locator('nav [data-mode="0"]').click();
    await page.keyboard.press("v");
    assert.match(
      await page.locator("canvas").getAttribute("aria-label"),
      /Ficha · RAMA.*3 victorias virtuales.*BARAKA equipada/,
    );
    const current = await page.evaluate(
      (keys) =>
        Object.fromEntries(
          keys.map((key) => [key, JSON.parse(localStorage.getItem(key))]),
        ),
      Object.keys(legacy),
    );
    assert.deepEqual(current, legacy);
    assert.deepEqual(errors, []);
    console.log(build, "legacy v1 OK");
    await page.close();
  }
} finally {
  await browser.close();
}
