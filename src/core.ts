// Input letters refer to the left player's layout after device mapping.
function move(
  start: number,
  live: number,
  end: number,
  damage: number,
  stun: number,
  guard: number,
  reach: number,
  push: number,
  gain: number,
  height: number,
) {
  return {
    start,
    live,
    total: start + live + end,
    damage,
    stun,
    guard,
    reach,
    push,
    gain,
    height,
  };
}
export const attacks = {
  f: move(5, 3, 9, 45, 13, 7, 28, 4, 5, 77),
  g: move(8, 4, 14, 75, 17, 10, 36, 7, 8, 63),
  h: move(14, 4, 23, 120, 22, 13, 42, 13, 12, 70),
  low: move(7, 3, 14, 55, 14, 8, 32, 5, 6, 17),
  air: move(8, 5, 12, 70, 15, 9, 30, 6, 7, 12),
  t: move(6, 2, 24, 95, 36, 0, 12, 18, 8, 54),
  evade: move(12, 4, 15, 86, 18, 8, 55, 18, 8, 70),
  upper: move(11, 5, 25, 134, 23, 12, 42, 16, 12, 72),
  rush: move(7, 15, 19, 48, 12, 9, 44, 4, 4, 70),
  sound: move(14, 2, 20, 90, 17, 10, 0, 17, 9, 62),
  rhythm: move(9, 19, 16, 45, 14, 10, 50, 5, 4, 75),
  gank: move(10, 5, 21, 90, 15, 9, 38, 10, 8, 67),
  tilt: move(7, 15, 21, 44, 13, 8, 37, 4, 4, 69),
  push: move(15, 3, 23, 100, 17, 11, 0, 38, 9, 55),
  shift: move(18, 5, 28, 150, 24, 12, 42, 30, 13, 65),
  flash: move(9, 4, 17, 68, 15, 8, 46, 12, 7, 72),
  tap: move(12, 4, 23, 135, 21, 10, 50, 24, 10, 73),
  bass: move(10, 5, 25, 100, 18, 13, 76, 65, 10, 55),
  u: move(22, 4, 32, 260, 30, 16, 53, 42, 0, 68),
};
export const specials = {
  evade: "ERROR 404",
  upper: "PR DEL DÍA",
  rush: "OVERCLOCK",
  sound: "ONDA SONORA",
  rhythm: "FREESTYLE",
  bass: "BASS DROP",
  gank: "GANK",
  tilt: "TILT",
  push: "PUSH A PRODUCCIÓN",
  shift: "TURNO TARDE",
  flash: "FLASH",
  tap: "ONE TAP",
};
export const kits = [
  ["evade", "rush", "upper"],
  ["sound", "rhythm", "bass"],
  ["gank", "tilt", "push"],
  ["shift", "flash", "tap"],
] as const;
function specialKey(p: Fighter, s: string) {
  const forward =
    s.includes(p.face === 1 ? "d" : "a") &&
    !s.includes(p.face === 1 ? "a" : "d");
  return kits[p.kind][s.includes("s") ? 2 : forward ? 1 : 0];
}
type Key = keyof typeof attacks;
export const styles = [
  { name: "EQUILIBRIO", heavy: attacks.h },
  { name: "POTENCIA", heavy: { ...attacks.h, damage: 145, total: 49 } },
  { name: "VELOCIDAD", heavy: { ...attacks.h, damage: 95, total: 33 } },
];
function fighter(i: number, style: number, kind: number) {
  return {
    style: styles[style] ? style : 0,
    id: i,
    kind,
    guardAge: 0,
    mirror: false,
    cool: 0,
    buff: 0,
    charge: 0,
    rest: 0,
    evaded: false,
    scored: false,
    x: i ? 454 : 186,
    y: 0,
    vy: 0,
    face: i ? -1 : 1,
    hp: fighterMaxHP,
    power: 0,
    prev: "",
    action: null as Key | null,
    age: 0,
    used: false,
    landed: false,
    queue: null as Key | null,
    ttl: 0,
    lock: 0,
    dash: 0,
    dir: 0,
    pose: "idle",
    low: false,
    holding: false,
    chain: 0,
    note: "",
    flash: 0,
  };
}
export type Fighter = ReturnType<typeof fighter>;
function strike(p: Fighter, key: Key) {
  return key === "h" ? styles[p.style].heavy : attacks[key];
}
const modifiers = [
  "moon",
  "fast",
  "unlimited",
  "sudden",
  "short",
  "jump",
  "mini",
  "items",
] as const;
export type ChaosRules = Partial<
  Record<(typeof modifiers)[number] | "random", boolean>
