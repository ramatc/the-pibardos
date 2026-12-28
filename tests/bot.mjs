import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
import { createBot } from "../src/bot.ts";

test("CPU jumps over approaching waves and punishes recovery", () => {
  const m = matchFor(1, 110);
  m.waves[1] = { kind: "push", x: 377, dir: -1, origin: 410 };
  assert.match(createBot()(m, 0, 2), /w/);
  m.waves[1] = null;
  m.p[1].x = 344;
  m.p[1].pose = "recover";
  assert.equal(createBot()(m, 0, 2), "g");
});

test("hard CPU closes the gap before punishing recovery on either side", () => {
  const m = matchFor(0, 62);
  for (const p of m.p) p.pose = "recover";
  assert.equal(createBot()(m, 0, 2), "d");
  assert.equal(createBot()(m, 1, 2), "a");
});

test("CPU approaches the opponent after a jump crosses sides", () => {
  const match = matchFor(0, 51);
  for (let frame = 0; frame < 125; frame++) step(match, ["wd", ""]);
  assert.ok(match.p[0].x - match.p[1].x > 100);
  assert.deepEqual(match.p.map((p) => p.face), [-1, 1]);
  for (const p of match.p) p.cool = 60;
  assert.deepEqual(match.p.map((_, side) => createBot()(match, side, 2)), ["a", "d"]);
});

test("CPU does not repeat a stale direction before its next scheduled decision", () => {
  const before = matchFor(0, 125);
  before.p[0].cool = 60;
  const bot = createBot();
  let input = "";
  for (let n = 0; n < 6; n++) input = bot(before, 0, 0);
  assert.equal(input, "d");
  [before.p[0].x, before.p[1].x] = [before.p[1].x, before.p[0].x];
  step(before, ["", ""]);
  assert.equal(before.p[0].face, -1);
  assert.equal(bot(before, 0, 0), "");
});

function matchFor(kind, gap = 80) {
  const m = duel([0, 0], false, [kind, (kind + 1) % 4]);
  m.p[0].x = 300;
  m.p[1].x = 300 + gap;
  return m;
}

test("bot chooses only legal current-frame input letters and never mutates the match", () => {
  for (const difficulty of [0, 1, 2]) {
    const m = matchFor(0, 90);
    const before = JSON.stringify(m);
    const input = createBot()(m, 0, difficulty);
    assert.match(input, /^[adwsrfghtue]*$/);
    assert.equal(JSON.stringify(m), before);
  }
});

test("fighter personalities select every mapped special from present state", () => {
  const cases = [
    [0, 70, "e", true],
    [0, 80, "de"],
    [0, 45, "se"],
    [1, 160, "e"],
    [1, 90, "de"],
    [1, 45, "se"],
    [2, 150, "e"],
    [2, 90, "se"],
    [2, 45, "de"],
    [3, 45, "e"],
    [3, 150, "de"],
    [3, 70, "se"],
  ];
  for (const [kind, gap, expected, threat] of cases) {
    const m = matchFor(kind, gap);
    if (threat) {
      m.p[1].action = "f";
      m.p[1].pose = "active";
    }
    assert.equal(createBot()(m, 0, 2), expected, `fighter ${kind}, gap ${gap}`);
  }
});

test("Llanos defends an active nearby threat and a full meter bot uses the ultimate", () => {
  const defend = matchFor(3, 50);
  defend.p[1].action = "f";
  defend.p[1].pose = "active";
  assert.equal(createBot()(defend, 0, 2), "a");

  const finisher = matchFor(2, 45);
  finisher.p[0].power = 100;
  assert.equal(createBot()(finisher, 0, 2), "u");
});

test("difficulty changes decision cadence without changing match rules", () => {
  const easy = createBot();
  const hard = createBot();
  const m = matchFor(2, 140);
  assert.equal(easy(m, 0, 0), "");
  assert.equal(hard(m, 0, 2), "e");
  assert.equal(easy(m, 0, 0), "");
  assert.equal(hard(m, 0, 2), "e");
});
