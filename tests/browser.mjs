import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 820 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    window.atlasFrames = [];
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      if (image.naturalWidth === 1254)
        window.atlasFrames.push([image.src.slice(-48), args[0], args[1]]);
      return draw.call(this, image, ...args);
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 1000)),
  );
  const press = (k) => page.keyboard.press(k);
  const wait = (n) => page.clock.runFor(n);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "open.png"),
  });
  await press("Enter");
  await wait(400);
  assert.match(await state(), /LARRAP/);
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "vs.png"),
  });
  await press("Enter");
  await wait(1600);
  await page.evaluate(() => (window.atlasFrames.length = 0));
  await wait(64);
  const frames = await page.evaluate(() => window.atlasFrames);
  assert.equal(
    new Set(frames.map((f) => f[0])).size,
    2,
    "Both combatants must draw their own atlas after Enter",
  );
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "duel.png"),
  });
  await page.keyboard.down("d");
  await wait(1550);
  await page.keyboard.up("d");
  await press("h");
  await wait(265);
  assert.ok(
    await page.evaluate(() =>
      window.atlasFrames.some(([, x, y]) => x > 260 && y > 400 && y < 600),
    ),
  );
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "strike.png"),
  });
  await wait(75);
  console.log(await state());
  assert.match(await state(), /880/);
  await press("Escape");
  await wait(40);
  assert.match(await state(), /Pausa/);
  await press("Escape");
  await wait(500);
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "fight.png"),
  });
  await page.keyboard.down("d");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.keyboard.up("d");
  await wait(50);
  assert.match(await state(), /Pausa/);
  await press("Escape");
  for (let i = 0; i < 32 && !(await state()).includes("Ganó"); i++) {
    await page.keyboard.down("d");
    await wait(270);
    await page.keyboard.up("d");
    await press("h");
    await wait(870);
  }
  console.log(await state());
  assert.match(await state(), /Ganó J1/);
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "results.png"),
  });
  await press("e");
  await press("p");
  await press("p");
  await wait(60);
  assert.match(await state(), /POTENCIA \/ VELOCIDAD/);
  await press("Enter");
  await press("Enter");
  await wait(1550);
  assert.match(await state(), /1000.*1000/);
  await page.keyboard.down("d");
  await wait(1550);
  await page.keyboard.up("d");
  await press("h");
  await wait(340);
  assert.match(await state(), /855.*POTENCIA \/ VELOCIDAD/);
  await wait(1000);
  await press("p");
  await wait(300);
  assert.match(await state(), /J1 910/);
  await wait(600);
  await page.keyboard.down("s");
  await press("e");
  await wait(250);
  await page.keyboard.up("s");
  assert.match(await state(), /J2 721/);
  await press("m");
  await wait(40);
  assert.match(await state(), /Sin sonido/);
  assert.deepEqual(errors, []);
  console.log("Revancha OK");
  await page.reload();
  await press("b");
  await press("Enter");
  await press("Enter");
  await wait(1500);
  assert.match(await state(), /Práctica/);
  for (const [key, name] of [
    ["y", /ÚLTIMO DEPLOY/],
    ["l", /925/],
  ]) {
    await page.keyboard.down("d");
    await wait(1500);
    await page.keyboard.up("d");
    await press(key);
    await wait(600);
    assert.match(await state(), name);
    await page.screenshot({
      path: resolve(process.env.TOOL_ROOT || ".", key + "-start.png"),
    });
    await wait(1250);
    await page.screenshot({
      path: resolve(process.env.TOOL_ROOT || ".", key + "-end.png"),
    });
    await wait(1600);
    assert.match(await state(), /Combate/);
  }
  assert.match(await state(), /J1 740 · J2 740/);
  assert.deepEqual(errors, []);
  console.log("Both cinematics OK");
} finally {
  await browser.close();
}