>;
function roundRules(
  rules?: ChaosRules,
  previous?: ChaosRules,
): ChaosRules | undefined {
  if (!rules?.random) return rules && { ...rules };
  const pool = modifiers.filter((key) => !previous?.[key]);
  return { [pool[Math.floor(Math.random() * pool.length)]]: true };
}
type PickupKind = "burger" | "fries" | "mic";
type Drops = {
  seed: number;
  item: null | { kind: PickupKind; x: number };
  effect: null | { kind: PickupKind; side: number; left: number };
};
function tickDrops(m: Match) {
  const d = m.drops;
  if (!d) return;
  const phase = m.frame % 480;
  if (phase === 120) {
    // The seed travels with the match, independent of rendering and wall time.
    d.seed = (Math.imul(d.seed, 1664525) + 1013904223) >>> 0;
    const kinds: PickupKind[] = ["burger", "fries", "mic"];
    d.item = { kind: kinds[d.seed % 3], x: 260 + ((d.seed >>> 12) % 121) };
  }
  if (phase === 420) d.item = null;
  const effect = d.effect;
  if (effect) {
    const p = m.p[effect.side];
    if (effect.left % 30 === 0) {
      if (effect.kind === "burger") p.hp = Math.min(1000, p.hp + 15);
      if (effect.kind === "mic") p.power = Math.min(100, p.power + 6);
    }
    if (!--effect.left) d.effect = null;
  }
}
function collectDrop(m: Match) {
  const d = m.drops;
  if (!d?.item) return;
  const { kind, x } = d.item;
  const p = m.p.find((f) => !f.y && !f.lock && Math.abs(f.x - x) < 15);
  if (!p) return;
  d.item = null;
  d.effect = { kind, side: p.id, left: 180 };
}
const fighterMaxHP = 1000;

type TournamentTelemetry = {
  venue: number;
  rounds: { venue: number; winner: number; ko: boolean; perfect: boolean }[];
  ultimate: number[];
};

