import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(resolve(process.env.TOOL_ROOT || ".", "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(pathToFileURL(resolve("dist/web/index.html")).href);
  const active = () => page.evaluate(() => {
    const element = document.activeElement;
    return element.id || element.getAttribute("data-mode") || element.tagName;
  });
  const headingFocused = () => page.evaluate(() =>
    document.activeElement === document.querySelector("#panel h1"),
  );
  const homeOptions = page.locator('#cover [data-home="5"]');
  await homeOptions.focus();
  await page.keyboard.press("Enter");
  assert.equal(await headingFocused(), true, "Opening Options should focus its heading");
  await page.keyboard.press("Tab");
  assert.equal(await active(), "volume");
  const volume = page.locator("#volume");
  const oldValue = Number(await volume.inputValue());
  await page.keyboard.press("ArrowRight");
  assert.equal(Number(await volume.inputValue()), oldValue + 1);
  await page.keyboard.press("Escape");
  assert.ok(await page.locator("#panel").isHidden());
  assert.equal(await active(), "5", "Escape should restore focus to Options in the navigation");
  await page.keyboard.press("Enter");
  assert.equal(await headingFocused(), true);
  assert.equal(Number(await volume.inputValue()), oldValue + 1);
  await page.keyboard.press("Escape");
  assert.equal(await active(), "5");
  await page.locator('nav [data-mode="0"]').focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  const phase = (label) => page.waitForFunction(
    (expected) => document.querySelector("#frame > canvas").getAttribute("aria-label").startsWith(expected),
    label,
    { timeout: 5000 },
  );
  await phase("Combate");
  await page.keyboard.press("Escape");
  await phase("Pausa");
  await page.keyboard.press("Enter");
  await phase("Combate");
  assert.deepEqual(errors, []);
  console.log("Options focus round-trip and ordinary Versus Enter/Escape OK");
} finally {
  await browser.close();
}
