import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    const ctx = CanvasRenderingContext2D.prototype;
    const write = ctx.fillText,
      draw = ctx.drawImage;
    window.large = 0;
    ctx.drawImage = function (img, ...args) {
      if (img.naturalWidth > 1500 && args.at(-1) === 360) window.large++;
      return draw.call(this, img, ...args);
    };
    ctx.fillText = function (s, ...args) {
      window.words.push(s);
      return write.call(this, s, ...args);
    };
    window.t = 0;
    window.advance = (n = 1) => {
      while (n--) {
        window.words = [];
        window.next(100 + (1000 * window.t++) / 60);
      }
      return window.words;
    };
  });
  const load = async () => {
    await page.goto(pathToFileURL(resolve("dist/index.html")).href);
    await page.keyboard.press("Enter");
    await advance(2);
  };
  const advance = (n) => page.evaluate((n) => window.advance(n), n);
  const key = (k) => page.keyboard.press(k);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  const shot = async (id) => {
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, id + ".png") });
  };
  await load();
  await page.locator('[data-mode="5"]').click();
  await page.locator("#bindings").click();
  await page.locator("#bind0-2").selectOption("0");
  await page.locator('[data-mode="0"]').click();
  await key("Enter");
  await advance(24);
  await key("Enter");
  const intro = await advance(10);
  assert.ok(intro.includes("ROUND 1"));
  await shot("intro6");
  const idle = await advance(72);
  for (const name of ["NANO", "CHIQUI", "BIGGIE"])
    assert.ok(idle.includes(name), name);
  assert.equal(await page.evaluate(() => window.large), 1);
  await shot("pets6");
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("f");
  const hit = await advance(18);
  assert.match(await state(), /J2 880/);
  assert.ok(hit.includes("FUERTE · 120"), hit.join(","));
  await shot("impact6");
  await advance(55);
  await page.keyboard.down("ArrowRight");
  await key("g");
  const block = await advance(12);
  assert.match(await state(), /J2 880/);
  assert.ok(block.includes("BLOQUEO"));
  await page.keyboard.up("ArrowRight");
  await shot("guard6");
  await key("Escape");
  await key("c");
  await key("b");
  await key("Enter");
  await key("Enter");
  await advance(82);
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("h");
  await advance(12);
  await key("g");
  await advance(14);
  await key("f");
  const combo = await advance(17);
  assert.match(await state(), /J2 808/);
  assert.ok(combo.includes("FUERTE · 84"));
  assert.ok(
    combo.includes("3×") && combo.includes("192 DAÑO"),
    combo.join(","),
  );
  await shot("combo14");
  await key("Escape");
  await key("c");
  await key("Enter");
  await key("Enter");
  await advance(82);
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("y");
  const cut = await advance(36);
  assert.ok(cut.includes("DODO"), "signature intro");
  await shot("cut6");
  const final = await advance(73);
  assert.ok(final.includes("IMPACTO FINAL"));
  assert.ok(final.includes("260 DAÑO"));
  await shot("final6");
  await page.reload();
  await advance(2);
  await page.getByRole("button", { name: "Opciones" }).click();
  await page.locator("#motion").check();
  await page.locator("#bindings").click();
  await page.locator("#resetBindings").click();
  await page.locator("#backBindings").click();
  await page.locator("#flashes").check();
  await page.getByRole("button", { name: "Versus" }).click();
  await key("Enter");
  await key("Enter");
  await advance(82);
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("h");
  const reduced = await advance(18);
  assert.match(await state(), /J2 880/);
  assert.ok(reduced.includes("FUERTE · 120"));
  await key("Escape");
  await key("c");
  await key("b");
  await key("Enter");
  await key("Enter");
  await advance(82);
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("y");
  const still = await advance(36);
  assert.ok(still.includes("EL ÚLTIMO DEPLOY"));
  assert.ok(still.includes("260 DAÑO"));
  assert.match(await state(), /J2 740/);
  await advance(120);
  assert.match(await state(), /Combate/);
  await key("Escape");
  await key("c");
  await key("Enter");
  await key("Enter");
  await advance(82);
  await page.keyboard.down("d");
  await advance(93);
  await page.keyboard.up("d");
  await key("f");
  await advance(12);
  await key("g");
  await advance(14);
  await key("h");
  const quietCombo = await advance(17);
  assert.match(await state(), /J2 808/);
  assert.ok(quietCombo.includes("192 DAÑO"));
  await shot("combo14-reduced");
  assert.deepEqual(errors, []);
  console.log(
    "Intro, three spectators, stage cache, impact, guard, reduced effects OK",
  );
} finally {
  await browser.close();
}
