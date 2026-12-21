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
    if (!localStorage.getItem("pibardos.wardrobe.v1.0"))
      localStorage.setItem(
        "pibardos.wardrobe.v1.0",
        JSON.stringify({ wins: 2, dates: 0 }),
      );
    window.messages = new Set();
    const print = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (value, ...args) {
      window.messages.add(value);
      return print.call(this, value, ...args);
    };
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    window.ninaFrames = new Set();
    window.atlasFrames = [];
    window.stances = new Set();
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      if (
        image.naturalWidth === 1536 &&
        image.naturalHeight === 1024 &&
        args.length === 8 &&
        [60, 535, 1030, 8, 545, 1094].includes(args[0])
      )
        window.ninaFrames.add(args.slice(0, 2).join(","));
      if (image.naturalWidth === 1254 && args[0] === 24 && args[1] === 31)
        window.stances.add(this.getTransform().c.toFixed(4));
      // Fighters use native-size source rectangles; the pet atlas is scaled down.
      if (image.naturalWidth === 1254 && args[6] === args[2])
        window.atlasFrames.push([image.src.slice(-48), args[0], args[1]]);
      return draw.call(this, image, ...args);
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.keyboard.press("Enter");
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 1000)),
  );
  const press = (k) => page.keyboard.press(k);
  const wait = (n) => page.clock.runFor(n);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  await wait(100);
  for (const trait of [
    "DODO",
    "Una serie más",
    "y vamos a bajonear.",
    "EL DUEÑO DEL BEAT",
    "EL TORITO DE MATADEROS",
    "CHICO BESTIA",
    "¡Chicago, papá!",
    "el cumple de mi hermana.",
  ]) {
    assert.ok(await page.evaluate((t) => window.messages.has(t), trait), trait);
  }
  await press("a");
  await press("d");
  await wait(50);
  assert.match(await state(), /J1 RAMA · J2 LIZORZO/);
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
  await wait(200);
  assert.ok(
    await page.evaluate(() => window.stances.size > 3),
    "Rama shifts weight in guard",
  );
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
  await press("q");
  await press("ShiftRight");
  await wait(200);
  assert.match(await state(), /¿Se te rayó el disco/);
  assert.match(await state(), /DODO, entrás a destiempo/);
  assert.match(await state(), /J1 1000 · J2 1000/);
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "taunts.png"),
  });
  await wait(2000);
  assert.doesNotMatch(await state(), /destiempo|rayó/);
  await page.keyboard.down("d");
  await wait(1550);
  await page.keyboard.up("d");
  await press("ShiftRight");
  await wait(45);
  assert.match(await state(), /destiempo/);
  await press("h");
  await wait(265);
  assert.doesNotMatch(await state(), /destiempo/);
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
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [1280, 820],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.locator("nav").isVisible(), false);
    assert.equal(await page.locator("main > footer").isVisible(), false);
    const bounds = await page.locator("#frame > canvas").boundingBox();
    assert.ok(Math.abs(bounds.width - Math.min(width, (height * 16) / 9)) < 1);
    assert.ok(Math.abs(bounds.width / bounds.height - 16 / 9) < 0.001);
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollHeight <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await press("Escape");
  await wait(40);
  assert.match(await state(), /Pausa/);
  assert.ok(await page.locator("nav").isVisible());
  assert.ok(
    await page.evaluate(
      () =>
        window.messages.has("F › G › H") && window.messages.has("U › I › O"),
    ),
  );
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
  assert.match(await page.locator(".unlock").innerText(), /DONDE EMPEZÓ TODO/);
  assert.match(await page.locator(".unlock").innerText(), /BARAKA/);
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("pibardos.wardrobe.v1.0")).wins,
    ),
    3,
  );
  await page.evaluate(() => {
    const album = JSON.parse(localStorage.getItem("pibardos.album.v1"));
    if (album.cards !== 32 || album.winners !== 1)
      throw Error("Wrong collection");
  });
  assert.ok(
    await page.evaluate(() =>
      Array.from(window.messages).some((s) =>
        s.includes("cumple de mi hermano."),
      ),
    ),
  );
  await page.screenshot({
    path: resolve(process.env.TOOL_ROOT || ".", "results.png"),
  });
  await wait(1600);
  assert.doesNotMatch(await state(), /Soltá los botones/);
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
    await page.evaluate(() => {
      window.ninaFrames.clear();
      window.messages.delete("RAMA + NINA");
    });
    await press(key);
    await wait(600);
    assert.equal(
      await page.evaluate(() => window.messages.has("RAMA + NINA")),
      key === "y",
    );
    assert.match(await state(), name);
    await page.screenshot({
      path: resolve(process.env.TOOL_ROOT || ".", key + "-start.png"),
    });
    await wait(1120);
    if (key === "y")
      await page.screenshot({
        path: resolve(process.env.TOOL_ROOT || ".", "nina-impact.png"),
      });
    await wait(130);
    await page.screenshot({
      path: resolve(process.env.TOOL_ROOT || ".", key + "-end.png"),
    });
    await wait(1600);
    assert.equal(
      await page.evaluate(() => window.ninaFrames.size),
      key === "y" ? 6 : 0,
    );
    assert.match(await state(), /Combate/);
  }
  assert.match(await state(), /J1 740 · J2 740/);
  assert.deepEqual(errors, []);
  console.log("Both cinematics OK");
  assert.ok(
    await page.evaluate(
      () =>
        window.messages.has("RAMA   /   DODO") &&
        !Array.from(window.messages).some((s) =>
          /DESQUICIADO|DODO\.exe/i.test(s),
        ),
    ),
  );
  assert.ok(
    await page.evaluate(
      () =>
        window.messages.has("LIZORZO   /   EL DUEÑO DEL BEAT") &&
        !window.messages.has("LIZORZO   /   EL PACIFISTA"),
    ),
  );
} finally {
  await browser.close();
}
