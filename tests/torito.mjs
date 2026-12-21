import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  for (const build of ["dist/web", "dist"]) {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      let frame,
        time = 100;
      window.requestAnimationFrame = (fn) => {
        frame = fn;
        return 1;
      };
      window.advance = (n = 1) => {
        while (n--) frame((time += 100));
      };
      const fill = CanvasRenderingContext2D.prototype.fillText;
      window.orders = [];
      window.petDraws = new Set();
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
        if (
          this.canvas.classList.contains("pet-portrait") &&
          image.naturalWidth === 1254
        )
          window.petDraws.add(args[1]);
        return draw.call(this, image, ...args);
      };
      CanvasRenderingContext2D.prototype.fillText = function (value, ...args) {
        if (String(value).includes("PAPAS")) window.orders.push(String(value));
        return fill.call(this, value, ...args);
      };
    });
    await page.goto(pathToFileURL(resolve(build, "index.html")).href);
    const key = "pibardos.album.v1";
    await page.evaluate(
      (key) =>
        localStorage.setItem(
          key,
          JSON.stringify({ cards: 127, winners: 15, meals: 10 }),
        ),
      key,
    );
    const hall = async () => {
      await page.reload();
      await page.evaluate(() => advance(2));
      await page.locator('[data-home="4"]').click();
      return page.locator(".album");
    };
    const book = await hall();
    const tribute = book.locator(".nina");
    assert.equal(await tribute.count(), 1);
    assert.match(await tribute.innerText(), /Nina/i);
    assert.match(await tribute.innerText(), /18 años/);
    assert.equal(
      await tribute.locator("time").getAttribute("datetime"),
      "2024-02-29",
    );
    if (process.env.TOOL_ROOT)
      await tribute.screenshot({ path: resolve(root, "nina.png") });
    assert.equal(await book.locator("article").count(), 11);
    assert.equal(await book.locator(".earned").count(), 7);
    assert.match(await book.innerText(), /7 ?\/ ?11/);
    await page.reload();
    await page.evaluate(() => advance(2));
    await page.locator('[data-home="0"]').click();
    for (const key of ["d", "d", "2", "Enter", "Enter"]) {
      await page.keyboard.press(key);
      await page.evaluate(() => advance(2));
    }
    await page.waitForTimeout(700);
    const fight = (stopAtOrder) =>
      page.evaluate((stopAtOrder) => {
        const canvas = document.querySelector("#frame>canvas");
        const send = (code, on) =>
          window.dispatchEvent(
            new KeyboardEvent(on ? "keydown" : "keyup", { code }),
          );
        if (stopAtOrder) advance(40);
        for (let n = 0; n < 170 && !canvas.ariaLabel.includes("Gan"); n++) {
          send("KeyD", true);
          advance(3);
          send("KeyD", false);
          send("KeyH", true);
          advance(2);
          send("KeyH", false);
          advance(7);
          if (stopAtOrder && canvas.ariaLabel.includes("K.O.")) break;
        }
        return { label: canvas.ariaLabel, orders: window.orders };
      }, stopAtOrder);
    const ko = await fight(true);
    assert.match(ko.label, /K\.O\./);
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "torito-ko.png") });
    const state = await fight(false);
    assert.match(state.label, /Ganó J1.*GASTY.*EL MC/);
    assert.ok(state.orders.some((x) => x.includes("PAPAS")));
    assert.match(
      await page.locator(".unlock").innerText(),
      /EL TORITO DE MATADEROS/,
    );
    const stored = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)),
      key,
    );
    assert.deepEqual(stored, {
      cards: 127,
      winners: 15,
      meals: 10,
      torito: true,
    });
    await hall();
    assert.equal(await book.locator(".earned").count(), 8);
    assert.match(await book.innerText(), /8 ?\/ ?11/);
    assert.match(
      await book.locator("article").nth(7).innerText(),
      /EL TORITO DE MATADEROS/,
    );
    await page.evaluate((key) => {
      const data = JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify({ ...data, pets: 6 }));
    }, key);
    await page.reload();
    await page.evaluate(() => advance(2));
    await page.locator('[data-home="0"]').click();
    for (const key of ["d", "ArrowRight", "1", "Enter", "Enter"]) {
      await page.keyboard.press(key);
      await page.evaluate(() => advance(2));
    }
    await page.waitForTimeout(700);
    const firstRound = await fight(true);
    assert.match(firstRound.label, /K\.O\./);
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "pets-ko.png") });
    assert.match((await fight(false)).label, /Ganó J1.*LIZORZO/);
    assert.match(
      await page.locator(".unlock").innerText(),
      /NANO, EL QUINTO PIBARDO/,
    );
    await hall();
    assert.equal(await book.locator(".earned").count(), 11);
    const portraits = book.locator(".pet-portrait");
    assert.equal(await portraits.count(), 3);
    await page.waitForFunction(
      () => [10, 380, 790].every((y) => window.petDraws.has(y)),
      null,
      { timeout: 4000, polling: 100 },
    );
    // Chromium restricts pixel reads for separate file:// images.
    if (build === "dist") {
      const [nano, chiqui, biggie] = await portraits.evaluateAll((canvases) => {
        const sample = (id, x, y) =>
          Array.from(
            canvases[id].getContext("2d").getImageData(x, y, 1, 1).data,
          );
        return [
          [sample(0, 430, 330), sample(0, 560, 220), sample(0, 625, 268)],
          [sample(1, 524, 155), sample(1, 524, 179)],
          [sample(2, 542, 131), sample(2, 542, 145)],
        ];
      });
      assert.ok(
        nano[0][0] < 55 &&
          nano[1][0] > nano[1][1] * 2 &&
          nano[2][0] > 200 &&
          nano[2][2] > 100,
        "Nano: black coat, tan markings and tongue",
      );
      assert.ok(
        chiqui[0][1] > 200 && chiqui[1][0] > 190 && chiqui[1][1] < 155,
        "Chiqui: white blaze and pink nose",
      );
      assert.ok(
        biggie[0][0] < 155 && biggie[1][0] < 55,
        "Biggie: dark bridge and nose",
      );
    }
    assert.match(await book.innerText(), /Álbum completo/i);
    await page.setViewportSize({ width: 1440, height: 1540 });
    if (process.env.TOOL_ROOT) {
      const pets = book.locator("article").nth(8);
      await pets.scrollIntoViewIfNeeded();
      const first = await pets.boundingBox(),
        last = await book.locator("article").last().boundingBox();
      await page.screenshot({
        path: resolve(root, "pets-album.png"),
        clip: {
          x: first.x,
          y: first.y,
          width: last.x + last.width - first.x,
          height: first.height,
        },
      });
    }
    assert.deepEqual(errors, []);
    console.log(build, "old album, KO, unlock and reload OK");
    await page.close();
  }
} finally {
  await browser.close();
}
