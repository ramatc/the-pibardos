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
import { duel, step, styles } from "./core.ts";
import { arena, versus, summary, effects } from "./larrap.ts";
import { sound, beat, unlock, muted, toggleAudio } from "./audio.ts";
import { finisher, stinger, titles } from "./finish.ts";
let practice = false;
let presentation = 0,
  matchIndex = -1;
const picks = [0, 0];
const portraits = new Image();
portraits.src = "data:image/png;base64,__DUO_PNG__";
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
    game = duel(picks, practice);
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
screen.onclick = enter;
function tick() {
  if (paused) return;
  clock++;
  if (ready || game.champion >= 0) return;
  if (!game.cinema) beat(clock);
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
    stinger(game.cinema.id, game.cinema.t);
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
        sound(p.id ? 164 : 550, p.id ? 820 : 95, 0.29, 0.06, "triangle");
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
      col = tones[i];
    rect(x, 9, 27, 15, col);
    text("J" + (i + 1), x + 13, 21, 12, ink);
    text(i ? "LIZORZO" : "RAMA", x + 34, 22, 16, paper, "left");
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
function corner() {
  picks.forEach((pick, i) => {
    const x = i ? 506 : 12,
      accent = tones[i],
      style = styles[pick],
      a = style.heavy;
    const recovery = a.total - a.live - a.start;
    rect(x - 2, 80, 126, 209, ink);
    rect(x, 82, 122, 3, accent);
    if (portraits.naturalWidth) {
      c.drawImage(portraits, 20, i ? 508 : 4, 450, 432, x, 85, 122, 117);
    }
    rect(x, 202, 122, 20, accent);
    text(i ? "P  ›  LIZORZO" : "E  ›  RAMA", x + 61, 216, 13, ink);
    text(style.name, x + 61, 239, 14, paper);
    text("FUERTE   " + a.damage, x + 61, 255, 11, gold);
    text("RECUP.   " + recovery + " f", x + 61, 269, 10, paper);
    for (let j = 0; j < styles.length; j++)
      rect(x + 36 + 18 * j, 278, 14, 3, pick === j ? accent : "#51495e");
  });
  rect(234, 265, 172, 39, ink);
  text("LA ESQUINA", 320, 280, 14, gold);
  text("E / P · Cambiá el estilo", 320, 296, 10, paper);
}
function paint() {
  if (ready) c.drawImage(scene, 0, 0);
  else arena(scene, clock);
  const win = game.champion;
  const mode = paused
    ? "Pausa"
    : ready
      ? "Inicio"
      : win >= 0
        ? "Ganó J" + (win + 1)
        : presentation
          ? "LARRAP"
          : game.result || "Combate";
  const label =
    (game.cinema && !paused ? titles[game.cinema.id] : mode) +
    " · J1 " +
    game.p[0].hp +
    " · J2 " +
    game.p[1].hp +
    " · " +
    picks.map((i) => styles[i].name).join(" / ") +
    (muted ? " · Sin sonido" : "") +
    (practice ? " · Práctica" : "");
  if (screen.getAttribute("aria-label") !== label)
    screen.setAttribute("aria-label", label);
  if (presentation && !paused) {
    versus(portraits, presentation, matchIndex);
    return;
  }
  if (win >= 0) {
    summary(game, portraits, picks);
    text(practice ? "B · PRÁCTICA" : "B · NORMAL", 540, 337, 11, gold);
    return;
  }
  if (game.cinema && !paused) {
    finisher(game, portraits);
    return;
  }
  game.p.forEach((p, i) => draw(p, i, ready ? clock : game.frame));
  hud();
  if (!ready) effects(game);
  if (ready) logo();
  if (ready) corner();
  if (ready) {
    rect(220, 312, 200, 22, ink);
    text(
      practice ? "B · PRÁCTICA  /  100%" : "B · PROBAR DEFINITIVAS",
      320,
      327,
      12,
      gold,
    );
  } else
    game.p.forEach((p, i) => {
      const x = i ? 494 : 146;
      if (p.action === "u" && p.pose === "wind") {
        rect(x - 108, 87, 216, 27, ink);
        text("¡BLOQUEÁ!  ·  " + (i ? "925" : "DEPLOY"), x, 105, 14, gold);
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
  if (title) {
    rect(178, 90, 284, 48, ink);
    text(title, 320, 124, 30, gold);
  }
  if (ready || paused) {
    rect(239, 220, 162, 29, ink);
    rect(242, 217, 156, 28, gold);
    text(ready ? "ENTER  ▶  PELEAR" : "ENTER  ▶  SEGUIR", 320, 236, 13, ink);
  }
  rect(0, 345, 640, 15, ink);
  text(
    (ready ? "THE PIBARDOS  /  LA ESQUINA" : "LARRAP  /  DONDE EMPEZÓ TODO") +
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
