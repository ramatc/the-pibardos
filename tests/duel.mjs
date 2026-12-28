import test from "node:test";
import assert from "node:assert/strict";
import { duel, step } from "../src/core.ts";
test("cup best of five keeps its target across a draw and a 2–2 tie; Versus still needs two", () => {
  const m = duel();
  m.winsNeeded = 3;
  for (const side of [0, 1, 0, 1, -1, 0]) {
    m.left = 1;
    if (side >= 0) m.p[1 - side].hp = 990;
    run(m, 1);
    if (m.wins[0] === 3) break;
    assert.equal(m.champion, -1);
    run(m, m.wait);
  }
  assert.deepEqual(m.wins, [3, 2]);
  assert.equal(m.champion, 0);
  assert.equal(duel().winsNeeded, 2);
});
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
test("only a hit during recovery is a punish; damage is unchanged", () => {
  const m = pair(60);
  run(m, 9, "", "t");
  assert.equal(m.p[1].pose, "recover");
  const [, defender] = run(m, 6, "f");
  assert.deepEqual(
    [defender.note, defender.hp, m.stats[0].damage],
    ["CASTIGO", 955, 45],
  );
  const late = pair(60);
  run(late, 35, "", "t");
  assert.equal(run(late, 6, "f")[1].note, "");
});
test("buffer and combo scaling", () => {
  let m = pair();
  run(m, 7, "f");
  run(m, 1, "g");
  run(m, 14);
  assert.equal(m.p[1].hp, 892);
});
test("a timed light, medium and heavy is a real three-hit combo from either side", () => {
  for (const side of [0, 1]) {
    const m = duel();
    m.p[0].x = 300;
    m.p[1].x = 345;
    for (let t = 0; t < 60; t++) {
      const inputs = ["", ""];
      inputs[side] = "fgh"[[0, 12, 26].indexOf(t)] ?? "";
      step(m, inputs, 5, [true, true]);
    }
    assert.equal(m.stats[side].best, 3);
    assert.equal(m.stats[side].damage, 192);
  }
});
test("human combo assist rewards deliberate normal and special cancel inputs", () => {
  const human = (m, n, a = "", b = "") => {
    while (n--) step(m, [a, b], 5, [true, false]);
  };
  const normal = pair();
  human(normal, 1, "f");
  human(normal, 1);
  human(normal, 12);
  human(normal, 1, "g");
  human(normal, 1);
  assert.equal(normal.p[0].action, "g");
  const heavy = pair();
  human(heavy, 1, "g");
  human(heavy, 1);
  human(heavy, 15);
  human(heavy, 1, "h");
  human(heavy, 1);
  assert.equal(heavy.p[0].action, "h");
  const special = pair();
  human(special, 1, "f");
  human(special, 1);
  human(special, 12);
  human(special, 1, "se");
  human(special, 1);
  assert.equal(special.p[0].action, "upper");
});
test("combo assist requires new human presses and never changes default simulation", () => {
  const m = pair();
  run(m, 40, "f");
  assert.equal(m.p[0].action, null);
  const bot = pair();
  run(bot, 1, "f");
  run(bot, 1);
  run(bot, 12);
  run(bot, 1, "g");
  run(bot, 1);
  assert.equal(bot.p[0].action, "f");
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
test("Error 404 slips an incoming attack and counters only on a dodge", () => {
  const m = pair();
  run(m, 28, "e", "f");
  assert.deepEqual(
    m.p.map((p) => p.hp),
    [1000, 914],
  );
  assert.equal(run(pair(), 28, "e")[1].hp, 1000);
});
test("PR del día launches and cannot be repeated during cooldown", () => {
  const m = pair();
  run(m, 14, "se");
  assert.ok(m.p[1].vy > 0);
  assert.equal(m.p[1].hp, 866);
  run(m, 40);
  run(m, 1, "se");
  assert.equal(m.p[0].action, null);
});
test("Overclock and Freestyle chain exactly three hits", () => {
  for (const side of [0, 1]) {
    const m = pair();
    run(m, 60, side ? "" : "de", side ? "ae" : "");
    assert.equal(m.stats[side].best, 3);
    assert.equal(m.stats[side].specials, 1);
  }
});
test("Onda sonora travels, can miss or be blocked, and only hits once", () => {
  for (const [input, hp] of [
    ["", 910],
    ["d", 1000],
    ["w", 1000],
  ]) {
    const m = pair(165);
    run(m, 14, "", "e");
    assert.equal(m.p[0].hp, 1000);
    run(m, 60, input === "d" ? "a" : input);
    assert.equal(m.p[0].hp, hp);
  }
});
test("Bass drop pushes away at short range", () => {
  const m = pair();
  run(m, 18, "", "se");
  assert.ok(m.p[0].x <= 238);
  assert.equal(m.p[0].hp, 900);
});
test("Rama gains temporary rage and Lizorzo earns a single boosted counter", () => {
  const m = pair();
  m.p[0].charge = 290;
  run(m, 10, "", "f");
  assert.ok(m.p[0].buff > 0);
  run(m, 260);
  assert.equal(m.p[0].buff, 0);
  const n = pair();
  for (let i = 0; i < 2; i++) {
    n.p[1].x = 343;
    run(n, 8, "f", "d");
    run(n, 18);
  }
  assert.ok(n.p[1].buff > 0);
  run(n, 10, "", "f");
  assert.equal(n.p[0].hp, 946);
  assert.equal(n.p[1].buff, 0);
});
test("round keeps statistics but clears projectiles, passives and cooldowns", () => {
  const m = pair();
  run(m, 16, "se");
  m.left = 1;
  run(m, 120);
  assert.equal(m.stats[0].damage, 134);
  assert.equal(m.p[0].cool, 0);
  assert.deepEqual(m.waves, [null, null]);
});
test("ultimate requires 100, commits on startup, and can miss, be blocked or interrupted", () => {
  const poor = pair();
  poor.p[0].power = 99;
  run(poor, 30, "u");
  assert.equal(poor.p[0].power, 99);
  assert.equal(poor.p[1].hp, 1000);
  for (const [gap, answer] of [
    [200, ""],
    [40, "sd"],
    [43, "f"],
    [40, "w"],
  ]) {
    const m = pair(gap);
    m.p[0].power = 100;
    run(m, 32, "u", answer);
    assert.equal(m.p[0].power < 100, true);
    assert.equal(m.p[1].hp, 1000);
    assert.equal(m.cinema, null);
  }
});
test("each finisher freezes the clock and applies damage once", () => {
  for (const i of [0, 1]) {
    const m = pair();
    m.p[i].power = 100;
    run(m, 23, i ? "" : "u", i ? "u" : "");
    assert.equal(m.cinema.id, i);
    assert.equal(m.p[i].power, 0);
    const left = m.left;
    run(m, 90);
    assert.equal(m.left, left);
    run(m, 100);
    assert.equal(m.cinema, null);
    assert.ok(m.left < left);
    assert.equal(m.stats[i].damage, 260);
    assert.equal(m.p[1 - i].hp, 740);
  }
});
test("lethal finish resolves only after the scene and a double finish is neutral", () => {
  const m = pair();
  m.wins[0] = 1;
  m.p[1].hp = 100;
  m.p[0].power = 100;
  run(m, 24, "u");
  assert.equal(m.champion, -1);
  run(m, 130);
  assert.equal(m.champion, 0);
  assert.equal(m.stats[0].damage, 100);
  const n = pair();
  n.p.forEach((p) => (p.power = 100));
  run(n, 24, "u", "u");
  assert.equal(n.cinema, null);
  assert.deepEqual(
    n.p.map((p) => p.hp),
    [740, 740],
  );
});
test("full-meter practice is opt-in for both fighters and resets with the round", () => {
  const m = duel([0, 0], true);
  assert.deepEqual(
    m.p.map((p) => p.power),
    [100, 100],
  );
  m.left = 1;
  run(m, 109, "u");
  assert.equal(m.p[0].power, 100);
  assert.equal(duel().p[0].power, 0);
});
test("normal play builds capped meter on damage received as well as on hit", () => {
  const m = pair();
  run(m, 16, "h");
  assert.deepEqual(
    m.p.map((p) => p.power),
    [12, 12],
  );
});
function rosterPair(ids, gap = 43, full = false) {
  const m = duel([0, 0], full, ids);
  m.p[0].x = 300;
  m.p[1].x = 300 + gap;
  return m;
}
test("all 16 lineups survive round resets and both finishers resolve by slot", () => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      for (const side of [0, 1]) {
        const m = rosterPair([i, j], 43, true);
        run(m, 23, side ? "" : "u", side ? "u" : "");
        assert.equal(m.cinema.id, side);
        assert.equal(m.stats[side].damage, 260);
        run(m, 160);
        m.left = 1;
        run(m, 109);
        assert.deepEqual(
          m.p.map((p) => p.kind),
          [i, j],
        );
      }
});
test("each special follows its character on either side", () => {
  const kits = [
    ["evade", "rush", "upper"],
    ["sound", "rhythm", "bass"],
    ["gank", "tilt", "push"],
    ["shift", "flash", "tap"],
  ];
  kits.forEach((kit, id) =>
    kit.forEach((name, k) =>
      [0, 1].forEach((side) => {
        const m = rosterPair([id, id]);
        const move = ["e", side ? "ae" : "de", "se"][k];
        run(m, 1, side ? "" : move, side ? move : "");
        assert.equal(m.p[side].action, name);
      }),
    ),
  );
});
test("both Lizorzos can fire at once", () => {
  const m = rosterPair([1, 1], 170);
  run(m, 52, "e", "e");
  assert.deepEqual(
    m.p.map((p) => p.hp),
    [910, 910],
  );
});
test("Gank closes distance, Tilt builds a bounded streak, Push reaches beyond melee", () => {
  const m = rosterPair([2, 3], 125);
  run(m, 22, "e");
  assert.ok(m.p[1].hp < 1000);
  const n = rosterPair([2, 3]);
  run(n, 50, "de");
  assert.equal(n.p[0].charge, 3);
  assert.equal(n.stats[0].best, 3);
  run(n, 140);
  assert.equal(n.p[0].charge, 0);
  const p = rosterPair([2, 3], 162);
  run(p, 40, "se");
  assert.equal(p.p[1].hp, 900);
  const r = rosterPair([2, 3]);
  run(r, 19, "f");
  run(r, 14, "", "g");
  assert.equal(r.p[0].charge, 0);
});
test("Llanos has a deliberate strike, Flash repositions only on hit and One Tap needs a trigger", () => {
  const m = rosterPair([2, 3]);
  run(m, 17, "", "e");
  assert.equal(m.p[0].hp, 1000);
  run(m, 4);
  assert.equal(m.p[0].hp, 850);
  const n = rosterPair([2, 3]);
  run(n, 20, "", "ae");
  assert.ok(n.p[1].x > 365);
  const miss = rosterPair([2, 3], 150);
  run(miss, 20, "", "ae");
  assert.equal(miss.p[1].x, 450);
  const p = rosterPair([2, 3]);
  run(p, 26, "f", "se");
  assert.deepEqual(
    p.p.map((p) => p.hp),
    [865, 1000],
  );
  assert.equal(run(rosterPair([2, 3]), 25, "", "se")[0].hp, 1000);
});
test("Llanos rewards precise guard only", () => {
  const m = rosterPair([3, 0]);
  run(m, 4, "", "f");
  run(m, 3, "a", "f");
  assert.ok(m.p[0].buff > 0);
  run(m, 13);
  run(m, 10, "f");
  assert.equal(m.p[1].hp, 946);
  assert.equal(m.p[0].buff, 0);
  const n = rosterPair([3, 0]);
  run(n, 9, "sa", "");
  run(n, 10, "sa", "f");
  assert.equal(n.p[0].buff, 0);
});

const chaos = (rules) => duel([0, 0], false, [0, 1], rules);
test("short rounds expire at 30 seconds and reset independently of Versus", () => {
  const m = chaos({ short: true, fast: true });
  m.p[1].hp = 990;
  run(m, 1799);
  assert.equal(m.left, 1);
  run(m, 1);
  assert.equal(m.result, "TIEMPO · J1");
  run(m, m.wait);
  assert.equal(m.left, 1800);
  assert.equal(duel().left, 5400);
});
test("big jumps clear a normal jump with or without low gravity", () => {
  for (const moon of [false, true]) {
    const high = run(chaos({ moon, jump: true }), 24, "w")[0];
    assert.ok(high.y > run(chaos({ moon }), 24, "w")[0].y);
    assert.ok(high.y < 180);
  }
});
test("mini fighters have shorter reach but still connect up close", () => {
  for (const gap of [35, 55]) {
    const m = chaos({ mini: true });
    m.p[1].x = m.p[0].x + gap;
    assert.equal(run(m, 12, "f")[1].hp, gap === 35 ? 955 : 1000);
  }
  assert.equal(run(pair(55), 12, "f")[1].hp, 955);
});
test("drops replay deterministically, expire and reset between rounds", () => {
  const m = chaos({ items: true }),
    copy = chaos({ items: true });
  run(m, 119);
  assert.equal(m.drops.item, null);
  run(m, 1);
  run(copy, 120);
  assert.ok(m.drops.item);
  assert.deepEqual(m.drops, copy.drops);
  run(m, 300);
  assert.equal(m.drops.item, null);
  run(m, 180);
  assert.ok(m.drops.item);
  m.wait = 1;
  run(m, 1);
  assert.equal(m.drops.item, null);
  assert.equal(duel().drops, undefined);
});
test("only one grounded fighter gets a temporary pickup, with bounded regeneration", () => {
  for (const kind of ["burger", "fries", "mic"]) {
    const m = chaos({ items: true });
    run(m, 120);
    const [a, b] = m.p;
    m.drops.item.kind = kind;
    m.drops.item.x = a.x;
    a.hp = 970;
    a.power = 90;
    run(m, 1);
    assert.equal(m.drops.item, null);
    assert.equal(m.drops.effect.side, 0);
    const x = a.x;
    run(m, 1, "d");
    assert.equal(a.x - x, kind === "fries" ? 4.125 : 2.75);
    run(m, 179);
    assert.equal(m.drops.effect, null);
    assert.equal(a.hp, kind === "burger" ? 1000 : 970);
    assert.equal(a.power, kind === "mic" ? 100 : 90);
    assert.equal(b.power, 0);
    const end = a.x;
    run(m, 1, "d");
    assert.equal(a.x - end, 2.75);
  }
});
test("low gravity increases jump height", () => {
  assert.ok(
    run(chaos({ moon: true }), 18, "w")[0].y > run(duel(), 18, "w")[0].y,
  );
});
test("speed increases travel without changing normal matches", () => {
  assert.ok(
    run(chaos({ fast: true }), 10, "d")[0].x > run(duel(), 10, "d")[0].x,
  );
});
test("unlimited specials retain energy and have no cooldown", () => {
  for (const key of ["e", "u"]) {
    const p = run(chaos({ unlimited: true }), 1, key)[0];
    assert.deepEqual([p.cool, p.power], [0, 100]);
  }
  assert.equal(run(duel(), 1, "e")[0].cool, 120);
});
test("sudden death requires an unguarded hit", () => {
  for (const guard of ["", "d"]) {
    const m = chaos({ sudden: true });
    m.p[1].x = m.p[0].x + 43;
    assert.equal(run(m, 10, "f", guard)[1].hp, guard ? 1000 : 0);
  }
});
test("random rounds rotate rules, manual rounds retain them", () => {
  for (const random of [false, true]) {
    const m = chaos(random ? { random } : { moon: true, fast: true });
    const before = m.active;
    m.wait = 1;
    run(m, 1);
    assert.equal(m.round, 2);
    if (random) {
      assert.notDeepEqual(m.active, before);
      assert.equal(Object.keys(m.active).length, 1);
    } else assert.deepEqual(m.active, { moon: true, fast: true });
  }
});
