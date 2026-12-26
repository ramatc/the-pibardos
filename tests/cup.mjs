import test from "node:test";
import assert from "node:assert/strict";
import { duel } from "../src/core.ts";
import { createCup } from "../src/cup.ts";

function finished(pair, champion, stats = []) {
  const match = duel([0, 0], false, pair);
  match.champion = champion;
  match.wins = champion ? [1, 2] : [2, 0];
  match.stats = [0, 1].map((id) =>
    Object.assign({ damage: 0, best: 0, specials: 0 }, stats[id]),
  );
  return match;
}

test("league plays six unique fixtures and ranks by wins, round margin and roster order", () => {
  const league = createCup(false, true);
  const pairs = new Set();
  for (let i = 0; i < 6; i++) {
    const pair = league.next;
    assert.ok(pair);
    pairs.add([...pair].sort().join("-"));
    league.record(finished(pair, 0, [{ damage: 15 }, { damage: 5 }]));
  }
  assert.equal(pairs.size, 6);
  assert.equal(league.next, null);
  assert.deepEqual(league.podium, [0, 1, 2]);
  assert.deepEqual(
    league.stats.map((s) => s.wins),
    [3, 2, 1, 0],
  );
  assert.deepEqual(
    league.stats.map((s) => s.damage),
    [45, 35, 25, 15],
  );
  assert.throws(() => league.record(finished([0, 1], 0)), /complete/);
});

test("three-way ties use round margin before roster order", () => {
  const league = createCup(false, true);
  while (league.next) {
    const [a, b] = league.next;
    league.record(finished([a, b], a === 0 && b === 2 ? 1 : 0));
  }
  assert.deepEqual(league.podium, [0, 1, 2]);
  assert.deepEqual(
    league.standings.map((s) => s.margin),
    [3, 2, 1, -6],
  );
});

test("a cup advances from semifinals to final and combines fighter statistics", () => {
  const cup = createCup(false);
  assert.deepEqual(cup.next, [0, 1]);

  const semiOne = finished([0, 1], 0, [
    { damage: 120, best: 3, specials: 1 },
    { damage: 40, best: 1 },
  ]);
  const original = structuredClone(semiOne);
  cup.record(semiOne);
  assert.deepEqual(semiOne, original);
  assert.deepEqual(cup.next, [2, 3]);

  cup.record(finished([2, 3], 1, [{ damage: 30 }, { damage: 90, best: 2 }]));
  assert.deepEqual(cup.next, [0, 3]);
  cup.record(
    finished([0, 3], 1, [
      { damage: 50 },
      { damage: 200, best: 4, specials: 2 },
    ]),
  );

  assert.equal(cup.next, null);
  assert.deepEqual(cup.games, [
    { pair: [0, 1], winner: 0, score: [2, 0] },
    { pair: [2, 3], winner: 3, score: [1, 2] },
    { pair: [0, 3], winner: 3, score: [1, 2] },
  ]);
  assert.deepEqual(cup.podium, [3, 0]);
  assert.deepEqual(cup.stats, [
    { wins: 1, damage: 170, best: 3, specials: 1 },
    { wins: 0, damage: 40, best: 1, specials: 0 },
    { wins: 0, damage: 30, best: 0, specials: 0 },
    { wins: 2, damage: 290, best: 4, specials: 2 },
  ]);
});

test("an optional bronze match decides third place and rejects invalid records", () => {
  const cup = createCup(true);
  assert.throws(() => cup.record(finished([2, 3], 0)), /current pair/);
  assert.throws(() => cup.record(duel([0, 0], false, [0, 1])), /finished/);

  cup.record(finished([0, 1], 1));
  cup.record(finished([2, 3], 0));
  assert.deepEqual(cup.next, [0, 3]);
  cup.record(finished([0, 3], 0));
  assert.deepEqual(cup.next, [1, 2]);
  cup.record(finished([1, 2], 1));

  assert.deepEqual(cup.podium, [2, 1, 0]);
  assert.throws(() => cup.record(finished([1, 2], 1)), /complete/);
});
