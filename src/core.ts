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
};
type Key = keyof typeof attacks;
export const styles = [
  { name: "EQUILIBRIO", heavy: attacks.h },
  { name: "POTENCIA", heavy: { ...attacks.h, damage: 145, total: 49 } },
  { name: "VELOCIDAD", heavy: { ...attacks.h, damage: 95, total: 33 } },
];
function fighter(i: number, style: number) {
  return {
    style: styles[style] ? style : 0,
    x: i ? 454 : 186,
    y: 0,
    vy: 0,
    face: i ? -1 : 1,
    hp: 1000,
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
export function duel(picks: number[] = [0, 0]) {
  return {
    p: [fighter(0, picks[0]), fighter(1, picks[1])],
    left: 5400,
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
function advance(p: Fighter, s: string, buffer: number) {
  const tap = (k: string) => s.includes(k) && !p.prev.includes(k);
  const dx = Number(s.includes("d")) - Number(s.includes("a"));
  const down = s.includes("s");
  const key = tap("t")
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
    p.ttl = buffer;
  } else if (--p.ttl <= 0) p.queue = null;
  const jump = tap("w"),
    dash = tap("r");
  p.prev = s;
  if (p.flash > 0) p.flash--;
  if (p.y || p.vy) {
    p.y = Math.max(0, p.y + p.vy);
    p.vy -= 0.5;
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
  if (p.action) {
    const a = strike(p, p.action);
    p.age++;
    const recovery = p.age - a.start - a.live;
    const cancel =
      p.landed &&
      recovery >= 0 &&
      recovery < 3 &&
      ((p.action === "f" && p.queue === "g") ||
        (p.action === "g" && p.queue === "h"));
    if (p.age >= a.total || cancel) p.action = null;
    else {
      p.pose = recovery >= 0 ? "recover" : p.age < a.start ? "wind" : "active";
      return;
    }
  }
  p.holding = false;
  p.low = false;
  if (!p.dash && !p.y && dash) {
    p.dash = 9;
    p.dir = dx || p.face;
  }
  if (p.dash) {
    p.dash--;
    p.pose = "dash";
    p.x += 7 * p.dir;
    return;
  }
  if (jump && !p.y) {
    p.vy = 10;
    p.y = 1;
  }
  if (p.queue && (p.queue === "air") === !!p.y) {
    p.action = p.queue;
    p.queue = null;
    p.age = 0;
    p.used = p.landed = false;
    p.low = p.action === "low";
    p.pose = "wind";
    return;
  }
  p.low = !p.y && down;
  p.holding = !p.y && dx === -p.face;
  if (!p.low) p.x += dx * (p.holding ? 1.15 : 2.75);
  p.pose = p.y ? "jump" : p.low ? "crouch" : dx ? "walk" : "idle";
}
function separate([a, b]: Fighter[]) {
  const [l, r] = a.x <= b.x ? [a, b] : [b, a];
  l.x = Math.max(26, Math.min(614, l.x));
  r.x = Math.max(26, Math.min(614, r.x));
  if (r.x - l.x < 40 && Math.abs(l.y - r.y) < 88) {
    l.x = Math.max(26, Math.min(574, (l.x + r.x) / 2 - 20));
    r.x = l.x + 40;
  }
  if (!l.action) l.face = 1;
  if (!r.action) r.face = -1;
}
function contact(p: Fighter, q: Fighter) {
  const k = p.action;
  if (!k || p.pose !== "active" || p.used || ["down", "rise"].includes(q.pose))
    return;
  const a = strike(p, k),
    dx = (q.x - p.x) * p.face,
    h = p.y + a.height - q.y;
  if (
    dx < 0 ||
    dx >= 40 + a.reach ||
    h <= -12 ||
    h >= (q.low ? 82 : 128) ||
    (k === "t" && q.y)
  )
    return;
  const blocked =
    k !== "t" &&
    q.holding &&
    (k === "low" ? q.low : k === "air" ? !q.low : true);
  const counter = q.pose === "wind";
  return { p, q, k, a, blocked, counter };
}
function resolve(m: Match, h: NonNullable<ReturnType<typeof contact>>) {
  const { p, q, k, a, blocked, counter } = h;
  p.used = true;
  p.landed = !blocked;
  q.action = null;
  q.dash = 0;
  q.flash = 12;
  q.x += p.face * a.push;
  if (blocked) {
    q.lock = a.guard;
    q.pose = "block";
    q.power = Math.min(100, q.power + 3);
    q.note = "BLOQUEO";
  } else {
    q.holding = false;
    q.chain++;
    q.hp = Math.max(
      0,
      q.hp - Math.floor((a.damage * Math.max(40, 115 - 15 * q.chain)) / 100),
    );
    p.power = Math.min(100, p.power + a.gain);
    const down = k === "t" || q.chain >= 5 || !q.hp;
    q.pose = down ? "down" : "hurt";
    q.lock = down ? 36 : a.stun;
    q.note = counter
      ? "CONTRA"
      : q.chain > 1
        ? q.chain + " GOLPES"
        : k === "t"
          ? "AGARRE"
          : "";
  }
  m.stop = Math.max(m.stop, blocked ? 2 : k === "h" ? 6 : 3);
}
export function step(m: Match, inputs: string[], buffer = 5) {
  if (m.champion >= 0) return;
  if (m.wait) {
    if (!--m.wait)
      Object.assign(m, duel(m.p.map((p) => p.style)), {
        wins: m.wins,
        round: m.round + 1,
      });
    return;
  }
  if (m.stop) {
    m.stop--;
    for (let i = 0; i < 2; i++) {
      const p = m.p[i];
      const k = Array.from(inputs[i]).find(
        (c) => "fght".includes(c) && !p.prev.includes(c),
      );
      if (k) {
        p.queue =
          k === "f" && inputs[i].includes("s")
            ? "low"
            : k === "g" && p.y
              ? "air"
              : (k as Key);
        p.ttl = buffer + 1;
      }
      p.prev = inputs[i];
    }
    return;
  }
  m.frame++;
  const [a, b] = m.p;
  advance(a, inputs[0], buffer);
  advance(b, inputs[1], buffer);
  separate(m.p);
  const one = contact(a, b),
    two = contact(b, a);
  if (one?.k === "t" && two?.k === "t") {
    a.used = b.used = true;
    a.x -= a.face * 12;
    b.x -= b.face * 12;
  } else {
    if (one && !(two && one.k === "t")) resolve(m, one);
    if (two && !(one && two.k === "t")) resolve(m, two);
  }
  separate(m.p);
  m.left--;
  if (!m.left || !a.hp || !b.hp) {
    const winner = a.hp > b.hp ? 0 : 1;
    m.result =
      a.hp === b.hp
        ? "EMPATE"
        : (!a.hp || !b.hp ? "K.O." : "TIEMPO") + " · J" + (winner + 1);
    if (a.hp !== b.hp && ++m.wins[winner] === 2) m.champion = winner;
    m.wait = 108;
  }
}
