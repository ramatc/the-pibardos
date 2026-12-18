import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
function pair(gap = 43) {
  const m = duel();
  m.p[0].x = 300;
  m.p[1].x = 300 + gap;
  return m;
}
function run(m, n, a = "", b = "") {
  while (n--) step(m, [a, b]);
  return m.p;
}
test("single hit, startup, energy and range", () => {
  let m = pair();
  let [a, b] = run(m, 5, "f");
  assert.equal(b.hp, 1000);
  run(m, 45, "f");
  assert.deepEqual([b.hp, a.power], [955, 5]);
  assert.equal(run(pair(68), 12, "f")[1].hp, 1000);
});
test("guard heights and throws", () => {
  for (const [move, block, damage] of [
    ["f", "d", 0],
    ["sf", "sd", 0],
    ["sf", "d", 55],
    ["t", "d", 95],
    ["g", "", 75],
    ["h", "", 120],
  ])
    assert.equal(run(pair(), 20, move, block)[1].hp, 1000 - damage);
});
test("trades, throw clash and counter", () => {
  assert.deepEqual(
    run(pair(), 10, "f", "f").map((x) => x.hp),
    [955, 955],
  );
  assert.deepEqual(
    run(pair(), 12, "t", "t").map((x) => x.hp),
    [1000, 1000],
  );
  assert.equal(run(pair(), 6, "f", "h")[1].note, "CONTRA");
});
test("buffer and combo scaling", () => {
  let m = pair();
  run(m, 7, "f");
  run(m, 1, "g");
  run(m, 14);
  assert.equal(m.p[1].hp, 892);
});
test("dash, jump, crossing, bounds and landing", () => {
  let m = pair();
  run(m, 12, "ar");
  assert.ok(m.p[0].x < 255);
  run(m, 60);
  run(m, 55, "wd");
  assert.equal(m.p[0].y, 0);
  run(m, 400, "d", "d");
  assert.ok(Math.abs(m.p[0].x - m.p[1].x) >= 40);
  assert.ok(m.p.every((p) => p.x <= 614));
});
test("aerial beats low guard", () => {
  let m = pair();
  run(m, 26, "w", "sd");
  run(m, 14, "g", "sd");
  assert.equal(m.p[1].hp, 930);
});
test("timeout, tied round, KO, reset and best of three", () => {
  let m = pair();
  run(m, 5400);
  assert.equal(m.result, "EMPATE");
  assert.deepEqual(m.wins, [0, 0]);
  for (let i of [0, 1, 0]) {
    run(m, 120);
    assert.equal(m.p[0].hp, 1000);
    m.left = 1;
    m.p[1 - i].hp = i ? 0 : 999;
    run(m, 1);
  }
  assert.deepEqual(m.wins, [2, 1]);
  assert.equal(m.champion, 0);
  assert.deepEqual(duel().wins, [0, 0]);
});
test("simultaneous KO awards no round", () => {
  let m = pair();
  m.p.forEach((p) => (p.hp = 45));
  run(m, 6, "f", "f");
  assert.equal(m.result, "EMPATE");
});
test("corner styles trade heavy damage for recovery and survive round reset", () => {
  for (const [style, damage, frames] of [
    [0, 120, 41],
    [1, 145, 49],
    [2, 95, 33],
  ]) {
    const m = duel([style, 0]);
    m.p[0].x = 300;
    m.p[1].x = 343;
    run(m, frames + 3, "h");
    assert.equal(m.p[1].hp, 1000 - damage);
    assert.equal(m.p[0].pose, "recover");
    run(m, 4);
    assert.equal(m.p[0].pose, "idle");
    m.left = 1;
    run(m, 109);
    assert.deepEqual(
      m.p.map((p) => p.style),
      [style, 0],
    );
  }
});
test("J2 independently chooses power without changing a light strike", () => {
  const m = duel([2, 1]);
  m.p[1].x = m.p[0].x + 42;
  run(m, 16, "", "h");
  assert.equal(m.p[0].hp, 855);
  run(m, 50);
  run(m, 10, "f");
  assert.equal(m.p[1].hp, 955);
});
