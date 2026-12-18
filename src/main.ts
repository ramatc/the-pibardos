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
import { duel, step } from "./core.ts";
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
  ["KeyA", "KeyD", "KeyW", "KeyS", "KeyF", "KeyG", "KeyH", "KeyR", "KeyT"],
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
  if (ready || game.champion >= 0) {
    game = duel();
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
  if (e.code === "Enter" && (ready || paused || game.champion >= 0)) enter();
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
  if (intro) {
    intro--;
    taps.clear();
    return;
  }
  const inputs = layouts.map((row) =>
    row
      .map((key, j) => (keys.has(key) || taps.has(key) ? "adwsfghrt"[j] : ""))
      .join(""),
  );
  taps.clear();
  const wait = game.wait;
  step(game, inputs);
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
function paint() {
  c.drawImage(scene, 0, 0);
  const win = game.champion;
  const mode = paused
    ? "Pausa"
    : ready
      ? "Inicio"
      : win >= 0
        ? "Ganó J" + (win + 1)
        : game.result || "Combate";
  const label = mode + " · J1 " + game.p[0].hp + " · J2 " + game.p[1].hp;
  if (screen.getAttribute("aria-label") !== label)
    screen.setAttribute("aria-label", label);
  game.p.forEach((p, i) => draw(p, i, ready ? clock : game.frame));
  hud();
  if (ready) logo();
  const title = paused
    ? "PAUSA"
    : win >= 0
      ? "GANÓ J" + (win + 1) + "   " + game.wins.join("–")
      : game.result ||
        (intro > 24 ? "ROUND " + game.round : intro ? "¡PELEÁ!" : "");
  if (title) {
    rect(178, 90, 284, 48, ink);
    text(title, 320, 124, 30, gold);
  }
  if (ready || paused || win >= 0) {
    rect(239, 220, 162, 29, ink);
    rect(242, 217, 156, 28, gold);
    text(
      ready
        ? "ENTER  ▶  PELEAR"
        : paused
          ? "ENTER  ▶  SEGUIR"
          : "ENTER  ▶  REVANCHA",
      320,
      236,
      13,
      ink,
    );
  }
  text(
    "THE PIBARDOS    /    FIGHT CLUB      •      VERSUS LOCAL      •      PROTOTIPO 01",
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