export function duel(
  picks: number[] = [0, 0],
  full = false,
  lineup = [0, 1],
  rules?: ChaosRules,
  previous?: ChaosRules,
  seed = 1,
) {
  const active = roundRules(rules, previous);
  const p = [fighter(0, picks[0], lineup[0]), fighter(1, picks[1], lineup[1])];
  p[1].mirror = lineup[0] === lineup[1];
  if (full || active?.unlimited) for (const f of p) f.power = 100;
  return {
    p,
    full,
    ...(rules
      ? {
          chaos: { ...rules },
          active,
          scale: active?.mini ? 0.72 : 1,
          drops: active?.items
            ? ({ seed, item: null, effect: null } as Drops)
            : undefined,
        }
      : {}),
    cinema: null as null | { id: number; t: number },
    stats: [0, 1].map(() => ({ damage: 0, best: 0, specials: 0 })),
    cupTelemetry: undefined as TournamentTelemetry | undefined,
    elapsed: 0,
    waves: [null, null] as (null | {
      x: number;
      dir: number;
      kind: "sound" | "push";
      origin: number;
    })[],
    left: active?.short ? 30 * 60 : 90 * 60,
    winsNeeded: 2,
    wins: [0, 0],
    champion: -1,
    result: "",
    wait: 0,
    stop: 0,
    round: 1,
    frame: 0,
  };
}
export type Match = ReturnType<typeof duel>;
function advance(
  p: Fighter,
  s: string,
  buffer: number,
  human = false,
  rules?: ChaosRules,
  boost = false,
) {
  const speed = (rules?.fast ? 1.6 : 1) * (boost ? 1.5 : 1);
  if (p.cool) p.cool--;
  if (p.buff) p.buff--;
  if (p.rest && !--p.rest) p.charge = 0;
  const tap = (k: string) => s.includes(k) && !p.prev.includes(k);
  const dx = Number(s.includes("d")) - Number(s.includes("a"));
  const down = s.includes("s");
  const key =
    tap("u") && p.power === 100
      ? "u"
      : tap("e") && !p.cool
        ? specialKey(p, s)
        : tap("t")
          ? "t"
          : tap("h")
            ? "h"
            : tap("g")
              ? p.y || tap("w")
                ? "air"
                : "g"
              : tap("f")
                ? down
                  ? "low"
                  : "f"
                : null;
  if (key) {
    p.queue = key;
    p.ttl = buffer + (human ? 6 : 0);
  } else if (--p.ttl <= 0) p.queue = null;
  const jump = tap("w"),
    dash = tap("r");
  p.prev = s;
  if (p.flash > 0) p.flash--;
  if (p.y || p.vy) {
    p.y = Math.max(0, p.y + p.vy);
    p.vy -= rules?.moon ? 0.37 : 0.5;
    if (!p.y) {
      p.vy = 0;
      if (p.action === "air") p.action = null;
    }
  }
  if (p.lock > 0) {
    p.lock--;
    if (p.pose === "down" && p.lock < 9) p.pose = "rise";
    return;
  }
  p.chain = 0;
  let linkedStartup = 0;
  if (p.action) {
    const a = strike(p, p.action);
    p.age++;
    if (p.action === "gank" && p.age <= 10) p.x += p.face * 8;
    if (
      (p.action === "evade" || p.action === "tap") &&
      p.age === 12 &&
      !p.evaded
    )
      p.used = true;
    if (
      ((p.action === "rush" || p.action === "tilt") &&
        [14, 21].includes(p.age)) ||
      (p.action === "rhythm" && [18, 27].includes(p.age))
    )
      p.used = false;
    const recovery = p.age - a.start - a.live;
    const normalChain =
      (p.action === "f" && p.queue === "g") ||
      (p.action === "g" && p.queue === "h");
    const specialChain =
      human &&
      ["f", "g", "h"].includes(p.action) &&
      !!p.queue &&
      p.queue in specials;
    const cancel =
      p.landed &&
      recovery >= 0 &&
      recovery < (human ? 9 : 3) &&
      (normalChain || specialChain);
    if (human && cancel && normalChain) linkedStartup = p.queue === "h" ? 6 : 3;
    if (p.age >= a.total || cancel) p.action = null;
    else {
      p.pose = recovery >= 0 ? "recover" : p.age < a.start ? "wind" : "active";
      return;
    }
  }
  const guarding = p.holding;
  p.holding = false;
  p.low = false;
  if (!p.dash && !p.y && dash) {
    p.dash = 9;
    p.dir = dx || p.face;
  }
  if (p.dash) {
    p.dash--;
    p.pose = "dash";
    p.x += 7 * speed * p.dir;
    return;
  }
  if (jump && !p.y) {
    p.vy = rules?.jump ? (rules.moon ? 11.1 : 12.5) : 10;
    p.y = 1;
  }
  if (p.queue && (p.queue === "air") === !!p.y) {
    p.action = p.queue;
    if (p.action === "u" && !rules?.unlimited) p.power = 0;
    if (p.action in specials) {
      p.cool = rules?.unlimited ? 0 : 120;
      p.evaded = false;
      p.scored = false;
    }
    p.queue = null;
    p.age = linkedStartup;
    p.used = p.landed = false;
    p.low = p.action === "low";
    p.pose = "wind";
    return;
  }
  p.low = !p.y && down;
  p.holding = !p.y && dx === -p.face;
  p.guardAge = p.holding ? (guarding ? p.guardAge + 1 : 1) : 0;
  if (!p.low)
    p.x +=
      dx *
      speed *
      (p.holding ? 1.15 : p.kind === 3 ? 2.3 : p.kind === 2 ? 2.95 : 2.75);
  p.pose = p.y ? "jump" : p.low ? "crouch" : dx ? "walk" : "idle";
}
function separate([a, b]: Fighter[], scale = 1) {
  const gap = 40 * scale;
  const [l, r] = a.x <= b.x ? [a, b] : [b, a];
  l.x = Math.max(26, Math.min(614, l.x));
  r.x = Math.max(26, Math.min(614, r.x));
  if (r.x - l.x < gap && Math.abs(l.y - r.y) < 88 * scale) {
    l.x = Math.max(26, Math.min(614 - gap, (l.x + r.x - gap) / 2));
    r.x = l.x + gap;
  }
  if (!l.action) l.face = 1;
  if (!r.action) r.face = -1;
}
function contact(
  p: Fighter,
  q: Fighter,
  wave: Match["waves"][number] = null,
  scale = 1,
) {
  const k = wave?.kind ?? p.action;
  if (
    !k ||
    (!wave &&
      (p.pose !== "active" ||
        p.used ||
        k === "sound" ||
        k === "push" ||
        ((k === "evade" || k === "tap") && !p.evaded))) ||
    ["down", "rise"].includes(q.pose)
  )
    return;
  if (
    !wave &&
    (((k === "rush" || k === "tilt") && (p.age - 7) % 7 > 1) ||
      (k === "rhythm" && (p.age - 9) % 9 > 1))
  )
    return;
  const a = strike(p, k),
    dx = wave ? Math.abs(q.x - wave.x) : (q.x - p.x) * p.face,
    h = (wave ? 0 : p.y) + a.height * scale - q.y;
  if (
    dx < 0 ||
    dx >= (wave ? 9 + 20 * scale : (40 + a.reach) * scale) ||
    h <= -12 ||
    h >= (q.low ? 82 : 128) * scale ||
    (k === "t" && q.y)
  )
    return;
  const blocked =
    k !== "t" &&
    q.holding &&
    (k === "low" ? q.low : k === "air" ? !q.low : true);
  const counter = q.pose === "wind";
  return {
    p,
    q,
    k,
    a,
    blocked,
    counter,
    punish: q.pose === "recover",
    wave,
    direction: wave?.dir ?? p.face,
    dodge:
      (q.action === "evade" || (q.action === "tap" && k !== "t")) && q.age < 12,
  };
}
function resolve(m: Match, h: NonNullable<ReturnType<typeof contact>>) {
  const { p, q, k, a, blocked, counter } = h;
  if (h.wave) m.waves[p.id] = null;
  else {
    p.used = true;
    p.landed = !blocked && !h.dodge;
  }
  if (h.dodge) {
    q.evaded = true;
    q.note = "ESQUIVE";
    q.flash = 10;
    return;
  }
  q.action = null;
  q.dash = 0;
  q.flash = 12;
  q.x += h.direction * a.push;
  if (blocked) {
    if (q.kind === 1 && !q.buff) {
      q.rest = 150;
      if (++q.charge >= 2) {
        q.buff = 120;
        q.charge = 0;
      }
    }
    if (q.kind === 3 && q.guardAge > 0 && q.guardAge <= 4) {
      q.buff = 90;
      q.guardAge = 5;
    }
    q.lock = a.guard;
    q.pose = "block";
    q.power = Math.min(100, q.power + 3);
    q.note = "BLOQUEO";
  } else {
    q.holding = false;
    q.chain++;
    const before = q.hp;
    const percent =
      p.kind === 2
        ? 100 + 4 * p.charge
        : p.buff
          ? p.kind === 0
            ? 115
            : 120
          : 100;
    if (p.kind === 2) {
      p.charge = Math.min(3, p.charge + 1);
      p.rest = 120;
    }
    if (p.kind === 1 || p.kind === 3) p.buff = 0;
    if (k === "flash") p.x -= h.direction * 48;
    q.hp = m.active?.sudden
      ? 0
      : Math.max(
          0,
          q.hp -
            Math.floor(
              (a.damage * percent * Math.max(40, 115 - 15 * q.chain)) / 10000,
            ),
        );
    const stats = m.stats[p.id];
    if (k === "u") {
      m.cinema = m.cinema ? null : { id: p.id, t: 0 };
      const ultimate = m.cupTelemetry?.ultimate;
      if (ultimate) ultimate[p.id] = Math.max(ultimate[p.id], before - q.hp);
    }
    stats.damage += before - q.hp;
    if (k !== "u")
      q.power = Math.min(100, q.power + Math.floor((before - q.hp) / 10));
    stats.best = Math.max(stats.best, q.chain);
    if (k in specials && !p.scored) {
      stats.specials++;
      p.scored = true;
    }
    if (k === "upper") q.vy = 7;
    if (!q.kind && !q.rest) {
      q.charge += before - q.hp;
      if (q.charge >= 300) {
        q.buff = 240;
        q.rest = 540;
        q.charge = 0;
      }
    } else if (q.kind) {
      q.charge = 0;
      if (q.kind === 3) q.buff = 0;
    }
    p.power = Math.min(100, p.power + a.gain);
    const down = k === "u" || k === "t" || q.chain >= 5 || !q.hp;
    q.pose = down ? "down" : "hurt";
    q.lock = down ? 36 : a.stun;
    q.note = counter
      ? "CONTRA"
      : h.punish
        ? "CASTIGO"
        : q.chain > 1
          ? q.chain + " GOLPES"
          : k === "t"
            ? "AGARRE"
            : "";
  }
  m.stop = Math.max(m.stop, blocked ? 2 : k === "h" ? 6 : 3);
}
export function step(
  m: Match,
  inputs: string[],
  buffer = 5,
  human = [false, false],
) {
  if (m.champion >= 0) return;
  if (m.cinema) {
    m.p.forEach((p, i) => (p.prev = inputs[i]));
    if (++m.cinema.t >= 120) {
      m.cinema = null;
      checkRound(m);
    }
    return;
  }
  if (m.wait) {
    if (!--m.wait)
      Object.assign(
        m,
        duel(
          m.p.map((p) => p.style),
          m.full,
          m.p.map((p) => p.kind),
          m.chaos,
          m.active,
          m.drops?.seed ?? m.round + 1,
        ),
        {
          winsNeeded: m.winsNeeded,
          wins: m.wins,
          stats: m.stats,
          cupTelemetry: m.cupTelemetry,
          elapsed: m.elapsed,
          round: m.round + 1,
        },
      );
    return;
  }
  if (m.stop) {
    m.stop--;
    for (let i = 0; i < 2; i++) {
      const p = m.p[i];
      const k = Array.from(inputs[i]).find(
        (c) =>
          ("fght".includes(c) ||
            (c === "u" && p.power === 100) ||
            (c === "e" && !p.cool)) &&
          !p.prev.includes(c),
      );
      if (k) {
        p.queue =
          k === "e"
            ? specialKey(p, inputs[i])
            : k === "f" && inputs[i].includes("s")
              ? "low"
              : k === "g" && p.y
                ? "air"
                : (k as Key);
        p.ttl = buffer + (human[i] ? 6 : 0) + 1;
      }
      p.prev = inputs[i];
    }
    return;
  }
  m.frame++;
  m.elapsed++;
  const [a, b] = m.p;
  const boost = m.drops?.effect?.kind === "fries" ? m.drops.effect.side : -1;
  advance(a, inputs[0], buffer, human[0], m.active, boost === 0);
  advance(b, inputs[1], buffer, human[1], m.active, boost === 1);
  separate(m.p, m.scale);
  tickDrops(m);
  collectDrop(m);
  const shots = m.p.map((p, i) => {
    const k = p.action;
    if ((k === "sound" || k === "push") && p.age === attacks[k].start)
      m.waves[i] = { x: p.x + p.face * 27, dir: p.face, kind: k, origin: p.x };
    const wave = m.waves[i];
    if (!wave) return;
    wave.x += wave.dir * (wave.kind === "push" ? 9 : 7);
    if (
      wave.x < -20 ||
      wave.x > 660 ||
      (wave.kind === "push" && Math.abs(wave.x - wave.origin) > 204)
    ) {
      m.waves[i] = null;
      return;
    }
    return contact(p, m.p[1 - i], wave, m.scale);
  });
  const one = contact(a, b, null, m.scale),
    two = contact(b, a, null, m.scale);
  if (one?.k === "t" && two?.k === "t") {
    a.used = b.used = true;
    a.x -= a.face * 12;
    b.x -= b.face * 12;
  } else {
    if (one && !(two && one.k === "t")) resolve(m, one);
    if (two && !(one && two.k === "t")) resolve(m, two);
  }
  for (const shot of shots) if (shot) resolve(m, shot);
  separate(m.p, m.scale);
  m.left--;
  if (!m.cinema) checkRound(m);
}
function checkRound(m: Match) {
  const [a, b] = m.p;
  if (!m.left || !a.hp || !b.hp) {
    const winner = a.hp > b.hp ? 0 : 1;
    if (m.cupTelemetry)
      m.cupTelemetry.rounds.push({
        venue: m.cupTelemetry.venue,
        winner: a.hp === b.hp ? -1 : winner,
        ko: a.hp !== b.hp && (!a.hp || !b.hp),
        perfect: a.hp !== b.hp && m.p[winner].hp === fighterMaxHP,
      });
    m.result =
      a.hp === b.hp
        ? "EMPATE"
        : (!a.hp || !b.hp ? "K.O." : "TIEMPO") + " · J" + (winner + 1);
    if (a.hp !== b.hp && ++m.wins[winner] === m.winsNeeded) m.champion = winner;
    m.wait = 108;
  }
}
