import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
import { createBot } from "../src/bot.ts";

function runRoster(level) {
  const wins = Array(4).fill(0);
  const allWins = Array(4).fill(0);
  const sideWins = [0, 0];
  const unresolved = [];
  for (const leftStyle of [0, 1, 2]) {
    for (const rightStyle of [0, 1, 2]) {
      for (let left = 0; left < 4; left++) {
        for (let right = 0; right < 4; right++) {
          if (left === right) continue;
          const match = duel([leftStyle, rightStyle], false, [left, right]);
          const bots = [createBot(), createBot()];
          for (let tick = 0; tick < 20_000 && match.champion < 0; tick++) {
            step(
              match,
              bots.map((bot, side) => bot(match, side, level)),
            );
          }
          if (match.champion < 0) unresolved.push({ level, leftStyle, rightStyle, left, right });
          else {
            const winner = match.champion === 0 ? left : right;
            if (leftStyle === rightStyle) wins[winner]++;
            allWins[winner]++;
            sideWins[match.champion]++;
          }
        }
      }
    }
  }
  return { wins, allWins, sideWins, unresolved };
}

test("CPU tactics finish 324 ordered roster fights and retain the same-style balance bounds", (t) => {
  for (const level of [0, 1, 2]) {
    const { wins, allWins, sideWins, unresolved } = runRoster(level);
    assert.deepEqual(
      unresolved,
      [],
      `difficulty ${level} leaves unresolved matches`,
    );
    assert.equal(allWins.reduce((total, count) => total + count, 0), 108);
    t.diagnostic(`difficulty ${level}: roster ${allWins.join("/")}; sides ${sideWins.join("/")}`);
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
