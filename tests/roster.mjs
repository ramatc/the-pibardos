import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 820 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 1000)),
  );
  const press = (k) => page.keyboard.press(k),
    wait = (n) => page.clock.runFor(n);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  const snap = (name) =>
    page.screenshot({ path: resolve(root, name + ".png") });
  for (const k of ["d", "d", "ArrowRight", "ArrowRight", "b"]) await press(k);
  await wait(80);
  assert.match(await state(), /J1 GASTY · J2 LLANOS/);
  await snap("roster");
  const selection = await state();
  await press("v");
  await wait(65);
  assert.match(
    await state(),
    /Ficha · GASTY.*Personalidad: Competitivo.*GANK.*PENTAKILL.*Videojuegos.*GOKU.*EZIO AUDITORE/,
  );
  await snap("profile-gasty");
  await press("ArrowRight");
  await wait(80);
  assert.match(
    await state(),
    /Ficha · LLANOS.*Personalidad: Sereno.*Básquet.*Fuerza/,
  );
  await press("Space");
  await wait(120);
  assert.match(await state(), /Vista previa: TURNO TARDE/);
  await snap("profile-move");
  await press("ArrowRight");
  await wait(70);
  assert.match(
    await state(),
    /Ficha · RAMA.*Personalidad: Impulsivo.*Fútbol.*Carrera/,
  );
  await press("ArrowRight");
  await wait(80);
  assert.match(
    await state(),
    /Ficha · LIZORZO.*Personalidad: Creativo.*ONDA SONORA.*925/,
  );
  await press("Escape");
  await wait(50);
  assert.equal(await state(), selection);
  await press("Enter");
  await wait(450);
  await snap("newvs");
  await press("Enter");
  await wait(1450);
  await snap("rosterfight");
  for (const [key, title] of [
    ["y", /PENTAKILL/],
    ["l", /TURNO COMPLETO/],
  ]) {
    await page.keyboard.down("d");
    await wait(1550);
    await page.keyboard.up("d");
    await press(key);
    await wait(620);
    assert.match(await state(), title);
    await wait(1260);
    await snap("finisher-" + key);
    await wait(1550);
  }
  assert.match(await state(), /J1 740 · J2 740/);
  await press("Escape");
  await wait(50);
  await snap("moves");
  await press("c");
  await press("ArrowLeft");
  await wait(70);
  assert.match(await state(), /J1 GASTY · J2 GASTY/);
  await press("Enter");
  await press("Enter");
  await wait(1470);
  await snap("mirror");
  await press("e");
  await press("p");
  await wait(220);
  assert.deepEqual(errors, []);
  console.log("Gasty vs Llanos, both cinematics, reselection and mirror OK");
} finally {
  await browser.close();
}
