import { test } from "node:test";
import assert from "node:assert/strict";
import { collectCards } from "../src/album.ts";
test("Pets require human Lizorzo wins, never replace earlier stickers and unlock once", () => {
  const album = { cards: 127, winners: 15, meals: 10, torito: true };
  const play = (venue, winner = 1, sweep = true, human = true) =>
    collectCards(album, venue, winner, 3, sweep, false, human).map(
      (card) => card[0],
    );
  assert.deepEqual(play(0, 1, false), []);
  for (const [venue, name] of [
    [0, "NANO, EL QUINTO PIBARDO"],
    [1, "CHIQUI"],
    [4, "BIGGIE"],
  ]) {
    assert.deepEqual(play(venue, 1, true, false), []);
    assert.deepEqual(play(venue, 2, false), []);
    assert.deepEqual(play(venue, 1, venue === 0), [name]);
    assert.deepEqual(play(venue), []);
  }
  assert.deepEqual(album, {
    cards: 127,
    winners: 15,
    meals: 10,
    torito: true,
    pets: 7,
  });
});
test("Torito requires a human Gasty sweep at the Mc and keeps the original seven bits", () => {
  const album = { cards: 127, winners: 15, meals: 10 };
  const play = (stage, winner, sweep, human) =>
    collectCards(album, stage, winner, 0, sweep, false, human).map(
      (card) => card[0],
    );
  assert.deepEqual(play(1, 2, true, false), []);
  assert.deepEqual(play(1, 2, false, true), []);
  assert.deepEqual(play(0, 2, true, true), []);
  assert.deepEqual(play(1, 1, true, true), ["CHIQUI"]);
  assert.deepEqual(play(1, 2, true, true), ["EL TORITO DE MATADEROS"]);
  assert.deepEqual(play(1, 2, true, true), []);
  assert.deepEqual(album, {
    cards: 127,
    winners: 15,
    meals: 10,
    torito: true,
    pets: 2,
  });
});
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
