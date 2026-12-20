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
    assert.equal(await book.locator("article").count(), 8);
    assert.equal(await book.locator(".earned").count(), 7);
    assert.match(await book.innerText(), /7 ?\/ ?8/);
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
          if (stopAtOrder && window.orders.length) break;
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
    assert.match(await book.innerText(), /Álbum completo/i);
    assert.match(
      await book.locator("article").last().innerText(),
      /EL TORITO DE MATADEROS/,
    );
    await page.setViewportSize({ width: 1440, height: 1200 });
    await book.scrollIntoViewIfNeeded();
    if (process.env.TOOL_ROOT)
      await book.screenshot({ path: resolve(root, "album8.png") });
    assert.deepEqual(errors, []);
    console.log(build, "old album, KO, unlock and reload OK");
    await page.close();
  }
} finally {
  await browser.close();
}
