import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
import { createCup, cupGameReport, summarizeCupSession, trackCupMatch } from "../src/cup.ts";

test("cup telemetry is opt-in and preserves ordinary round resolution", () => {
  const plain = duel();
  const tracked = duel();
  trackCupMatch(tracked, 2);
  for (const match of [plain, tracked]) {
    match.left = 1;
    match.p[1].hp = 900;
    step(match, ["", ""]);
  }
  assert.deepEqual(plain.wins, tracked.wins);
  assert.equal(plain.result, tracked.result);
  assert.equal(plain.cupTelemetry, undefined);
  assert.deepEqual(tracked.cupTelemetry.rounds, [
    { venue: 2, winner: 0, ko: false, perfect: true },
  ]);
});

test("tournament telemetry records venue, draws, KO and no-damage rounds across resets", () => {
  const match = duel([0, 0], false, [2, 0]);
  trackCupMatch(match, 1);
  assert.equal(cupGameReport(match, 10), null);
  function round(hp, venue) {
    match.cupTelemetry.venue = venue;
    match.p.forEach((p, i) => { p.hp = hp[i]; });
    match.left = 1;
    step(match, ["", ""]);
    if (match.champion < 0) for (let i = 0; i < 108; i++) step(match, ["", ""]);
  }
  round([0, 1000], 1);
  round([0, 0], 2);
  round([900, 0], 1);
  round([1000, 50], 3);
  assert.deepEqual(match.cupTelemetry.rounds, [
    { venue: 1, winner: 1, ko: true, perfect: true },
    { venue: 2, winner: -1, ko: false, perfect: false },
    { venue: 1, winner: 0, ko: true, perfect: false },
    { venue: 3, winner: 0, ko: false, perfect: true },
  ]);
  const report = summarizeCupSession([cupGameReport(match, 11)]);
  assert.deepEqual(report.comeback, { ids: [2], value: 1 });
  assert.deepEqual(report.venue, { ids: [1], value: 2 });
});

test("tournament ultimate highlight uses actual damage and ignores whiffs", () => {
  const match = duel();
  trackCupMatch(match, 0);
  match.p[0].power = 100;
  for (let i = 0; i < 30; i++) step(match, ["u", ""]);
  assert.deepEqual(match.cupTelemetry.ultimate, [0, 0]);
  for (let i = 0; i < 100; i++) step(match, ["", ""]);
  match.p[0].x = 300;
  match.p[1].x = 340;
  match.p[0].power = 100;
  match.p[1].hp = 65;
  step(match, ["", ""]);
  for (let i = 0; i < 150; i++) step(match, ["u", ""]);
  assert.equal(match.stats[0].damage, 65);
  assert.deepEqual(match.cupTelemetry.ultimate, [65, 0]);
});

test("session aggregates reversed pairs, streaks and latest completed bouts without inventing records", () => {
  const first = finished([2, 0], 0, [{ best: 4 }, { best: 1 }]);
  trackCupMatch(first, 1);
  first.cupTelemetry.rounds.push({ venue: 1, winner: 0, ko: true, perfect: true });
  first.cupTelemetry.ultimate[0] = 90;
  const games = [
    cupGameReport(first, 10),
    cupGameReport(finished([0, 2], 1, [{ best: 3 }]), 20),
    cupGameReport(finished([0, 1], 0), 30),
    cupGameReport(finished([2, 1], 0), 40),
    cupGameReport(finished([1, 2], 0), 50),
    cupGameReport(finished([2, 0], 0), 60),
  ];
  const report = summarizeCupSession(games);
  const pair = report.rivalries.find(({ pair }) => pair.join() === "0,2");
  assert.deepEqual(pair.wins, [0, 3]);
  assert.equal(pair.games, 3);
  assert.deepEqual(pair.combo, [3, 4]);
  assert.deepEqual(pair.ko, [0, 1]);
  assert.deepEqual(pair.perfect, [0, 1]);
  assert.equal(pair.latest, games[5]);
  assert.deepEqual(report.usage, { ids: [2], value: 5 });
  assert.deepEqual(report.streak, { ids: [2], value: 3 });
  assert.deepEqual(report.ultimate, { ids: [2], value: 90 });
  assert.equal(report.comeback, null);
  assert.deepEqual(report.recent, games.slice(1).reverse());
  assert.equal(summarizeCupSession([]).ultimate, null);
});

test("draw remains fixed through semifinals and sends winners and losers to the right match", () => {
  for (const bronze of [true, false]) {
    const cup = createCup(bronze, false, [2, 0, 3, 1]);
    assert.deepEqual(cup.next, [2, 0]);
    cup.record(finished([2, 0], 1));
    assert.deepEqual(cup.next, [3, 1]);
    cup.record(finished([3, 1], 0));
    if (bronze) {
      assert.deepEqual(cup.next, [2, 1]);
      cup.record(finished([2, 1], 0));
    }
    assert.deepEqual(cup.next, [0, 3]);
    cup.record(finished([0, 3], 1));
    assert.deepEqual(cup.podium, bronze ? [3, 0, 2] : [3, 0]);
  }
});
test("cup intro distinguishes a direct final from bronze and tracks both league ranks", () => {
  for (const bronze of [false, true]) {
    const c = createCup(bronze);
    assert.equal(c.preview.title, "SEMIFINAL 1");
    c.record(finished(c.next, 0));
    assert.equal(c.preview.title, "SEMIFINAL 2");
    c.record(finished(c.next, 1));
    if (bronze) {
      assert.equal(c.preview.title, "TERCER PUESTO");
      c.record(finished(c.next, 0));
    }
    assert.equal(c.preview.title, "FINAL");
    c.record(finished(c.next, 0));
    assert.equal(c.preview, null);
  }
  const league = createCup(false, true);
  league.record(finished(league.next, 0));
  league.record(finished(league.next, 1));
  assert.equal(league.preview.title, "FECHA 2 / 3");
  assert.deepEqual(league.preview.badges, ["1° · 1 G", "3° · 0 G"]);
});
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
