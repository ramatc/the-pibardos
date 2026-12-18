import {
  screen,
  c,
  rect,
  text,
  ink,
  gold,
  paper,
  backdrop,
  logo,
} from "./stage.ts";
import { draw, tones } from "./fighter.ts";
import { duel, step, styles, kits, specials } from "./core.ts";
import { arena, venues, venueStrip } from "./venues.ts";
let venue = 0;
import { versus, summary, effects, portrait } from "./larrap.ts";
import { sound, beat, unlock, muted, toggleAudio } from "./audio.ts";
import { finisher, stinger, titles } from "./finish.ts";
let practice = false;
let presentation = 0,
  matchIndex = -1;
const picks = [0, 0];
import { crew, panels } from "./roster.ts";
const chosen = [0, 1];
const scene = backdrop();
let game = duel(),
  ready = true,
  paused = false,
  intro = 0,
  last = 0,
  acc = 0,
  clock = 0;
const keys = new Set<string>(),
  taps = new Set<string>();
const layouts = [
  [
    "KeyA",
    "KeyD",
    "KeyW",
    "KeyS",
    "KeyF",
    "KeyG",
    "KeyH",
    "KeyR",
    "KeyT",
    "KeyE",
    "KeyY",
  ],
  [
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "KeyU",
    "KeyI",
    "KeyO",
    "KeyJ",
    "KeyK",
    "KeyP",
    "KeyL",
  ],
];
function clear() {
  keys.clear();
  taps.clear();
  acc = 0;
}
function pause() {
  if (!ready && game.champion < 0) {
    paused = true;
    clear();
  }
}
function enter() {
  unlock();
  if (presentation && !paused) {
    presentation = 0;
    clear();
    return;
  }
  if (ready || game.champion >= 0) {
    presentation = 240;
    matchIndex++;
    sound(220, 660, 0.24);
    game = duel(picks, practice, chosen);
    ready = false;
    intro = 75;
  } else paused = !paused;
  clear();
}
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (
    e.code === "Enter" ||
    e.code === "Escape" ||
    layouts.some((a) => a.includes(e.code))
  )
    e.preventDefault();
  if (e.repeat) return;
  if (e.code === "KeyC" && (paused || game.champion >= 0)) {
    nextPick = 0;
    ready = true;
    paused = false;
    intro = presentation = 0;
    game = duel(picks, practice, chosen);
    clear();
    return;
  }
  if (ready) {
    if (/^Digit[1-5]$/.test(e.code)) {
      venue = Number(e.code.slice(-1)) - 1;
      return;
    }
    const key = ["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].indexOf(e.code);
    if (key >= 0) {
      const slot = key >> 1;
      chosen[slot] = (chosen[slot] + (key % 2 ? 1 : 3)) % 4;
      return;
    }
  }
  if (e.code === "KeyB" && (ready || game.champion >= 0)) {
    practice = !practice;
    return;
  }
  if (e.code === "KeyM") {
    toggleAudio();
    return;
  }
  if (
    (ready || game.champion >= 0) &&
    (e.code === "KeyE" || e.code === "KeyP")
  ) {
    const side = e.code === "KeyE" ? 0 : 1;
    picks[side] = (picks[side] + 1) % styles.length;
    return;
  }
  if (
    e.code === "Enter" &&
    (presentation || ready || paused || game.champion >= 0)
  )
    enter();
  else if (e.code === "Escape" && !ready && game.champion < 0) enter();
  else if (!paused) {
    keys.add(e.code);
    taps.add(e.code);
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
let nextPick = 0;
screen.onclick = (e) => {
  if (ready) {
    const box = screen.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 640) / box.width,
      y = ((e.clientY - box.top) * 360) / box.height;
    if (y >= 33 && y < 81 && x >= 214 && x < 619) {
      venue = Math.floor((x - 214) / 81);
      return;
    }
    const index = Math.floor((x - 12) / 155);
    if (y >= 93 && y <= 287 && index >= 0 && index < 4) {
      chosen[nextPick] = index;
      nextPick = 1 - nextPick;
      return;
    }
  }
  enter();
};
function tick() {
  if (paused) return;
  clock++;
  if (ready || game.champion >= 0) return;
  if (!game.cinema) beat(clock, venue);
  if (presentation) {
    presentation--;
    taps.clear();
    return;
  }
  if (intro) {
    intro--;
    taps.clear();
    return;
  }
  const inputs = layouts.map((row) =>
    row
      .map((key, j) => (keys.has(key) || taps.has(key) ? "adwsfghrteu"[j] : ""))
      .join(""),
  );
  taps.clear();
  const wait = game.wait;
  const previousStop = game.stop;
  step(game, inputs);
  if (game.cinema) {
    stinger(game.p[game.cinema.id].kind, game.cinema.t);
    return;
  }
  if (!wait && !previousStop) {
    if (game.wait) sound(440, 42, 0.7, 0.15, "triangle");
    else if (game.stop) {
      const block = game.p.some((p) => p.pose === "block" && p.flash === 12);
      sound(block ? 620 : 180, block ? 350 : 38, 0.14, 0.14, "triangle");
    }
    for (const p of game.p)
      if (p.cool === 120)
        sound(
          [550, 164, 330, 118][p.kind],
          [95, 820, 640, 53][p.kind],
          0.29,
          0.06,
          "triangle",
        );
  }
  if (wait && !game.wait) {
    intro = 75;
    clear();
  }
}
function hud() {
  rect(0, 0, 640, 56, "#110f20e8");
  game.p.forEach((p, i) => {
    const x = i ? 365 : 18,
      col = tones[p.kind];
    rect(x, 9, 27, 15, col);
    text("J" + (i + 1), x + 13, 21, 12, ink);
    text(crew[p.kind].name, x + 34, 22, 16, paper, "left");
    text(
      styles[ready || game.champion >= 0 ? picks[i] : p.style].name,
      x + 142,
      20,
      10,
      col,
    );
    for (let j = 0; j < 2; j++)
      rect(x + 180 + j * 12, 12, 8, 8, game.wins[i] > j ? gold : "#605870");
    text(String(p.hp), x + 257, 22, 13, paper, "right");
    rect(x, 28, 257, 12, "#483748");
    const w = (257 * p.hp) / 1000;
    rect(x + (i ? 257 - w : 0), 28, w, 12, col);
    rect(x + (i ? 257 - w : 0), 28, w, 3, "#ffffff88");
    for (let j = 1; j < 10; j++) rect(x + 25.7 * j, 28, 1, 12, "#17142380");
    rect(x, 44, 257, 3, "#474054");
    rect(x + (i ? 257 - 2.57 * p.power : 0), 44, 2.57 * p.power, 3, gold);
  });
  text(String(Math.ceil(game.left / 60)).padStart(2, "0"), 320, 34, 32, gold);
  text("ROUND " + game.round, 320, 48, 10);
}
function roster() {
  rect(0, 0, 640, 360, "#0b071d9c");
  c.save();
  c.translate(-99, -37);
  c.scale(0.64, 0.64);
  logo();
  c.restore();
  venueStrip(venue);
  crew.forEach(({ name, alias, lines, color }, i) => {
    const x = 12 + i * 155,
      mid = x + 75;
    rect(x, 93, 150, 194, ink);
    rect(x, 93, 150, 3, color);
    portrait(panels[i >> 1], i % 2, x + 21, 96, 108);
    rect(x, 194, 150, 24, color);
    text(name, mid, 212, 19, ink);
    text(alias, mid, 232, 10, color);
    lines.forEach((s, j) => text(s, mid, 248 + 12 * j, 10, paper));
    const selected = chosen.flatMap((kind, slot) =>
      kind === i ? ["J" + (slot + 1)] : [],
    );
    if (selected.length) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.strokeRect(x + 1, 94, 148, 192);
      rect(x + 3, 98, selected.length * 26, 17, color);
      text(selected.join("+"), x + 3 + selected.length * 13, 111, 12, ink);
    }
    text(
      ["FURIA", "DISTANCIA", "PRESIÓN", "CONTRAATAQUE"][i],
      mid,
      280,
      10,
      color,
    );
  });
  rect(0, 290, 640, 70, ink);
  picks.forEach((pick, i) => {
    const a = styles[pick].heavy;
    text(
      (i ? "J2  ← →" : "J1  A D") + "  ·  " + styles[pick].name,
      i ? 525 : 115,
      307,
      13,
      tones[chosen[i]],
    );
    text(
      "FUERTE " + a.damage + " · RECUP. " + (a.total - a.start - a.live) + " f",
      i ? 525 : 115,
      324,
      10,
      tones[chosen[i]],
    );
  });
  rect(232, 298, 176, 29, gold);
  text("ENTER  ▶  PELEAR", 320, 318, 15, ink);
  text(
    "E / P · ESTILO     " +
      (practice ? "B · PRÁCTICA 100%" : "B · PROBAR DEFINITIVAS") +
      "     M · " +
      (muted ? "SIN SONIDO" : "SONIDO"),
    320,
    347,
    11,
  );
}
function paint() {
  arena(scene, clock, venue, chosen);
  const win = game.champion;
  const mode = paused
    ? "Pausa"
    : ready
      ? "Inicio"
      : win >= 0
        ? "Ganó J" + (win + 1)
        : presentation
          ? venues[venue].name
          : game.result || "Combate";
  const label =
    (game.cinema && !paused ? titles[game.p[game.cinema.id].kind] : mode) +
    " · J1 " +
    game.p[0].hp +
    " · J2 " +
    game.p[1].hp +
    " · " +
    picks.map((i) => styles[i].name).join(" / ") +
    (muted ? " · Sin sonido" : "") +
    (ready
      ? " · " + crew.map((p) => p.name + " / " + p.alias).join(" · ")
      : "") +
    (practice ? " · Práctica" : "") +
    " · J1 " +
    crew[chosen[0]].name +
    " · J2 " +
    crew[chosen[1]].name +
    " · " +
    venues[venue].name;
  if (screen.getAttribute("aria-label") !== label)
    screen.setAttribute("aria-label", label);
  if (ready) {
    roster();
    return;
  }
  if (presentation && !paused) {
    versus(chosen, presentation, matchIndex, venue);
    return;
  }
  if (win >= 0) {
    summary(game, picks, matchIndex);
    text(practice ? "B · PRÁCTICA" : "B · NORMAL", 540, 337, 11, gold);
    return;
  }
  if (game.cinema && !paused) {
    finisher(game);
    return;
  }
  game.p.forEach((p, i) => draw(p, i, ready ? clock : game.frame));
  hud();
  effects(game);
  if (chosen[0] === chosen[1])
    game.p.forEach((p, i) => {
      const y = Math.max(86, 150 - p.y);
      rect(p.x - 12, y - 12, 24, 15, i ? gold : paper);
      text(i ? "J2" : "J1", p.x, y, 11, ink);
    });
  if (!paused)
    game.p.forEach((p, i) => {
      const x = i ? 494 : 146;
      if (p.action === "u" && p.pose === "wind") {
        rect(x - 108, 87, 216, 27, ink);
        text(
          "¡BLOQUEÁ!  ·  " + ["DEPLOY", "925", "PENTA", "DHARMA"][p.kind],
          x,
          105,
          14,
          gold,
        );
      }
      rect(x - 42, 53, 84, 17, ink);
      text(
        (i ? "L" : "Y") + " · " + p.power + "%",
        x,
        65,
        11,
        p.power === 100 ? gold : paper,
      );
    });
  const title = paused
    ? "PAUSA"
    : game.result ||
      (intro > 24 ? "ROUND " + game.round : intro ? "¡PELEÁ!" : "");
  if (title && !paused) {
    rect(178, 90, 284, 48, ink);
    text(title, 320, 124, 30, gold);
  }
  if (paused) {
    rect(0, 70, 640, 275, "#100e20f2");
    text("PAUSA  /  MOVIMIENTOS", 320, 108, 20, gold);
    game.p.forEach(({ kind }, side) => {
      const x = side ? 473 : 167,
        key = side ? "P" : "E",
        color = tones[kind];
      text("J" + (side + 1) + "  ·  " + crew[kind].name, x, 142, 18, color);
      kits[kind].forEach((k, j) => {
        text(
          ["", "ADELANTE + ", "ABAJO + "][j] + key,
          x - 132,
          171 + j * 26,
          11,
          paper,
          "left",
        );
        text(specials[k], x + 132, 171 + j * 26, 12, color, "right");
      });
      text((side ? "L" : "Y") + "  ·  " + titles[kind], x, 260, 12, gold);
    });
    rect(224, 287, 192, 29, gold);
    text("ENTER  ▶  SEGUIR", 320, 307, 14, ink);
  }
  rect(0, 345, 640, 15, ink);
  text(
    (paused
      ? "C · CAMBIAR SELECCIÓN"
      : venues[venue].name + "  /  " + venues[venue].subtitle) +
      "    •    M · " +
      (muted ? "SIN SONIDO" : "SONIDO"),
    320,
    356,
    9,
    "#c3b7d9",
  );
}
function loop(now: number) {
  if (last) acc += Math.min(100, now - last) * 60;
  last = now;
  while (acc >= 999.99999) {
    acc -= 1000;
    tick();
  }
  paint();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
