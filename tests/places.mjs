import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  for (const [i, [name, action, expected]] of [
    ["RAMA", "Resolver un bug", "$1200"],
    ["LIZORZO", "Grabar un tema", "$1100"],
    ["GASTY", "Revisar código", "$1000"],
    ["LLANOS", "Hacer horas extra", "$1400"],
    ["GASTY", "Revisar código", "$1000"],
  ].entries()) {
    const page = await browser.newPage({
      viewport:
        i % 2 ? { width: 844, height: 390 } : { width: 1366, height: 768 },
      hasTouch: true,
      offline: true,
    });
    page.setDefaultNavigationTimeout(15000);
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    const tap = (name) => button(name).tap();
    const enter = async () => {
      await tap("Carrera");
      await tap(name);
      assert.equal(await button("Más lugares").count(), 1);
      await tap("Más lugares");
    };
    await page.goto(
      pathToFileURL(resolve(i % 2 ? "dist" : "dist/web", "index.html")).href,
    );
    await enter();
    const daily = () => page.locator(".daily").innerText();
    const before = await daily();
    assert.equal(await button(action).count(), 1);
    assert.equal(await button("Ir al Mc").count(), 1);
    if (i < 2 && process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, "places" + i + ".png") });
    await tap("Volver al mapa");
    assert.equal(await daily(), before);
    await tap("Más lugares");
    const chosen = i === 2 ? "Ir al Mc" : action;
    await tap(chosen);
    const after = await daily();
    assert.ok(after.includes(i === 2 ? "$100" : expected), after);
    assert.match(
      await page.locator(".trip-stats").innerText(),
      /Una salida libre/i,
    );
    await page.reload();
    await enter();
    assert.equal(await daily(), after);
    assert.equal(await button(action).count(), 0);
    assert.equal(await button("Ir al Mc").count(), 0);
    assert.ok(
      (await page.locator(".barrio-info").innerText()).includes(chosen),
    );
    await tap("Gimnasio");
    assert.equal(await page.locator("[data-train]").count(), 3);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log(
    "Four personal options, Mc, back, persistence and unchanged outing OK",
  );
} finally {
  await browser.close();
}
