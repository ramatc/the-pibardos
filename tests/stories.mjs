import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  for (const [hero, place, branches] of [
    [
      "RAMA",
      "Estación",
      [
        ["Reservar el asiento", "Pasaje reservado", "$200"],
        ["Armar la lista", "DODO encabeza la lista", "09:00"],
      ],
    ],
    [
      "LIZORZO",
      "Casa",
      [
        ["Mezclar la toma", "Suena Larrap", "10:00"],
        ["Grabar en vivo", "Primera toma", "85%"],
      ],
    ],
    [
      "GASTY",
      "Cancha",
      [
        ["Jugar la revancha", "Ganó el Torito", "80%"],
        ["Relatar la final", "La voz de Chicago", "09:00"],
      ],
    ],
  ]) {
    for (const [i, [label, result, cost]] of branches.entries()) {
      const page = await browser.newPage({
        viewport: { width: 844, height: 390 },
        hasTouch: true,
        offline: true,
      });
      page.setDefaultTimeout(3000);
      page.setDefaultNavigationTimeout(15000);
      const tap = (name) =>
        page.getByRole("button", { name, exact: true }).tap();
      const open = async () => {
        await tap("Carrera");
        await tap(hero);
        await tap(place);
      };
      await page.goto(
        pathToFileURL(resolve(i ? "dist/index.html" : "dist/web/index.html"))
          .href,
      );
      await open();
      const choices = page.locator("[data-story-choice]");
      assert.equal(await choices.count(), 2);
      await tap(label);
      const stats = await page.locator(".daily").innerText();
      assert.ok(stats.includes(cost), stats);
      for (let visit = 0; visit < 2; visit++) {
        if (visit) {
          await page.reload();
          await open();
        }
        assert.equal(await choices.count(), 0);
        assert.ok(
          (await page.locator("[data-story]").innerText()).includes(result),
        );
        assert.equal(await page.locator(".daily").innerText(), stats);
        assert.match(
          await page.locator(".trip-stats").innerText(),
          /Una salida libre/i,
        );
      }
      console.log(hero, label, "OK");
      await page.close();
    }
  }
} finally {
  await browser.close();
}
