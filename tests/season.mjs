import { duel, step } from "../src/core.ts";
import { rivalDate, openCareerRound, applyTraining } from "../src/season.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("a defeat takes precedence over damage and ties favor the first meeting", () => {
  assert.equal(rivalDate([1900, -700, -800]), 2);
  assert.equal(rivalDate([1, 901, 901]), 1);
  assert.equal(rivalDate([-900, -500, 600, -2900]), 0);
});
test("focus and technique only change the player's starting power and recovery", () => {
  const m = duel(),
    stats = [2, 3, 0];
  openCareerRound(m, stats);
  step(m, ["e", "e"]);
  applyTraining(m, stats);
  assert.deepEqual(
    m.p.map((p) => [p.power, p.cool]),
    [
      [20, 102],
      [0, 120],
    ],
  );
});
test("guard awards extra power on a successful block, never past 100", () => {
  for (const [initial, expected] of [
    [0, 9],
    [97, 100],
  ]) {
    const m = duel();
    m.p[0].x = 290;
    m.p[1].x = 340;
    m.p[0].power = initial;
    for (let n = 0; n < 20 && !m.stop; n++) {
      step(m, ["a", "f"]);
      applyTraining(m, [0, 0, 2]);
    }
    assert.equal(m.p[0].pose, "block");
    assert.equal(m.p[0].power, expected);
    assert.equal(m.p[0].hp, 1000);
  }
});
