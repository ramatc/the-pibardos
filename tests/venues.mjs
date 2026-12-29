import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 680 },
  });
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    const original = CanvasRenderingContext2D.prototype.fillText;
    window.words = [];
    window.trainPositions = [];
    const fillRect = CanvasRenderingContext2D.prototype.fillRect;
    CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
      if (this.fillStyle === "#348d9b" && y === 243 && x >= 0 && x < 640)
        window.trainPositions.push(x);
      return fillRect.call(this, x, y, w, h);
    };
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      window.words.push(args[0]);
      return original.apply(this, args);
    };
    window.time = 100;
    window.advance = (count = 1) => {
      while (count--) {
        window.words = [];
        window.next((window.time += 1000 / 60));
      }
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const advance = (n) => page.evaluate((count) => window.advance(count), n);
  const key = (k) => page.keyboard.press(k);
  const label = () => page.locator("canvas").getAttribute("aria-label");
  const names = [
    "LARRAP", "EL MC", "FÁBRICA DHARMA", "ERROR 500", "GESELL",
    "ANDÉN DE LINIERS", "POTRERO DE MATADEROS", "TERRAZA DE NAÓN", "PIZZERÍA DE GUARDIA", "GYM ATENEO",
  ];
  const sky = () =>
    page.evaluate(() => {
      const data = document
        .querySelector("canvas")
        .getContext("2d")
        .getImageData(320, 85, 100, 35).data;
      let red = 0,
        blue = 0;
      for (let j = 0; j < data.length; j += 4) {
        red += data[j];
        blue += data[j + 2];
      }
      return red > blue ? "sunset" : "night";
    });
  const variants = [
    "BAJO LA LLUVIA",
    "MADRUGADA",
    "TURNO MADRUGADA",
    "CAÍDA DE PRODUCCIÓN",
    "NOCHE EN GESELL",
    "SERVICIO NOCTURNO",
    "LUZ DE CANCHA",
    "VENTANAS ENCENDIDAS",
    "HORNO ENCENDIDO",
    "CIERRE DE TURNO",
  ];
  const variantShown = (index) =>
    page.evaluate(
      (label) => window.words.some((line) => line.includes("  /  " + label)),
      variants[index],
    );
  const floor = () =>
    page.evaluate(() => {
      const pixels = document
        .querySelector("canvas")
        .getContext("2d")
        .getImageData(290, 282, 60, 40).data;
      const rgb = [0, 0, 0];
      for (let j = 0; j < pixels.length; j += 4)
        for (let k = 0; k < 3; k++) rgb[k] += pixels[j + k] / 2400;
      return rgb;
    });
  const samples = new Set();
  let expected;
  await key("0");
  await advance();
  assert.match(await label(), /Inicio.*GYM ATENEO/, "0 opens selection on the Gym");
  for (const [i, name] of names.entries()) {
    await key(String((i + 1) % 10));
    await advance();
    assert.ok((await label()).includes(name), name + " selection");
    if (process.env.TOOL_ROOT && i === 4)
      await page.screenshot({ path: resolve(root, "venues.png") });
    await key("Enter");
    await advance(22);
    const lines = await page.evaluate(() => window.words);
    assert.ok(lines.includes(name));
    if (i === 1) assert.ok(lines.includes("El que pierde paga el bajón."));
    if (i === 4) assert.ok(lines.includes("Al final vine, manga de giles."));
    await key("Enter");
    await advance(90);
    assert.ok(
      (await page.evaluate(() => window.words)).some((line) =>
        line.startsWith(name + "  /  "),
      ),
    );
    assert.ok(
      await page.evaluate(() => window.words.includes("NINA")),
      "Nina accompanies Rama",
    );
    if (i === 4) assert.equal(await sky(), "sunset");
    assert.equal(await variantShown(i), false);
    const original = await floor();
    samples.add(
      await page.evaluate(() =>
        document
          .querySelector("canvas")
          .getContext("2d")
          .getImageData(5, 90, 100, 90)
          .data.filter((_, j) => j % 127 === 0)
          .join(),
      ),
    );
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "venue-" + i + ".png") });
    await page.keyboard.down("d");
    await advance(95);
    await page.keyboard.up("d");
    await key("g");
    await advance(28);
    const state = (await label()).replace(name, "");
    assert.match(state, /J1 1000 · J2 925/);
    expected ??= state;
    assert.equal(state, expected);
    const message = [
      "¡OTRA, LIZORZO!",
      "¡K.O.! · 99 PAPAS GRANDES",
      "¡SE QUEMÓ EL PAN!",
      "HP NOT FOUND",
      "¡UNA MÁS Y VOLVEMOS!",
    ][i];
    const visible = () =>
      page.evaluate((line) => window.words.includes(line), message);
    assert.equal(await visible(), false);
    await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const send = (code, on) =>
        window.dispatchEvent(
          new KeyboardEvent(on ? "keydown" : "keyup", { code }),
        );
      for (let n = 0; n < 60 && !canvas.ariaLabel.includes("K.O."); n++) {
        send("KeyD", true);
        advance(16);
        send("KeyD", false);
        send("KeyH", true);
        advance(2);
        send("KeyH", false);
        advance(40);
      }
    });
    assert.match(await label(), /K\.O\./);
    if (message) assert.ok(await visible(), message);
    if (i === 5) {
      await advance(50);
      assert.ok(await page.evaluate(() => new Set(window.trainPositions).size > 4));
    }
    if (process.env.TOOL_ROOT && (i === 0 || i === 4))
      await page.screenshot({ path: resolve(root, "ko-" + i + ".png") });
    await advance(120);
    assert.equal(await visible(), false);
    await advance(80);
    assert.equal(await variantShown(i), true, variants[i]);
    const changed = await floor();
    assert.ok(
      i === 5 || changed.some((v, k) => Math.abs(v - original[k]) > 10),
      name + " lighting",
    );
    if (i === 4) assert.equal(await sky(), "night");
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "variant-" + i + ".png") });
    await key("Escape");
    await key("c");
    await advance();
  }
  assert.equal(samples.size, names.length);
  const box = await page.locator("canvas").boundingBox();
  for (const [x, name] of [
    [274, names[1]], [434, names[5]], [474, names[6]], [514, names[7]], [554, names[8]],
    [594, names[9]],
  ]) {
    await page.mouse.click(
      box.x + (box.width * x) / 640,
      box.y + (box.height * 55) / 360,
    );
    await advance();
    assert.ok((await label()).includes(name), name + " pointer selection");
  }
  for (const [player, phrase] of [
    ["a", "Estuvo bueno el viaje."],
    ["a", "Hubieras venido, boludo."],
  ]) {
    await key("5");
    await key(player);
    await key("ArrowLeft");
    await key("Enter");
    await advance(24);
    assert.ok((await page.evaluate(() => window.words)).includes(phrase));
    await key("Enter");
    await key("Escape");
    await key("c");
    await advance();
    await key("ArrowRight");
  }
  console.log("10 venues, distinct scenery, identical fight:", expected);
} finally {
  await browser.close();
}
