import { test } from "node:test";
import assert from "node:assert/strict";
import { collectCards } from "../src/album.ts";
test("Seven collectible cards, once only, with human wins and cumulative progress", () => {
  const a = { cards: 0, winners: 0, meals: 0 };
  const fight = (stage, w, l, sweep = false, ultimate = false, human = true) =>
    collectCards(a, stage, w, l, sweep, ultimate, human).length;
  assert.equal(fight(4, 0, 1, false, false, false), 0);
  assert.equal(fight(4, 0, 1), 1);
  assert.equal(fight(4, 0, 1), 0);
  for (let i = 1; i <= 11; i++) assert.equal(fight(1, 0, 2), Number(i === 10));
  assert.equal(fight(0, 1, 0), 1);
  assert.equal(fight(0, 1, 0, false, true), 1);
  assert.equal(fight(2, 3, 2), 0);
  assert.equal(fight(2, 3, 2, true), 1);
  assert.equal(fight(3, 2, 0), 2);
  assert.deepEqual(a, { cards: 127, winners: 15, meals: 10 });
});
