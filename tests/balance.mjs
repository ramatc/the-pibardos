import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
import { createBot } from "../src/bot.ts";

function runRoster(level) {
  const wins = Array(4).fill(0);
  const unresolved = [];
  for (const style of [0, 1, 2]) {
    for (let left = 0; left < 4; left++) {
      for (let right = 0; right < 4; right++) {
        if (left === right) continue;
        const match = duel([style, style], false, [left, right]);
        const bots = [createBot(), createBot()];
        for (let tick = 0; tick < 20_000 && match.champion < 0; tick++) {
          step(
            match,
            bots.map((bot, side) => bot(match, side, level)),
          );
        }
        if (match.champion < 0) unresolved.push({ level, style, left, right });
        else wins[match.champion === 0 ? left : right]++;
      }
    }
  }
  return { wins, unresolved };
}

test("CPU tactics finish the 108 same-style roster fights without zero-win extremes", () => {
  for (const level of [0, 1, 2]) {
    const { wins, unresolved } = runRoster(level);
    assert.deepEqual(
      unresolved,
      [],
      `difficulty ${level} leaves unresolved matches`,
    );
    assert.ok(
      wins.every((wins) => wins > 0),
      `difficulty ${level}: ${wins}`,
    );
    assert.ok(Math.max(...wins) < 18, `undefeated at level ${level}: ${wins}`);
    if (level >= 1) {
      assert.ok(
        Math.max(...wins) - Math.min(...wins) <= 4,
        `difficulty ${level}: ${wins}`,
      );
    }
  }
});
