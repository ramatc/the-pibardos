import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(
  resolve(process.env.TOOL_ROOT || ".", "package.json"),
)("playwright");
const browser = await chromium.launch();
try {
  const results = [];
  for (const hz of [30, 60, 120]) {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.requestAnimationFrame = (fn) => {
        window.paintNext = fn;
        return 1;
      };
    });
    await page.goto(pathToFileURL(resolve("dist/index.html")).href);
    await page.keyboard.press("Enter");
    const trace = await page.evaluate((rate) => {
      const canvas = document.querySelector("canvas");
      const key = (code, on) =>
        window.dispatchEvent(
          new KeyboardEvent(on ? "keydown" : "keyup", { code }),
        );
      const events = {
        0: ["Enter", true],
        2: ["Enter", true],
        90: ["KeyD", true],
        180: ["KeyD", false],
        182: ["KeyH", true],
        184: ["KeyH", false],
        240: ["KeyW", true],
        242: ["KeyW", false],
      };
      const out = [];
      window.paintNext(100);
      for (let n = 0; n < rate * 5; n++) {
        const frame = (n * 60) / rate;
        if (events[frame]) key(...events[frame]);
        window.paintNext(100 + ((n + 1) * 1000) / rate);
        if (Number.isInteger(((n + 1) * 30) / rate)) {
          const data = canvas
            .getContext("2d")
            .getImageData(0, 0, 640, 360).data;
          let hash = 0;
          for (let j = 0; j < data.length; j += 16)
            hash = (hash * 31 + data[j]) | 0;
          out.push([canvas.getAttribute("aria-label"), hash]);
        }
      }
      return out;
    }, hz);
    assert.match(trace.at(-1)[0], /880/);
    results.push(trace);
    await page.close();
  }
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[1], results[2]);
  console.log("30 / 60 / 120 Hz: 150 matching HUD and sampled canvas frames");
} finally {
  await browser.close();
}
