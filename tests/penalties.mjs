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
      // Local web assets render but file:// does not allow reading back pixels.
      const painted = new WeakSet();
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        draw.apply(this, args);
        if (args[0].naturalWidth) painted.add(this.canvas);
      };
      window.playersPainted = () => {
        const players = document.querySelectorAll("[data-field] canvas");
        return (
          players.length === 4 && [...players].every((c) => painted.has(c))
        );
      };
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
    const open = async () => {
      for (const name of ["Carrera", "GASTY", "Cancha"]) await tap(name);
    };
    const stats = () => page.locator(".daily").innerText();
    const checkPlayers = async (shooter, keeper) => {
      const players = page.locator("[data-field] canvas");
      assert.equal(await players.count(), 4);
      for (const [role, name] of [
        ["shooter", shooter],
        ["keeper", keeper],
      ]) {
        assert.equal(
          await page.locator(`[data-${role}]`).getAttribute("aria-label"),
          name,
        );
        assert.match(
          await page.locator(`[data-card="${role}"]`).innerText(),
          new RegExp(name),
        );
      }
      await page.waitForFunction(() => window.playersPainted(), null, {
        polling: 100,
        timeout: 5000,
      });
    };
    await page.goto(pathToFileURL(resolve(build, "index.html")).href);
    await open();
    const before = await stats();
    assert.equal(await page.locator("[data-penalty]").count(), 2);
    await tap("Patear penales");
    await checkPlayers("GASTY", "LLANOS");
    await tap("Omitir");
    await tick(30000);
    assert.equal(await stats(), before);
    await tap("Atajar penales");
    await checkPlayers("LLANOS", "GASTY");
    for (let i = 0; i < 5; i++) {
      await tick(3100);
      await tick(1000);
    }
    assert.match(
      await page.locator("[data-result]").innerText(),
      /0 de 5.*Sin premio/s,
    );
    await tap("Volver al mapa");
    assert.equal(await stats(), before);
    for (const defend of [false, true]) {
      await tap(defend ? "Atajar penales" : "Patear penales");
      for (let i = 0; i < 5; i++) {
        await tick(1300);
        const lane = Number(
          await page.locator("[data-field]").getAttribute("data-lane"),
        );
        const correct = defend ? lane : (lane + 1) % 3;
        const choice = i === 0 ? (defend ? (lane + 1) % 3 : lane) : correct;
        if (defend) await page.keyboard.press(String(choice + 1));
        else await page.locator("[data-kick]").nth(choice).tap();
        await page.keyboard.press("1");
        await tick(1000);
      }
      const result = await page.locator("[data-result]").innerText();
      assert.match(result, /4 de 5/);
      assert.match(result, defend ? /Premio ya cobrado/ : /\+\$200/);
      await tap("Volver al mapa");
      assert.equal(await stats(), before.replace("$500", "$700"));
      assert.equal(await page.locator("[data-play]").count(), 1);
      await page.reload();
      await open();
    }
    assert.deepEqual(errors, []);
    console.log(build, "kick, save, skip, timeout, score and shared reward OK");
    await page.close();
  }
} finally {
  await browser.close();
}
