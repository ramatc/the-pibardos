import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = process.env.TOOL_ROOT || ".";
const { chromium } = createRequire(resolve(root, "package.json"))("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 800 },
  });
  page.setDefaultTimeout(3000);
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.next = fn;
      return 1;
    };
    window.time = 500;
    window.run = (n = 1) => {
      while (n--) window.next((window.time += 100));
    };
  });
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  const run = (n) => page.evaluate((n) => window.run(n), n);
  const click = (label) =>
    page.getByRole("button", { name: label, exact: true }).click();
  const key = (k) => page.keyboard.press(k);
  const state = () => page.locator("canvas").getAttribute("aria-label");
  const snap = async (name) => {
    if (process.env.TOOL_ROOT)
      await page.screenshot({ path: resolve(root, name + ".png") });
  };
  await run();
  await page.locator('[data-home="0"]').click();
  await run();
  const selection = async () => (await state()).split(" · ").slice(-3);
  const original = await selection();
  await click("Modo Caos");
  await click("Gesell Descontrolado");
  await page.locator("#chaosStart").click();
  await run();
  assert.match(await state(), /Gravedad baja.*Objetos.*GESELL/);
  await key("Enter");
  await run(2);
  await key("Enter");
  await run(50);
  assert.match(await state(), /Hamburguesa|Papas|Micrófono/);
  await snap("gesell-objetos");
  await key("Escape");
  await run();
  await click("Versus");
  await run();
  assert.deepEqual(await selection(), original);
  assert.doesNotMatch(await state(), /Caos|Hamburguesa|Papas|Micrófono/);
  await click("Modo Caos");
  await click("No sé qué estoy jugando");
  await page.evaluate(() => {
    window.realRandom = Math.random;
    Math.random = () => 0.91;
  });
  await page.locator("#chaosStart").click();
  await page.evaluate(() => {
    Math.random = window.realRandom;
  });
  await run();
  const draw = await selection();
  assert.notEqual(draw[0], original[0]);
  assert.notEqual(draw[1], original[1]);
  assert.notEqual(draw[0].slice(3), draw[1].slice(3));
  assert.notEqual(draw[2], original[2]);
  await click("Versus");
  await run();
  assert.deepEqual(await selection(), original);
  await click("Modo Caos");
  await click("Una y a casa");
  await page.locator('[data-rule="sudden"]').click();
  await page.locator('[data-rule="sudden"]').click();
  await page.locator("#chaosStart").click();
  await key("Enter");
  await run(2);
  await key("Enter");
  const saved = () => page.evaluate(() => ({ ...localStorage }));
  const beforeChaos = await saved();
  for (let round = 0; round < 2; round++) {
    await run(40);
    await page.keyboard.down("d");
    await run(30);
    await page.keyboard.up("d");
    await key("f");
    await run(40);
  }
  assert.match(await state(), /Ganó J1.*Muerte súbita/);
  assert.deepEqual(await saved(), beforeChaos);
  await run(30);
  await key("c");
  assert.ok(await page.locator("#chaosStart").isVisible());
  await click("Versus");
  await run();
  assert.doesNotMatch(await state(), /Caos/);
  await page.reload();
  await run();
  await click("Opciones");
  await click("Ver créditos");
  assert.equal(await page.locator("#credits canvas").count(), 4);
  await click("Volver a opciones");
  await page.locator("#level").selectOption("2");
  await page.reload();
  await run();
  await click("Opciones");
  assert.equal(await page.locator("#level").inputValue(), "2");
  await click("Entrenamiento");
  await key("Enter");
  await run(5);
  await key("x");
  await run(2);
  assert.match(await state(), /Entrenamiento.*Áreas/);
  await page.keyboard.down("d");
  await run(17);
  await page.keyboard.up("d");
  await key("g");
  await run(6);
  assert.match(await state(), /Daño 75/);
  await snap("lab");
  await key("Backspace");
  await run();
  assert.match(await state(), /Daño 0/);
  await key("Escape");
  await run();
  await click("Arcade");
  await page.locator('[data-level="0"]').click();
  await run();
  await key("Enter");
  await key("Enter");
  await run(5);
  assert.match(await state(), /Arcade 1\/3/);
  await key("Enter");
  await run(200);
  assert.doesNotMatch(await state(), /J1 1000/);
  await key("Escape");
  await run();
  await click("Pibardolimpiadas");
  assert.equal(await page.locator(".cup-crest").count(), 1);
  await click("Todos CPU");
  await page.locator("#bronze").check();
  await snap("bracket");
  async function playTournament(count) {
    for (let i = 0; i < count; i++) {
      await click("Pelear");
      await run(2);
      await key("Enter");
      const result = await page.evaluate(() => {
        const canvas = document.querySelector("canvas");
        const ctx = canvas.getContext("2d");
        const methods = [
          "drawImage",
          "fillText",
          "fillRect",
          "strokeRect",
          "stroke",
          "fill",
        ];
        for (const m of methods) ctx[m] = () => {};
        for (
          let n = 0;
          n < 5400 && !canvas.getAttribute("aria-label").includes("Ganó");
          n++
        )
          window.run();
        for (const m of methods) delete ctx[m];
        return canvas.getAttribute("aria-label");
      });
      assert.match(result, /Ganó/);
      if (!i && count === 4) {
        const sizes = await page.evaluate(() => {
          const ctx = document.querySelector("canvas").getContext("2d");
          const draw = ctx.drawImage;
          const widths = [];
          ctx.drawImage = function (img, ...args) {
            const w = args.at(-2);
            if (w >= 90 && w <= 155 && w === args.at(-1)) widths.push(w);
            return draw.call(this, img, ...args);
          };
          window.run(30);
          delete ctx.drawImage;
          return [...new Set(widths)];
        });
        assert.ok(
          sizes.length > 2,
          "Winner and runner-up animate into their final sizes",
        );
      }
      await run(18);
      await key("Enter");
      await run();
      if (count === 6 && i === 0)
        assert.equal(await page.locator("[data-fixture]").count(), 6);
    }
  }
  await playTournament(4);
  assert.match(await page.locator("#panel").innerText(), /CAMPEÓN/i);
  assert.ok(await page.locator(".champion-line").innerText());
  await page
    .locator(".faces")
    .evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
    );
  await snap("podium");
  await click("Nuevo torneo");
  await click("Pelear");
  await run(2);
  await key("Enter");
  await run(10);
  await key("Escape");
  await run();
  await click("Pibardolimpiadas");
  await page.locator("#league").check();
  assert.equal(await page.locator("#bronze").count(), 0);
  assert.equal(await page.locator("[data-fixture]").count(), 6);
  await playTournament(6);
  assert.equal(await page.locator("[data-standing]").count(), 4);
  assert.equal(await page.locator("[data-rivalry]").count(), 6);
  assert.equal(await page.locator(".faces").count(), 1);
  await click("Nuevo torneo");
  assert.equal(await page.locator("[data-rivalry]").count(), 6);
  assert.equal(await page.locator("#bronze").count(), 1);
  await page.reload();
  await run();
  await click("Salón de la Fama");
  assert.match(await page.locator("#panel").innerText(), /Oro:/i);
  assert.match(
    await page.locator("#wardrobe").innerText(),
    /DISFRACES · 0\/12/,
  );
  assert.equal(
    await page.evaluate(() =>
      Object.keys(localStorage).some((k) => k.startsWith("pibardos.wardrobe.")),
    ),
    false,
  );
  const medals = page.locator("#medals");
  assert.match(await medals.innerText(), /5 de 8/i);
  assert.equal(await medals.locator(".pending").count(), 3);
  assert.ok(
    await medals.evaluate(
      (el) =>
        el.querySelector(".faces").getBoundingClientRect().bottom <=
        el.querySelector(".events").getBoundingClientRect().top,
    ),
  );
  assert.match(await page.locator("#champions").innerText(), /Oro:/);
  await snap("hall");
  await click("Editar resultados");
  await page.getByLabel("Ping-pong", { exact: true }).selectOption("1");
  await page.getByLabel("Fight Club", { exact: true }).selectOption("2");
  await click("Cancelar");
  assert.match(await medals.innerText(), /5 de 8/i);
  await click("Editar resultados");
  await page.getByLabel("Ping-pong", { exact: true }).selectOption("1");
  await page.getByLabel("Fight Club", { exact: true }).selectOption("2");
  await click("Guardar en este navegador");
  await page.reload();
  await run();
  await click("Salón de la Fama");
  assert.match(await medals.innerText(), /7 de 9/i);
  assert.match(await medals.innerText(), /LIZORZO\s+1 medalla/i);
  assert.equal(await medals.locator(".pending").count(), 2);
  assert.match(await page.locator("#champions").innerText(), /Oro:/);
  await click("Arcade");
  await page.locator('[data-level="0"]').click();
  await key("d");
  await key("v");
  await run();
  assert.match(await state(), /Ficha · LIZORZO.*Ping-pong/);
  await key("Escape");
  await key("Enter");
  for (let fight = 1; fight <= 3; fight++) {
    if (fight === 1) await key("Enter");
    await run();
    assert.ok((await state()).includes("Arcade " + fight + "/3"));
    await key("Enter");
    // Let Chromium decode the next opponent before advancing the simulated fight synchronously.
    await page.waitForFunction(
      () => {
        window.run();
        return document
          .querySelector("canvas")
          .getAttribute("aria-label")
          .startsWith("Combate");
      },
      undefined,
      { polling: 25 },
    );
    await page.evaluate(() => {
      window.run(12);
      window.next((window.time += 50));
      const canvas = document.querySelector("canvas"),
        ctx = canvas.getContext("2d");
      const methods = [
        "drawImage",
        "fillText",
        "fillRect",
        "strokeRect",
        "stroke",
        "fill",
      ];
      for (const m of methods) ctx[m] = () => {};
      const send = (code, down) =>
        window.dispatchEvent(
          new KeyboardEvent(down ? "keydown" : "keyup", { code }),
        );
      send("KeyD", true);
      for (
        let n = 0;
        n < 4000 && !canvas.getAttribute("aria-label").includes("Ganó");
        n++
      ) {
        send("KeyD", true);
        send("KeyF", n % 9 === 0);
        send("KeyG", n % 9 === 2);
        send("KeyH", n % 9 === 4);
        window.run();
      }
      send("KeyD", false);
      send("KeyF", false);
      send("KeyG", false);
      send("KeyH", false);
      for (const m of methods) delete ctx[m];
      window.run();
    });
    assert.match(await state(), /Ganó J1/);
    await run(18);
    if (fight < 3) await key("Enter");
  }
  await snap("arcade");
  await key("Enter");
  await run();
  assert.match(await state(), /Inicio/);
  await page.evaluate(() => {
    navigator.getGamepads = () => {
      throw new Error("Unavailable");
    };
    window.run();
  });
  await page.evaluate(() => {
    window.pads = [
      { axes: [1, 0], buttons: [] },
      { axes: [-1, 0], buttons: [] },
    ];
    navigator.getGamepads = () => window.pads;
  });
  await key("Enter");
  await key("Enter");
  await run(25);
  await page.evaluate(() => {
    window.pads[1].buttons[2] = { pressed: true };
    window.run(5);
  });
  assert.match(await state(), /J1 925/);
  assert.deepEqual(errors, []);
  console.log(
    "Options, training, Arcade CPU, all four cup matches, podium and history OK",
  );
} finally {
  await browser.close();
}
