import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  for (const build of ["dist/web", "dist"]) {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      offline: true,
    });
    page.setDefaultTimeout(3500);
    page.setDefaultNavigationTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      let now = 100,
        frames = [];
      performance.now = () => now;
      window.requestAnimationFrame = (fn) => frames.push(fn);
      window.advance = (ms) => {
        now += ms;
        const pending = frames;
        frames = [];
        pending.forEach((fn) => fn(now));
      };
    });
    const tick = (ms) => page.evaluate((ms) => advance(ms), ms);
    const tap = (name) => page.getByRole("button", { name, exact: true }).tap();
    const enter = async () => {
      await tap("Carrera");
      await tap("RAMA");
    };
    await page.goto(pathToFileURL(resolve(build, "index.html")).href);
    await enter();
    const daily = () => page.locator(".daily").innerText();
    const initial = await daily();
    const play = async (place) => {
      await tap(place);
      assert.equal(await page.locator("[data-play]").count(), 1);
      await page.locator("[data-play]").tap();
    };
    for (const place of [
      "Casa",
      "Laburo",
      "Plaza",
      "Cancha",
      "Estación",
      "Gimnasio",
    ]) {
      await play(place);
      await tick(place === "Gimnasio" ? 450 : 1000);
      const prompt = await page.locator("[data-prompt]").innerText();
      if (place === "Casa") await page.locator(".lit").tap();
      if (place === "Gimnasio") {
        await tap("Frenar");
        await tick(550);
      }
      if (place === "Plaza") {
        const rhymes = {
          canción: "estación",
          barrio: "escenario",
          vereda: "moneda",
          esquina: "cabina",
          pista: "artista",
          viaje: "paisaje",
        };
        await tap(rhymes[prompt.split(" ").at(-1)]);
      }
      if (place === "Estación") {
        const [first, second, third] = prompt.split(" · ").map(Number);
        await tap(String(third + second - first));
      }
      if (place === "Cancha")
        await tap(
          { Nano: "Agua", Chiqui: "Pelota", Biggie: "Manta" }[
            prompt.split(" ")[0]
          ],
        );
      if (place === "Laburo") await tap(prompt.split(": ")[1]);
      assert.match(await page.locator("[data-score]").innerText(), /1 \/ 5/);
      assert.match(await page.locator("[data-clock]").innerText(), /19/);
      await tap("Omitir");
      assert.equal(await daily(), initial);
    }
    await play("Laburo");
    await tick(20100);
    assert.match(await page.locator("[data-game]").innerText(), /Sin premio/);
    await tap("Volver al mapa");
    assert.equal(await daily(), initial);
    for (let round = 0; round < 2; round++) {
      await play("Laburo");
      for (let i = 0; i < 5; i++) {
        const order = await page.locator("[data-prompt]").innerText();
        await tap(order.split(": ")[1]);
        await tick(1000);
      }
      await tick(15000);
      assert.match(
        await page.locator("[data-game]").innerText(),
        round === 0 ? /\+\$200/ : /Premio ya cobrado/,
      );
      await tap("Volver al mapa");
      assert.equal(await daily(), initial.replace("$500", "$700"));
      assert.match(
        await page.locator(".trip-stats").innerText(),
        /Una salida libre/i,
      );
      await page.reload();
      await enter();
      assert.equal(await daily(), initial.replace("$500", "$700"));
    }
    assert.deepEqual(errors, []);
    console.log(
      build,
      "six activities, skip, timeout and one reward per date OK",
    );
    await page.close();
  }
} finally {
  await browser.close();
}
