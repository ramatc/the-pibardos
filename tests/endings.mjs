import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
const names = ["RAMA", "LIZORZO", "GASTY", "LLANOS"];
try {
  const endings = new Set();
  for (const win of [false, true]) {
    const page = await browser.newPage({
      viewport: win
        ? { width: 1366, height: 768 }
        : { width: 844, height: 390 },
      hasTouch: true,
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.setDefaultNavigationTimeout(15000);
    page.setDefaultTimeout(3500);
    const tap = (name) => page.getByRole("button", { name, exact: true }).tap();
    await page.goto(
      pathToFileURL(resolve(win ? "dist/web/index.html" : "dist/index.html"))
        .href,
    );
    await page.evaluate((win) => {
      for (let id = 0; id < 4; id++) {
        localStorage.setItem(
          "pibardos.career.v1." + id,
          JSON.stringify({
            training: [0, 1, 0, 2],
            answers: [0, 0, 1, 1],
            results: [1, -2, 3, win ? 4 : -4],
          }),
        );
        const daily = {
          day: 4,
          hour: 10,
          cash: 700,
          energy: 70,
          hunger: 20,
          lesson: -1,
        };
        if (id === 3)
          daily.dharma = { version: 1, choice: win ? "visit" : "audio" };
        else daily.story = { version: 1, choice: win ? 0 : 1 };
        localStorage.setItem("pibardos.daily.v1." + id, JSON.stringify(daily));
      }
    }, win);
    await page.reload();
    await tap("Carrera");
    const snapshot = () =>
      page.evaluate(() => JSON.stringify({ ...localStorage }));
    const before = await snapshot();
    for (const [i, name] of names.entries()) {
      await tap(name);
      const ending = page.locator("[data-ending]");
      assert.equal(await ending.count(), 1);
      const text = await ending.innerText();
      endings.add(text);
      assert.match(
        await page.locator(".duel-card").innerText(),
        win ? /Ganaste en Gesell/i : /Se escapó la final/i,
      );
      await tap("Ir al Mc");
      const scene = page.locator("[data-epilogue]");
      assert.equal(await scene.locator("[data-speaker]").count(), 4);
      assert.match(await scene.innerText(), /El bajón/i);
      const seen = new Set();
      for (let j = 0; j < 4; j++) {
        const speaker = await scene.locator("[aria-current=true]").innerText();
        seen.add(speaker);
        if (speaker === name)
          assert.match(
            await scene.locator("[data-line]").innerText(),
            (win
              ? [/ventanilla/i, /mezcla/i, /penal/i, /torta/i]
              : [/lista/i, /vivo/i, /relato/i, /audio/i])[i],
          );
        if (process.env.TOOL_ROOT && i === 0 && j === 1)
          await page.screenshot({
            path: resolve(root, "mc-" + (win ? "desktop" : "mobile") + ".png"),
          });
        if (j < 3) await tap("Siguiente");
      }
      assert.deepEqual(seen, new Set(names));
      await tap("Volver a leer");
      assert.match(await scene.locator(".mc-talk b").innerText(), /01 \/ 04/);
      await tap(name);
      assert.match(await scene.locator(".mc-talk b").innerText(), /04 \/ 04/);
      await tap("Volver al resumen");
      assert.equal(await ending.innerText(), text);
      await tap("‹ Luchadores");
    }
    assert.equal(await snapshot(), before);
    await page.evaluate(() => localStorage.removeItem("pibardos.daily.v1.0"));
    await page.reload();
    await tap("Carrera");
    await tap("RAMA");
    await tap("Ir al Mc");
    await tap("RAMA");
    assert.match(
      await page.locator("[data-line]").innerText(),
      /estamos los cuatro/,
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("pibardos.daily.v1.0")),
      null,
    );
    assert.deepEqual(errors, []);
    await page.close();
  }
  assert.equal(endings.size, 8);
  console.log("8 endings, 8 callbacks, four speakers and unchanged saves OK");
} finally {
  await browser.close();
}
