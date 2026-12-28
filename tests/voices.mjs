import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import {
  readFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { voicePack } from "../voice-pack.mjs";

function verifyPackaging() {
  const cwd = process.cwd(),
    temp = mkdtempSync(resolve(tmpdir(), "pibardos-voice-"));
  try {
    process.chdir(temp);
    mkdirSync("voices");
    for (const id of ["lizorzo", "gasty", "llanos", "announcer"])
      writeFileSync("voices/" + id + ".json", "{}");
    writeFileSync(
      "voices/rama.json",
      JSON.stringify({
        entry: [
          { file: "rama-private.wav", text: "Unreleased" },
          { file: "rama-entry.wav", text: "</script>", approved: true },
        ],
      }),
    );
    writeFileSync("voices/rama-private.wav", "private");
    writeFileSync("voices/rama-entry.wav", "test");
    const web = voicePack(true),
      local = voicePack(false);
    for (const encoded of [web, local]) {
      assert.ok(
        !encoded.includes("Unreleased") && !encoded.includes("</script>"),
      );
      assert.equal(JSON.parse(encoded).rama.entry.length, 1);
    }
    assert.equal(JSON.parse(web).rama.entry[0].src, "voices/rama-entry.wav");
    assert.equal(
      readFileSync("dist/web/voices/rama-entry.wav", "utf8"),
      "test",
    );
    assert.equal(
      JSON.parse(local).rama.entry[0].src,
      "data:audio/wav;base64,dGVzdA==",
    );
    writeFileSync("voices/rama.json", "{}");
    assert.throws(() => voicePack(true), /Stale files/);
  } finally {
    process.chdir(cwd);
    rmSync(temp, { recursive: true });
  }
}
verifyPackaging();
const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const html = readFileSync("dist/web/index.html", "utf8");
  const origin = "http://pibardos.test/";
  const clips = [];
  async function expectClips(count) {
    const deadline = Date.now() + 4000;
    while (clips.length < count && Date.now() < deadline)
      await new Promise((resolve) => setTimeout(resolve, 25));
    assert.equal(clips.length, count, "Expected number of audio playback events");
  }
  let fixture = false;
  function tone() {
    const wav = Buffer.alloc(44 + 16000);
    wav.write("RIFF");
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(8000, 24);
    wav.writeUInt32LE(16000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(16000, 40);
    for (let i = 0; i < 8000; i++)
      wav.writeInt16LE(
        Math.round(500 * Math.sin(i * Math.PI * 0.11)),
        44 + 2 * i,
      );
    return wav;
  }
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url === origin)
      return route.fulfill({
        contentType: "text/html",
        body: fixture
          ? html.replace(
              /<script id="voiceBank" type="application\/json">.*?<\/script>/,
              '<script id="voiceBank" type="application/json">' +
                JSON.stringify({
                  rama: {
                    entry: [{ src: "tone.wav", text: "Prueba de entrada" }],
                    taunt: [{ src: "missing.wav", text: "Prueba ausente" }],
                    light: [
                      { src: "one.wav", text: "Uno" },
                      { src: "two.wav", text: "Dos" },
                    ],
                    heavy: [{ src: "tone.wav", text: "Fuerte" }],
                  },
                }) +
                "</script>",
            )
          : html.replace(
              /<script id="voiceBank" type="application\/json">.*?<\/script>/,
              '<script id="voiceBank" type="application/json">{}</script>',
            ),
      });
    if (url.endsWith("missing.wav")) return route.fulfill({ status: 404 });
    if (url.endsWith(".wav"))
      return route.fulfill({ contentType: "audio/wav", body: tone() });
    if (url.startsWith(origin + "art/"))
      return route.fulfill({
        path: resolve("dist/web", url.slice(origin.length)),
      });
    return route.abort();
  });
  await page.exposeFunction("clipPlayed", (src, vol) => clips.push([src, vol]));
  await page.addInitScript(() => {
    const Base = Audio;
    window.Audio = class extends Base {
      constructor(...args) {
        super(...args);
        this.onplaying = () => window.clipPlayed(this.src, this.volume);
      }
    };
  });
  await page.goto(origin);
  const key = (k) => page.keyboard.press(k);
  await page.locator('[data-home="5"]').click();
  assert.equal(await page.locator("#voices").count(), 1);
  assert.match(
    await page.locator("#voiceStatus").innerText(),
    /Sin voces grabadas/i,
  );
  await page.locator("#voices").fill("50");
  await page.locator("#subtitles").uncheck();
  await page.reload();
  await page.locator('[data-home="5"]').click();
  assert.equal(await page.locator("#voices").inputValue(), "50");
  assert.ok(!(await page.locator("#subtitles").isChecked()));
  await page.locator("#subtitles").check();
  await page.locator('[data-mode="0"]').click();
  await key("Enter");
  assert.ok(await page.locator("#voiceCaption").isHidden());
  assert.equal(clips.length, 0);
  fixture = true;
  await page.reload();
  await key("Enter");
  await key("Enter");
  const caption = page.locator("#voiceCaption");
  await caption.waitFor({ state: "visible", timeout: 1600 });
  assert.match(await caption.textContent(), /RAMA.*Prueba de entrada/);
  await expectClips(1);
  assert.equal(clips[0][1], 0.4);
  await key("Enter");
  assert.ok(await caption.isHidden());
  const canvas = page.locator("#frame > canvas");
  await canvas.waitFor({ state: "visible" });
  await page.waitForFunction(() =>
    document.querySelector("canvas").getAttribute("aria-label").startsWith("Preparación"),
    null, { timeout: 4000 },
  );
  await page.waitForFunction(() =>
    document
      .querySelector("canvas")
      .getAttribute("aria-label")
      .startsWith("Combate"),
  );
  await key("f");
  await expectClips(2);
  await page.waitForTimeout(230);
  await key("h");
  await expectClips(3);
  assert.match(await caption.textContent(), /Fuerte/);
  await caption.waitFor({ state: "hidden", timeout: 3500 });
  await page.waitForTimeout(200);
  await key("f");
  await expectClips(4);
  assert.notEqual(clips[1][0], clips[3][0]);
  await key("Escape");
  assert.ok(await caption.isHidden());
  await key("Escape");
  await page.waitForTimeout(420);
  await key("q");
  await caption.waitFor({ state: "visible", timeout: 3500 });
  assert.match(await caption.textContent(), /Prueba ausente/);
  assert.equal(clips.length, 4);
  await key("Escape");
  assert.ok(await caption.isHidden());
  await page.reload();
  await page.locator('[data-home="5"]').click();
  await page.locator("#voices").fill("0");
  await page.locator('[data-mode="0"]').click();
  await key("Enter");
  await caption.waitFor({ state: "visible", timeout: 1600 });
  assert.match(await caption.textContent(), /Prueba de entrada/);
  assert.equal(clips.length, 4);
  assert.deepEqual(errors, []);
  console.log(
    "Voice settings, fallback, tone playback, priority, rotation and pause OK",
  );
} finally {
  await browser.close();
}
