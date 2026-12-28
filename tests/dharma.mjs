import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  for (const [choice, time, message, build] of [
    ["Pasar por el cumple", "18:00", "Guardame torta", "dist/web"],
    ["Mandar un audio", "16:00", "Ya mandé el audio", "dist"],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      offline: true,
    });
    page.setDefaultTimeout(3500);
    page.setDefaultNavigationTimeout(15000);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const tap = (name) => button(name).tap();
    const open = async () => {
      await tap("Carrera");
      await tap("LLANOS");
      await tap("Laburo");
    };
    const daily = page.locator(".daily");
    await page.goto(pathToFileURL(resolve(build, "index.html")).href);
    await open();
    await tap("Hacer un turno");
    assert.equal(await button(choice).count(), 1);
    assert.match(await daily.innerText(), /08:00.*\$500/s);
    await tap("Casa");
    await tap("Laburo");
    assert.match(await daily.innerText(), /08:00.*\$500/s);
    await tap("Hacer un turno");
    await tap(choice);
    for (let i = 0; i < 2; i++) {
      if (i) {
        await page.reload();
        await open();
      }
      const stats = await daily.innerText();
      assert.ok(stats.includes(time));
      assert.match(stats, /\$2000.*60%.*45%/s);
      assert.ok(
        (await page.locator(".barrio-info").innerText()).includes(message),
      );
      assert.equal(await button(choice).count(), 0);
      assert.equal(await button("Hacer un turno").count(), 0);
      assert.match(
        await page.locator(".trip-stats").innerText(),
        /Vale listo/i,
      );
    }
    await tap("Pizzería");
    await tap("Canjear vale");
    assert.match(await daily.innerText(), /Hambre 0%/i);
    await page.close();
    console.log(choice, time, "OK");
  }
  const late = await browser.newPage();
  await late.goto(pathToFileURL(resolve("dist/web/index.html")).href);
  const key = "pibardos.daily.v1.3";
  await late.evaluate((key) => {
    localStorage.setItem(
      key,
      JSON.stringify({
        day: 2,
        hour: 14,
        cash: 500,
        energy: 100,
        hunger: 10,
        lesson: -1,
      }),
    );
  }, key);
  await late.reload();
  const action = (name) => late.getByRole("button", { name, exact: true });
  for (const name of ["Carrera", "LLANOS", "Laburo", "Hacer un turno"])
    await action(name).click();
  assert.ok(await action("Pasar por el cumple").isDisabled());
  await action("Mandar un audio").click();
  const saved = await late.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    key,
  );
  assert.deepEqual(saved.dharma, { version: 1, choice: "audio" });
  assert.equal(saved.hour, 22);
} finally {
  await browser.close();
}
