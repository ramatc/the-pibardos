import {
  directions,
  readPads,
  padEdges,
  panelInput,
  cycleMode,
} from "./pads.ts";
import {
  screen,
  c,
  rect,
  text,
  ink,
  gold,
  paper,
  backdrop,
  loadSelectionArt,
  logo,
} from "./stage.ts";
import { draw, tones, fighterStatus } from "./fighter.ts";
import {
  skinLabel,
  toggleSkin,
  loadSavedSkins,
  earnSkinProgress,
  skinGoal,
  skinCount,
  unlockedSkins,
} from "./skins.ts";
import { duel, step, styles, kits, specials } from "./core.ts";
import {
  arena,
  venues,
  venueAtPoint,
  venueFromKey,
  venueStrip,
  variantNames,
} from "./venues.ts";
let venue = 0;
import { versus, summary, effects, portrait, statusBars } from "./larrap.ts";
import { sound, beat, titleBeat, unlock, muted, toggleAudio } from "./audio.ts";
import { voiceChannel } from "./voices.ts";
import { finisher, stinger, titles } from "./finish.ts";
import { ninaAtRingside, spectators } from "./mascots.ts";
import {
  resetShow,
  updateShow,
  camera,
  showImpact,
  finalDamage,
  streaks,
  sparks,
  healthTrail,
  impactBadges,
  roundCard,
  curtain,
} from "./polish.ts";
let practice = false;
let presentation = 0,
  matchIndex = -1;
const picks = [0, 0];
import { crew, panels, taunts } from "./roster.ts";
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
import { combatButton, combatKey, mappedLabels } from "./club.ts";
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
import { createBot } from "./bot.ts";
import { createCup, trackCupMatch } from "./cup.ts";
import { career, careerPanel, careerResult } from "./career.ts";
import { openCareerRound, applyTraining } from "./season.ts";
const CAREER = 6;
import type { ChaosRules } from "./core.ts";
const CHAOS = 7;
type ChaosSetup = ChaosRules & {
  fighters?: boolean;
  stage?: boolean;
  beach?: boolean;
};
let beforeDraw:
  { lineup: number[]; stage: number; styles: number[] } | undefined;
function restoreDraw() {
  if (!beforeDraw) return;
  [chosen[0], chosen[1]] = beforeDraw.lineup;
  [picks[0], picks[1]] = beforeDraw.styles;
  venue = beforeDraw.stage;
  beforeDraw = undefined;
}
function drawChaosSelection() {
  if (!chaosRules.fighters && !chaosRules.stage && !chaosRules.beach) return;
  beforeDraw = { lineup: [...chosen], stage: venue, styles: [...picks] };
  if (chaosRules.fighters) {
    const first = Math.floor(Math.random() * crew.length);
    const second = Math.floor(Math.random() * (crew.length - 1));
    chosen[0] = first;
    chosen[1] = second >= first ? second + 1 : second;
  }
  if (chaosRules.beach) venue = venues.findIndex((v) => v.name === "GESELL");
  if (chaosRules.stage) venue = Math.floor(Math.random() * venues.length);
}
const chaosOptions = [
  ["moon", "Gravedad baja", "Saltos más altos y largos"],
  ["fast", "Velocidad extra", "Movimiento y dash ×1,6"],
  ["unlimited", "Especiales infinitos", "Sin recarga · Energía al 100%"],
  ["sudden", "Muerte súbita", "El primer golpe sin bloqueo gana"],
  ["short", "Rounds cortos", "30 segundos por round"],
  ["jump", "Saltos exagerados", "Mayor impulso al despegar"],
  ["mini", "Mini Pibardos", "Cuerpo y alcance al 72%"],
  ["items", "Objetos", "Hamburguesa, papas y micrófono"],
  ["random", "Azar por round", "Una regla distinta en cada round"],
  ["fighters", "Luchadores al azar", "Dos diferentes al entrar"],
  ["stage", "Escenario al azar", "Se sortea al entrar"],
] as const;
let chaosRules: ChaosSetup = { random: true };
function chaosLabel(rules: ChaosSetup = chaosRules) {
  return chaosOptions
    .filter(([key]) => key !== "fighters" && key !== "stage" && rules[key])
    .map(([, name]) => name)
    .join(" + ");
}
function combatRules(): ChaosRules {
  const { fighters, stage, beach, ...rules } = chaosRules;
  return rules;
}
const chaosMixKey = "pibardos.chaosMix.v1";
function loadChaosMix(): ChaosSetup | undefined {
  try {
    const values: unknown = JSON.parse(
      localStorage.getItem(chaosMixKey) ?? "null",
    );
    if (!Array.isArray(values)) return;
    const rules: ChaosSetup = {};
    for (const [key] of chaosOptions)
      if (values.includes(key)) rules[key] = true;
    if (values.includes("beach") && !rules.stage) rules.beach = true;
    if (rules.random)
      return { random: true, fighters: rules.fighters, stage: rules.stage };
    if (chaosLabel(rules) || rules.fighters || rules.stage) return rules;
  } catch {
    // Presets remain playable without storage.
  }
  return undefined;
}
let sessionMix: ChaosSetup | undefined;
function chaosPanel() {
  const box = document.createElement("div");
  box.className = "chaos";
  box.innerHTML =
    "<h1>Modo Caos</h1><span>2 JUGADORES · SIN VICTORIAS NI DESBLOQUEOS</span>";
  const bar = document.createElement("div");
  bar.className = "chaos-presets";
  const notice = document.createElement("output");
  notice.textContent = "PRESETS";
  bar.append(notice);
  box.append(bar);
  let mix = sessionMix ?? loadChaosMix();
  function preset(name: string, apply: () => void) {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => {
      notice.textContent = "PRESETS";
      apply();
      render();
    };
    bar.append(button);
    return button;
  }
  preset("Apocalipsis 925", () => {
    chaosRules = { unlimited: true };
  });
  preset("Una y a casa", () => {
    chaosRules = { sudden: true };
  });
  preset("Modo Tilt", () => {
    chaosRules = { fast: true, short: true };
  });
  preset("Gesell Descontrolado", () => {
    chaosRules = { moon: true, items: true, beach: true };
  });
  preset("No sé qué estoy jugando", () => {
    chaosRules = { random: true, fighters: true, stage: true };
  });
  const custom = preset("Mi mezcla", () => {
    if (mix) chaosRules = { ...mix };
  });
  custom.disabled = !mix;
  preset("Guardar mezcla", () => {
    mix = { ...chaosRules };
    custom.disabled = false;
    const selected: string[] = chaosOptions
      .filter(([key]) => mix?.[key])
      .map(([key]) => key);
    try {
      if (mix.beach) selected.push("beach");
      localStorage.setItem(chaosMixKey, JSON.stringify(selected));
      sessionMix = undefined;
      notice.textContent = "GUARDADA";
    } catch {
      sessionMix = mix;
      notice.textContent = "SOLO SESIÓN";
    }
  });
  const start = document.createElement("button");
  start.id = "chaosStart";
  start.className = "primary";
  start.textContent = "Elegir luchadores ›";
  const buttons = chaosOptions.map(([key, name, detail]) => {
    const b = document.createElement("button");
    b.dataset.rule = key;
    b.innerHTML = "<strong>" + name + "</strong><small>" + detail + "</small>";
    b.onclick = () => {
      notice.textContent = "PRESETS";
      if (key === "stage") delete chaosRules.beach;
      if (key === "fighters" || key === "stage")
        chaosRules[key] = !chaosRules[key];
      else if (key === "random")
        chaosRules = {
          random: !chaosRules.random,
          fighters: chaosRules.fighters,
          stage: chaosRules.stage,
        };
      else {
        delete chaosRules.random;
        chaosRules[key] = !chaosRules[key];
      }
      if (!chaosLabel() && !chaosRules.fighters && !chaosRules.stage)
        chaosRules = { random: true };
      render();
    };
    box.append(b);
    return b;
  });
  function render() {
    start.textContent =
      chaosRules.fighters || chaosRules.stage
        ? "Sortear y revisar ›"
        : chaosRules.beach
          ? "Elegir en Gesell ›"
          : "Elegir luchadores ›";
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(!!chaosRules[chaosOptions[i][0]])),
    );
  }
  start.onclick = () => {
    panel.hidden = true;
    panel.replaceChildren();
    clear();
    drawChaosSelection();
    hint.textContent = "CAOS · " + (chaosLabel() || "Reglas normales");
  };
  box.append(start);
  panel.append(box);
  render();
  start.focus();
}

import { attacks } from "./core.ts";
import {
  nav,
  hint,
  panel,
  prefs,
  seats,
  modes,
  bracket,
  recordCupSession,
  hall,
  awardMatch,
  options,
  saveResult,
} from "./club.ts";
let mode = 0,
  cup: ReturnType<typeof createCup> | null = null;
let bots = [createBot(), createBot()];
let ladder = 0,
  totalDamage = 0,
  totalBest = 0,
  ladderStart = 0;
let dummy = 0,
  boxes = false,
  energy = true,
  infinite = true,
  historyKeys: string[] = [];
const trainingTargets = ["QUIETO", "GUARDIA", "CPU"];
const cover = document.querySelector<HTMLElement>("#cover")!;
const themeButton = document.querySelector<HTMLButtonElement>("#theme")!;
let themeFrame = 0;
let preview = false;
function setPreview(on: boolean) {
  preview = on;
  themeButton.setAttribute("aria-pressed", String(on));
  themeButton.textContent = on ? "Ⅱ PAUSAR TEMA" : "♫ ESCUCHAR TEMA";
}
function startSelection() {
  if (cover.hidden) return;
  loadSelectionArt();
  loadSavedSkins();
  cover.hidden = true;
  setPreview(false);
  unlock();
  sound(330, 660, 0.18, 0.04, "triangle");
}
import { createProfile } from "./profile.ts";
const profile = createProfile();
function browseProfile(delta: number) {
  profile.open((profile.id + delta + crew.length) % crew.length, chosen, picks);
}
import { createFront, arcadeRoute } from "./front.ts";
const levelNames = ["FÁCIL", "NORMAL", "DIFÍCIL"];
let arcadeLevel = 1;
let routeOpen = false;
const front = createFront(cover, chooseMode, (level) => {
  arcadeLevel = level;
  menu(1);
});
function refreshMenuEffects() {
  document.documentElement.classList.toggle(
    "quiet-ui",
    Boolean(prefs.motion || prefs.flashes),
  );
}
refreshMenuEffects();
function goHome(levels = false) {
  restoreCupStage();
  restoreDraw();
  profile.close();
  refreshMenuEffects();
  panel.hidden = true;
  routeOpen = false;
  paused = false;
  ready = true;
  hint.textContent = "";
  clear();
  front.show(levels);
}
function chooseMode(id: number) {
  if (id === 1) goHome(true);
  else menu(id);
}
function backFromSelection() {
  if (mode === CHAOS) return menu(CHAOS);
  if (routeOpen) {
    routeOpen = false;
    hint.textContent =
      "ARCADE · CPU " +
      levelNames[arcadeLevel] +
      "  /  Elegí luchador y escenario  ·  Enter para ver el recorrido";
  } else goHome(mode === 1);
}
themeButton.onclick = () => {
  if (muted) toggleAudio();
  unlock();
  setPreview(!preview);
  themeButton.blur();
};
function menu(index: number) {
  restoreCupStage();
  restoreDraw();
  profile.close();
  refreshMenuEffects();
  startSelection();
  routeOpen = false;
  mode = index;
  paused = false;
  ready = true;
  presentation = intro = nextPick = ladder = totalDamage = totalBest = 0;
  practice = false;
  clear();
  game = duel(picks, false, chosen);
  panel.hidden = ![2, 4, 5, CAREER, CHAOS].includes(mode);
  panel.replaceChildren();
  nav
    .querySelectorAll("button[data-mode]")
    .forEach((b, i) => b.setAttribute("aria-current", String(i === mode)));
  hint.textContent =
    mode === 1
      ? "ARCADE · CPU " +
        levelNames[arcadeLevel] +
        "  /  Elegí luchador y escenario  ·  Enter para ver el recorrido"
      : mode === 3
        ? "ENTRENAMIENTO  /  V rival · N energía · Z vida · X áreas · Retroceso reinicia"
        : "";
  if (mode === CHAOS) chaosPanel();
  if (mode === 2) showCup();
  if (mode === 4) hall();
  if (mode === 5) {
    options();
    const heading = panel.querySelector<HTMLElement>("h1")!;
    heading.tabIndex = -1;
    heading.focus();
  }
  if (mode === CAREER)
    careerPanel(() => {
      chosen[0] = career.hero;
      chosen[1] = career.rival;
      venue = career.stage;
      panel.hidden = true;
      const [f, t, g] = career.stats;
      hint.textContent =
        "CARRERA · " +
        (career.round === 3 ? "FINAL" : career.round + 1 + "/4") +
        "   /   FOCO " +
        f +
        " · TÉCNICA " +
        t +
        " · GUARDIA " +
        g;
      enter();
    });
  if (mode === 1) chosen[1] = (chosen[0] + 1) % 4;
}
nav.querySelectorAll("button").forEach(
  (button, i) =>
    (button.onclick = () => {
      button.blur();
      if (ready || paused || game.champion >= 0) chooseMode(i);
    }),
);
const homeButton = document.createElement("button");
homeButton.textContent = "⌂ Menú";
homeButton.onclick = () => {
  homeButton.blur();
  goHome();
};
nav.prepend(homeButton);
let randomCupStage = false;
let manualCupStage: number | undefined;
function restoreCupStage() {
  if (manualCupStage !== undefined) venue = manualCupStage;
  manualCupStage = undefined;
}
function drawCupStage() {
  if (manualCupStage === undefined) {
    manualCupStage = venue;
    venue = Math.floor(Math.random() * venues.length);
  } else {
    venue =
      (venue + 1 + Math.floor(Math.random() * (venues.length - 1))) %
      venues.length;
  }
}
function showCup() {
  panel.hidden = false;
  bracket(
    cup,
    randomCupStage ? venues.length : venue,
    (bronze, stage, league, order, bestOf) => {
      if (!cup?.games.length) cup = createCup(bronze, league, order, bestOf);
      randomCupStage = stage === venues.length;
      if (randomCupStage) drawCupStage();
      else venue = stage;
      [chosen[0], chosen[1]] = cup.next!;
      panel.hidden = true;
      hint.textContent = chosen
        .map(
          (id, i) =>
            crew[id].name +
            " · " +
            ["J" + (i + 1), "CPU", "Mando 1", "Mando 2"][seats[id]],
        )
        .join("   /   ");
      enter();
    },
    () => {
      cup = null;
      randomCupStage = false;
      showCup();
    },
  );
}
function resetLab() {
  resetShow();
  game = duel(picks, energy, chosen);
  bots = [createBot(), createBot()];
  historyKeys = [];
  intro = presentation = 0;
  clear();
}
function trainingKey(code: string) {
  switch (code) {
    case "KeyV":
      dummy = (dummy + 1) % 3;
      break;
    case "KeyX":
      boxes = !boxes;
      break;
    case "KeyN":
      energy = !energy;
      break;
    case "KeyZ":
      infinite = !infinite;
      break;
    case "Backspace":
      resetLab();
      break;
    default:
      return false;
  }
  return true;
}
function padKeys(pad: Gamepad | undefined) {
  if (!pad) return "";
  const pressed = (i: number) => pad.buttons[i]?.pressed;
  return [
    ...directions(pad),
    ...Array.from({ length: 7 }, (_, i) => pressed(combatButton(i))),
  ]
    .map((v, i) => (v ? "adwsfghrteu"[i] : ""))
    .join("");
}
let connectedPads = [false, false];
function devices() {
  const pads = readPads();
  const active = !ready && !paused && game.champion < 0;
  const allowed = mode === 2 || prefs.device !== 2;
  for (const index of [0, 1]) {
    const pad = pads[index],
      press = padEdges(pad, index);
    const used =
      mode === 2
        ? chosen.some((id) => seats[id] === index + 2)
        : index + prefs.device <
          (mode === 1 || mode === 3 || mode === CAREER ? 1 : 2);
    const disconnected = connectedPads[index] && !pad;
    connectedPads[index] = !!pad;
    if (!allowed) continue;
    if (active && used && disconnected) {
      pause();
      continue;
    }
    if (!pad || document.hidden) continue;
    if (resultLocked()) {
      if (pad.buttons.some((button, i) => i < 12 && button?.pressed))
        delayResult();
      continue;
    }
    if (active && !paused && press(combatButton(7)))
      taps.add("PadTaunt" + index);
    if (!cover.hidden) {
      if (press(9) || press(0)) front.confirm();
      else if (press(5) && !front.difficulty()) front.replayMode();
      else if (press(1)) front.show();
      else if (press(6) && front.difficulty()) front.show();
      else if (press(12) || press(14)) front.move(-1);
      else if (press(13) || press(15)) front.move(1);
      else continue;
      break;
    }
    if (profile.id >= 0) {
      if (press(1) || press(3)) profile.close();
      else if (press(14) || press(15)) browseProfile(press(14) ? -1 : 1);
      else if (press(0)) profile.demo();
      continue;
    }
    if (!active && (press(6) || press(7))) {
      cycleMode(mode, press(6) ? -1 : 1);
      break;
    }
    if (!panel.hidden) {
      if (press(1)) menu(0);
      else panelInput(press);
      continue;
    }
    if (press(9) || ((!active || presentation) && press(0))) {
      enter();
      break;
    }
    if (active) continue;
    if (press(1) && (paused || game.champion >= 0)) {
      menu(mode);
      break;
    }
    if (!ready) continue;
    if (press(1)) {
      backFromSelection();
      break;
    }
    if (routeOpen) continue;
    const slot = mode === 1 ? 0 : Math.min(index + prefs.device, 1);
    if (press(3)) {
      profile.open(chosen[slot], chosen, picks);
      break;
    }
    const move = Number(press(15)) - Number(press(14));
    if (move) {
      chosen[slot] = (chosen[slot] + move + crew.length) % crew.length;
      if (mode === 1) chosen[1] = (chosen[0] + 1) % crew.length;
    }
    if (press(4) || press(5))
      venue = (venue + (press(4) ? -1 : 1) + venues.length) % venues.length;
    if (press(2)) picks[slot] = (picks[slot] + 1) % styles.length;
  }
  return pads;
}
function controllerFor(i: number) {
  return mode === 2
    ? seats[chosen[i]]
    : (mode === 1 || mode === CAREER) && i === 1
      ? 1
      : 0;
}
function isHumanSide(i: number) {
  return !(mode === 3 && i === 1) && controllerFor(i) !== 1;
}
function mapInputs(inputs: string[], pads: (Gamepad | undefined)[]) {
  for (const i of [0, 1]) {
    const control = controllerFor(i);
    if (control === 1)
      inputs[i] = bots[i](
        game,
        i,
        mode === 1
          ? arcadeLevel
          : mode === CAREER
            ? Math.min(2, career.round)
            : prefs.level,
      );
    else if (control >= 2) inputs[i] = padKeys(pads[control - 2]);
    else if (mode !== 2 && prefs.device !== 2 && i >= prefs.device)
      inputs[i] += padKeys(pads[i - prefs.device]);
  }
  if (mode !== 3) return;
  const target = game.p[1];
  inputs[1] =
    dummy === 2
      ? bots[1](game, 1, prefs.level)
      : dummy === 1
        ? target.face === 1
          ? "a"
          : "d"
        : "";
  if (inputs[0] && inputs[0] !== game.p[0].prev) {
    historyKeys.push(
      [...inputs[0]]
        .map((k) => layouts[0]["adwsfghrteu".indexOf(k)].slice(3))
        .join("+"),
    );
    historyKeys = historyKeys.slice(-7);
  }
  game.left = 5400;
  for (const p of game.p) {
    if (infinite) p.hp = 1000;
    if (energy) p.power = 100;
  }
}
function trainingHud() {
  if (boxes) {
    c.save();
    camera();
    c.lineWidth = 1;
    for (const p of game.p) {
      const floor = 311 - p.y;
      c.strokeStyle = "#66ffed";
      c.strokeRect(
        p.x - 20,
        floor - (p.low ? 82 : 128),
        40,
        (p.low ? 82 : 128) + 12,
      );
      if (p.action) {
        const a = attacks[p.action];
        c.strokeStyle =
          p.age >= a.start && p.age < a.start + a.live ? "#ff4c67" : "#ffc844";
        c.strokeRect(p.x, floor - a.height - 3, (20 + a.reach) * p.face, 6);
      }
    }
    for (const wave of game.waves)
      if (wave) {
        c.strokeStyle = "#ff596c";
        c.strokeRect(wave.x - 29, 311 - attacks[wave.kind].height - 3, 58, 6);
      }
    c.restore();
  }
  rect(0, 320, 640, 25, ink);
  text(
    "DAÑO " +
      game.stats[0].damage +
      "   COMBO " +
      game.p[0].chain +
      "   MÁX " +
      game.stats[0].best,
    10,
    337,
    11,
    gold,
    "left",
  );
  text(historyKeys.join(" › "), 628, 337, 11, paper, "right");
}
let resultStart = 0;
let resultUnlock = 0;
function resultLocked() {
  return !ready && game.champion >= 0 && clock < resultUnlock;
}
function delayResult() {
  resultUnlock = Math.max(resultUnlock, clock + 15);
}
const victoryTunes = [
  [330, 494, 659, 988],
  [392, 494, 587, 784],
  [262, 349, 392, 523],
  [440, 659, 554, 880],
];
function recordGame() {
  resultStart = clock;
  resultUnlock = clock + 90;
  taps.clear();
  if (mode === CAREER) {
    careerResult(game);
    return;
  }
  if (mode === 3 || mode === CHAOS || practice) return;
  const winner = chosen[game.champion];
  if (mode === 2 && cup) {
    cup.record(game);
    recordCupSession(game);
    if (!cup.next)
      saveResult(
        (cup.league
          ? "Pibardolimpiadas · Todos contra Todos · "
          : "Pibardolimpiadas · ") +
          cup.podium
            .map((id, i) => ["Oro: ", "Plata: ", "Bronce: "][i] + crew[id].name)
            .join(" · "),
      );
    return;
  }
  if (mode === 1 && game.champion === 0) {
    totalDamage += game.stats[0].damage;
    totalBest = Math.max(totalBest, game.stats[0].best);
  }
  saveResult(
    (mode === 1 ? "Arcade " + (ladder + 1) + "/3" : "Versus") +
      " · " +
      crew[chosen[0]].name +
      " " +
      game.wins.join("–") +
      " " +
      crew[chosen[1]].name +
      " · " +
      venues[venue].name +
      " · Ganó " +
      crew[winner].name,
  );
}
function modeResult() {
  if (mode === CHAOS) {
    rect(0, 292, 640, 68, ink);
    text("CAOS · SIN PUNTOS", 320, 314, 13, gold);
    text("ENTER › REVANCHA    C › REGLAS", 320, 340, 14, paper);
    return;
  }
  rect(0, 248, 640, 112, ink);
  if (mode === CAREER) {
    text(
      career.round === 3
        ? "FINAL · GESELL"
        : "CARRERA · FECHA " + (career.round + 1),
      320,
      275,
      17,
      gold,
    );
    text(
      career.round === 3 ? "ENTER › VER DESENLACE" : "ENTER › SIGUIENTE FECHA",
      320,
      318,
      15,
      paper,
    );
    return;
  }
  const final = mode === 1 && ladder === 2 && game.champion === 0;
  const action =
    mode === 2
      ? cup?.next
        ? "VER CUADRO"
        : "VER PODIO"
      : mode === 3
        ? "REINICIAR"
        : final
          ? "VOLVER AL MENÚ"
          : game.champion
            ? "REINTENTAR"
            : "SIGUIENTE RIVAL";
  text(
    final
      ? "★ CAMPEÓN ARCADE ★"
      : mode === 1
        ? "ARCADE · " + (ladder + 1) + " / 3"
        : modes[mode].toUpperCase(),
    320,
    270,
    16,
    gold,
  );
  if (mode === 1)
    text(
      "Victorias: " +
        (ladder + Number(game.champion === 0)) +
        "   Daño en victorias: " +
        totalDamage +
        "   Combo máx.: " +
        totalBest,
      320,
      290,
      11,
    );
  rect(195, 301, 250, 29, gold);
  text("ENTER › " + action, 320, 321, 14, ink);
  text("C · VOLVER", 320, 346, 11);
}

const calls = [0, 0];
function tauntLine(side: number) {
  return calls[side] > 0 ? taunts[chosen[side]][chosen[1 - side]] : "";
}
function updateTaunts(pads: (Gamepad | undefined)[], inputs: string[]) {
  game.p.forEach((p, side) => {
    if (game.wait || game.cinema || p.lock || !p.hp) {
      calls[side] = 0;
      return;
    }
    if (calls[side] > 0) calls[side]--;
    if (calls[side] || intro || game.stop || inputs[side] || p.pose !== "idle")
      return;
    if (side === 1 && (mode === 1 || mode === 3 || mode === CAREER)) return;
    const seat = mode === 2 ? seats[p.kind] : 0;
    if (seat === 1) return;
    const pad = mode === 2 ? seat - 2 : side - prefs.device;
    const keyboard = seat === 0 && taps.has(side ? "ShiftRight" : "KeyQ");
    if (!keyboard && !(pads[pad] && taps.has("PadTaunt" + pad))) return;
    calls[side] = 108;
    voiceChannel.play(p.kind, "taunt", chosen[1 - side]);
    sound(260 + p.kind * 60, 420 + p.kind * 80, 0.12, 0.035, "triangle");
  });
}
function paintTaunts() {
  if (paused || game.cinema || game.wait) return;
  game.p.forEach((p, side) => {
    if (!calls[side]) return;
    const line = tauntLine(side),
      color = tones[p.kind];
    const width = line.length * 7 + 22;
    const x = Math.max(width / 2 + 5, Math.min(635 - width / 2, p.x));
    const y = side ? 128 : 92;
    const tip = Math.min(x + width / 2 - 12, Math.max(x - width / 2 + 12, p.x));
    rect(x - width / 2, y, width, 24, color);
    rect(x - width / 2 + 2, y + 2, width - 4, 20, ink);
    for (let j = 0; j < 6; j++)
      rect(tip - 6 + j, y + 24 + j, 12 - j * 2, 1, color);
    text(line, x, y + 16, 11, paper);
  });
}
function clear() {
  voiceChannel.stop();
  calls.fill(0);
  keys.clear();
  taps.clear();
  acc = 0;
}
function pause() {
  voiceChannel.stop();
  if (!ready && game.champion < 0) {
    paused = true;
    clear();
  }
}
function enter() {
  if (!panel.hidden) return;
  if (ready && mode === 1 && !routeOpen) {
    routeOpen = true;
    hint.textContent = "Esc para cambiar de luchador  ·  Enter para pelear";
    clear();
    return;
  }
  routeOpen = false;
  const rematch =
    (mode === 0 || mode === CHAOS) && !ready && game.champion >= 0;
  if (game.champion >= 0) {
    if (mode === CAREER) {
      menu(CAREER);
      return;
    }
    if (mode === 2) {
      menu(2);
      return;
    }
    if (mode === 1 && game.champion === 0) {
      if (ladder === 2) {
        menu(0);
        return;
      }
      ladder++;
      venue = (ladderStart + ladder) % venues.length;
    }
  }
  unlock();
  if (presentation && !paused) {
    presentation = 0;
    clear();
    return;
  }
  if (ready || game.champion >= 0) {
    if (mode === 1) {
      if (ready) ladderStart = venue;
      chosen[1] = (chosen[0] + ladder + 1) % 4;
      hint.textContent =
        "ARCADE   " +
        (ladder + 1) +
        "/3   ·   CPU " +
        levelNames[arcadeLevel] +
        "   ·   " +
        crew[chosen[1]].name;
    }
    bots = [createBot(), createBot()];
    front.remember(mode);
    presentation = 240;
    resetShow();
    matchIndex++;
    sound(220, 660, 0.24);
    game = duel(
      mode === CAREER ? [0, 0] : picks,
      practice,
      chosen,
      mode === CHAOS ? combatRules() : undefined,
      undefined,
      mode === CHAOS ? Math.floor(Math.random() * 4294967296) : undefined,
    );
    if (mode === 2 && cup) {
      game.winsNeeded = cup.bestOf === 5 ? 3 : 2;
      trackCupMatch(game, venue);
    }
    if (mode === CHAOS)
      hint.textContent =
        "CAOS · " + (chaosLabel(game.active) || "Reglas normales");
    if (mode === CAREER) openCareerRound(game, career.stats);
    ready = false;
    intro = 75;
    if (mode === 3) resetLab();
  } else paused = !paused;
  clear();
  if (rematch) voiceChannel.announce("rematch");
}
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("keydown", (e) => {
  if (
    resultLocked() &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    (layouts.some((layout) =>
      layout.includes(e.isTrusted ? combatKey(e.code) : e.code),
    ) ||
      /^(Enter|Space|Key[CBEP])$/.test(e.code))
  ) {
    e.preventDefault();
    keys.add(e.isTrusted ? combatKey(e.code) : e.code);
    delayResult();
    return;
  }
  if (
    e.target instanceof HTMLButtonElement &&
    (e.code === "Enter" || e.code === "Space")
  )
    return;
  if (!panel.hidden) {
    if (e.code === "Escape") {
      if (mode === CHAOS) goHome();
      else if (mode === 5) {
        menu(0);
        nav.querySelector<HTMLButtonElement>('[data-mode="5"]')?.focus();
      } else menu(0);
    }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (profile.id >= 0) {
    if (e.code === "Tab") return;
    e.preventDefault();
    if (e.repeat) return;
    if (["Escape", "KeyV"].includes(e.code)) profile.close();
    else if (["ArrowLeft", "KeyA"].includes(e.code)) browseProfile(-1);
    else if (["ArrowRight", "KeyD"].includes(e.code)) browseProfile(1);
    else if (e.code === "Space" || e.code === "Enter") profile.demo();
    return;
  }
  if (!cover.hidden) {
    if (e.repeat) return;
    if (
      [
        "Enter",
        "Space",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Escape",
      ].includes(e.code)
    ) {
      e.preventDefault();
      if (e.target instanceof HTMLButtonElement) e.target.blur();
      if (e.code === "Escape") front.show();
      else if (e.code === "Enter" || e.code === "Space") front.confirm();
      else front.move(e.code === "ArrowUp" || e.code === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (e.code === "KeyR" && !front.difficulty()) {
      front.replayMode();
      return;
    }
    if (e.code === "KeyM" && !front.difficulty()) {
      themeButton.click();
      return;
    }
    if (
      front.difficulty() ||
      (!/^Key[ADBE]$/.test(e.code) && venueFromKey(e.code) === undefined)
    ) return;
    menu(0);
  } else if (ready && e.code === "Escape") {
    backFromSelection();
    return;
  }
  if (routeOpen && e.code !== "Enter" && e.code !== "KeyM") return;
  if (
    e.code === "Enter" ||
    e.code === "Escape" ||
    layouts.some((a) => a.includes(e.code))
  )
    e.preventDefault();
  if (e.repeat) return;
  if (
    !ready &&
    !paused &&
    mode === 3 &&
    game.champion < 0 &&
    trainingKey(e.code)
  ) {
    e.preventDefault();
    return;
  }
  if (e.code === "KeyC" && (paused || game.champion >= 0)) {
    if (mode !== 0) {
      menu(mode);
      return;
    }
    nextPick = 0;
    ready = true;
    paused = false;
    intro = presentation = 0;
    game = duel(picks, practice, chosen);
    clear();
    return;
  }
  if (ready) {
    if (e.code === "KeyV") {
      profile.open(chosen[0], chosen, picks);
      return;
    }
    const selectedVenue = venueFromKey(e.code);
    if (selectedVenue !== undefined) {
      venue = selectedVenue;
      return;
    }
    const key = ["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].indexOf(e.code);
    if (key >= 0) {
      const slot = key >> 1;
      if (mode === 1 && slot) return;
      chosen[slot] = (chosen[slot] + (key % 2 ? 1 : 3)) % 4;
      if (mode === 1) chosen[1] = (chosen[0] + 1) % 4;
      return;
    }
  }
  if (mode === 0 && e.code === "KeyB" && (ready || game.champion >= 0)) {
    practice = !practice;
    return;
  }
  if (e.code === "KeyM") {
    voiceChannel.stop();
    toggleAudio();
    return;
  }
  if (
    (ready || (mode === 0 && game.champion >= 0)) &&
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
    const code = e.isTrusted ? combatKey(e.code) : e.code;
    keys.add(code);
    taps.add(code);
  }
});
window.addEventListener("keyup", (e) => {
  if (keys.delete(e.isTrusted ? combatKey(e.code) : e.code) && resultLocked())
    delayResult();
});
window.addEventListener("blur", () => {
  if (resultLocked()) keys.clear();
});
let nextPick = 0;
let blockedPointer = false;
screen.onpointerdown = () => {
  blockedPointer = resultLocked();
  if (blockedPointer) delayResult();
};
screen.onclick = (e) => {
  if (blockedPointer && e.detail > 0) {
    blockedPointer = false;
    return;
  }
  if (resultLocked()) {
    delayResult();
    return;
  }
  if (ready) {
    const box = screen.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 640) / box.width,
      y = ((e.clientY - box.top) * 360) / box.height;
    if (profile.id >= 0) {
      if (y >= 315) {
        if (x <= 163) profile.close();
        else if (x < 390) profile.demo();
        else browseProfile(x < 507 ? -1 : 1);
      } else if (x < 195 && y >= 114 && y <= 303) profile.demo();
      else if (x >= 204 && y >= 121 && y < 175)
        profile.demo(Math.floor((y - 121) / 18));
      return;
    }
    if (routeOpen) {
      if (y >= 290 && x < 175) backFromSelection();
      else if (y >= 290 && x >= 190 && x <= 460) enter();
      return;
    }
    const selectedVenue = venueAtPoint(x, y);
    if (selectedVenue !== undefined) {
      venue = selectedVenue;
      return;
    }
    const index = Math.floor((x - 12) / 155);
    if (
      index >= 0 &&
      index < crew.length &&
      x - (12 + index * 155) >= 113 &&
      y >= 143 &&
      y < 194
    ) {
      profile.open(index, chosen, picks);
      return;
    }
    if (index >= 0 && index < 4 && y >= 264 && y <= 287) {
      toggleSkin(index, x < 12 + index * 155 + 36 ? -1 : 1);
      skinInfoUntil[index] = clock + 300;
      return;
    }
    if (y >= 93 && y <= 287 && index >= 0 && index < 4) {
      if (mode === 1) {
        chosen[0] = index;
        chosen[1] = (index + 1) % 4;
        return;
      }
      chosen[nextPick] = index;
      nextPick = 1 - nextPick;
      return;
    }
  }
  enter();
};
function tick() {
  const pads = devices();
  if (paused) return;
  clock++;
  if (profile.id >= 0) profile.tick();
  if (!cover.hidden || (ready && panel.hidden)) {
    if (preview || cover.hidden) titleBeat(themeFrame++);
    return;
  }
  if (ready) return;
  if (game.champion >= 0) {
    if (resultLocked() && keys.size) delayResult();
    const elapsed = clock - resultStart;
    if (elapsed === 50)
      voiceChannel.play(
        chosen[game.champion],
        "win",
        chosen[1 - game.champion],
      );
    if (elapsed === 175)
      voiceChannel.play(
        chosen[1 - game.champion],
        "loss",
        chosen[game.champion],
      );
    if (elapsed === 95 && mode === 2 && cup && !cup.next)
      voiceChannel.announce("champion");
    if (elapsed <= 40 && elapsed % 10 === 0) {
      const note = victoryTunes[game.p[game.champion].kind][elapsed / 10 - 1];
      sound(note, note, elapsed === 40 ? 0.65 : 0.22, 0.055, "triangle");
    }
    return;
  }
  if (!presentation && fighterStatus(chosen)) {
    taps.clear();
    return;
  }
  if (!game.cinema) beat(clock, venue);
  if (presentation) {
    if (presentation === 240) voiceChannel.play(chosen[0], "entry", chosen[1]);
    if (presentation === 130)
      voiceChannel.play(chosen[1], "dialogue", chosen[0]);
    presentation--;
    taps.clear();
    return;
  }
  if (intro) {
    if (intro === 75 && game.round === 1) voiceChannel.announce("roundOne");
    if (intro === 24) voiceChannel.announce("fight");
    if (intro === 75) sound(740, 732, 0.32, 0.063, "triangle");
    if (intro === 24) sound(988, 960, 0.41, 0.068, "triangle");
    intro--;
    taps.clear();
    return;
  }
  const inputs = layouts.map((row) =>
    row
      .map((key, j) => (keys.has(key) || taps.has(key) ? "adwsfghrteu"[j] : ""))
      .join(""),
  );
  mapInputs(inputs, pads);
  updateTaunts(pads, inputs);
  taps.clear();
  const wait = game.wait;
  const previousStop = game.stop;
  const health = [game.p[0].hp, game.p[1].hp];
  const previousActions =
    voiceChannel.available || voiceChannel.hasCaptions
      ? [game.p[0].action, game.p[1].action]
      : null;
  const grounded = game.p.map((p) => !p.y && !p.dash);
  const cinematic = game.cinema?.id;
  step(game, inputs, 5, [isHumanSide(0), isHumanSide(1)]);
  if (mode === CHAOS && wait && !game.wait)
    hint.textContent = "CAOS · " + chaosLabel(game.active);
  game.p.forEach((p, i) => {
    if (grounded[i] && !wait && !previousStop && !p.lock) {
      if (p.dash) sound(230, 55, 0.13, 0.028, "triangle");
      else if (p.y > 0) sound(180, 410, 0.11, 0.024, "triangle");
    }
    if (p.lock || game.wait || game.cinema || health[i] > p.hp) calls[i] = 0;
  });
  if (previousActions && !wait && !previousStop && cinematic === undefined)
    voiceChannel.combat(game, health, previousActions);
  if (!wait && game.wait && game.result.startsWith("K.O."))
    voiceChannel.announce("ko");
  updateShow(game);
  if (!wait && !previousStop) showImpact(game, health);
  if (mode === 3) {
    for (const p of game.p) {
      if (infinite) p.hp = 1000;
      if (energy) p.power = 100;
    }
  } else if (game.champion >= 0) {
    if (!practice && mode !== CHAOS) {
      const human = isHumanSide(game.champion);
      const hero = mode === CAREER ? career.hero : chosen[game.champion];
      const reward =
        human || mode === CAREER
          ? earnSkinProgress(
              hero,
              human,
              mode === CAREER ? career.round + 1 : 0,
            )
          : "";
      awardMatch(
        game,
        venue,
        cinematic,
        human,
        reward ? "SKIN DESBLOQUEADA · " + crew[hero].name + " / " + reward : "",
      );
    }
    recordGame();
  }
  if (game.cinema) {
    stinger(game.p[game.cinema.id].kind, game.cinema.t);
    return;
  }
  if (!wait && !previousStop) {
    if (game.wait) {
      sound(440, 42, 0.7, 0.15, "triangle");
      sound(98, 36, 0.84, 0.12);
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
  if (mode === CAREER) {
    if (wait === 1) openCareerRound(game, career.stats);
    else if (!wait && !previousStop) applyTraining(game, career.stats);
  }
  if (wait && !game.wait) {
    if (mode === 2 && randomCupStage) drawCupStage();
    if (game.cupTelemetry) game.cupTelemetry.venue = venue;
    resetShow();
    intro = 75;
    clear();
  }
}
const hudBarStarts = [18, 365];
const hudHealthDividers = new Path2D();
for (const x of hudBarStarts)
  for (let j = 1; j < 10; j++)
    hudHealthDividers.rect(Math.round(x + 25.7 * j), 28, 1, 12);

function hud() {
  rect(0, 0, 640, 56, "#110f20e8");
  game.p.forEach((p, i) => {
    const x = hudBarStarts[i],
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
    for (let j = 0; j < game.winsNeeded; j++)
      rect(x + 180 + j * 12, 12, 8, 8, game.wins[i] > j ? gold : "#605870");
    text(String(p.hp), x + 257, 22, 13, paper, "right");
    rect(x, 28, 257, 12, "#483748");
    const w = (257 * p.hp) / 1000;
    healthTrail(i, x, p.hp);
    rect(x + (i ? 257 - w : 0), 28, w, 12, col);
    rect(x + (i ? 257 - w : 0), 28, w, 3, "#ffffff88");
    rect(x, 44, 257, 3, "#474054");
    rect(x + (i ? 257 - 2.57 * p.power : 0), 44, 2.57 * p.power, 3, gold);
  });
  c.fillStyle = "#17142380";
  c.fill(hudHealthDividers);
  text(String(Math.ceil(game.left / 60)).padStart(2, "0"), 320, 34, 32, gold);
  text("ROUND " + game.round, 320, 48, 10);
}
const skinInfoUntil = [0, 0, 0, 0];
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
    const goal = skinGoal(i);
    rect(x + 112, 98, 34, 16, "#171327");
    text(
      unlockedSkins(i) + "/" + skinCount(i),
      x + 129,
      110,
      10,
      goal ? paper : gold,
    );
    if (goal && clock < skinInfoUntil[i]) {
      rect(x + 3, 139, 144, 55, "#100e22f5");
      text(goal.name, mid, 153, 12, gold);
      text(goal.wins + " victorias", mid, 170, 11, paper);
      if (goal.dates)
        text("o " + goal.dates + " en Carrera", mid, 185, 10, color);
    }
    rect(x + 114, 157, 34, 31, color);
    text("VER", x + 131, 170, 11, ink);
    text("FICHA", x + 131, 182, 10, ink);
    rect(x, 194, 150, 24, color);
    text(name, mid, 212, 19, ink);
    text(alias, mid, 232, 10, color);
    lines.forEach((s, j) => text(s, mid, 248 + 12 * j, 10, paper));
    const selected = chosen.flatMap((kind, slot) =>
      kind === i ? [mode === 1 && slot ? "IA" : "J" + (slot + 1)] : [],
    );
    if (selected.length) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.strokeRect(x + 1, 94, 148, 192);
      rect(x + 3, 98, selected.length * 26, 17, color);
      text(selected.join("+"), x + 3 + selected.length * 13, 111, 12, ink);
    }
    rect(x + 5, 265, 140, 19, "#382e52");
    text(
      unlockedSkins(i) === 0
        ? "SKINS · CÓMO GANAR"
        : "‹ SKIN: " + skinLabel(i) + " ›",
      mid,
      279,
      skinLabel(i).length > 9 ? 9 : 11,
      gold,
    );
  });
  rect(0, 290, 640, 70, ink);
  picks.forEach((pick, i) => {
    const a = styles[pick].heavy;
    text(
      (i
        ? mode === 1
          ? "CPU"
          : mode === 3
            ? "RIVAL"
            : "J2  ← →"
        : "J1  A D") +
        "  ·  " +
        styles[pick].name,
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
  text(mode === 1 ? "VER RECORRIDO ›" : "ENTER  ▶  PELEAR", 320, 318, 15, ink);
  text(
    "V / Y · FICHA   E / P · ESTILO   " +
      (mode === 1
        ? "ARCADE · " + levelNames[arcadeLevel]
        : mode === 3
          ? "ENTRENAMIENTO"
          : mode === CHAOS
            ? "CAOS · ESC PARA CAMBIAR REGLAS"
            : practice
              ? "B · PRÁCTICA 100%"
              : "B · PROBAR DEFINITIVAS") +
      "     M · " +
      (muted ? "SIN SONIDO" : "SONIDO"),
    320,
    347,
    11,
  );
}
const pickupLabels = {
  burger: "Hamburguesa · +90 vida",
  fries: "Papas · Velocidad ×1,5",
  mic: "Micrófono · +36 energía",
};
function pickupStatus() {
  const d = game.drops;
  if (d?.item) return pickupLabels[d.item.kind] + " · Pasá por encima";
  if (d?.effect)
    return (
      "J" +
      (d.effect.side + 1) +
      " · " +
      pickupLabels[d.effect.kind] +
      " · " +
      Math.ceil(d.effect.left / 60) +
      " s"
    );
  return "";
}
function paintPickup() {
  const item = game.drops?.item;
  if (!item) return;
  const x = item.x;
  const y =
    289 + (prefs.motion ? 0 : Math.round(2 * Math.sin(game.frame / 10)));
  rect(x - 15, 309, 30, 3, ink);
  rect(x - 10, 309, 20, 2, gold);
  rect(x - 14, y - 14, 28, 28, ink);
  rect(x - 12, y - 12, 24, 24, "#432856");
  const pixel = (dx: number, dy: number, w: number, h: number, color: string) =>
    rect(x + dx, y + dy, w, h, color);
  if (item.kind === "burger") {
    pixel(-6, -8, 12, 2, gold);
    pixel(-9, -6, 18, 5, "#ffad47");
    pixel(-9, -1, 18, 2, "#89e253");
    pixel(-9, 1, 18, 4, "#933c28");
    pixel(-9, 5, 18, 3, gold);
    pixel(-3, -6, 2, 2, paper);
    pixel(3, -5, 2, 2, paper);
  } else if (item.kind === "fries") {
    for (let i = 0; i < 5; i++)
      pixel(-9 + i * 4, -8 - (i % 2) * 2, 3, 12, gold);
    pixel(-9, -1, 19, 6, "#f04552");
    pixel(-7, 5, 15, 4, "#e52b44");
    pixel(-3, 1, 6, 4, gold);
  } else {
    for (let i = 0; i < 6; i++) pixel(-9 + i * 2, 6 - i * 2, 4, 4, "#78daff");
    pixel(-2, -9, 10, 10, paper);
    pixel(0, -7, 6, 6, "#8584b2");
    pixel(2, -7, 2, 2, paper);
  }
}
function paint() {
  if (!cover.hidden) return;
  if (!panel.hidden) return;
  const locked = (!ready && !paused && game.champion < 0) || resultLocked();
  if (nav.dataset.locked !== String(locked)) {
    nav.dataset.locked = String(locked);
    nav.querySelectorAll("button").forEach((b) => (b.disabled = locked));
  }
  if (profile.id >= 0) {
    profile.paint(clock);
    return;
  }
  const live = !ready && !presentation && game.champion < 0;
  const sceneTime = prefs.motion ? 0 : clock;
  if (!game.cinema || paused) {
    c.save();
    if (live) camera();
    arena(
      scene,
      sceneTime,
      venue,
      chosen,
      live && game.wait > 0 && game.result.startsWith("K.O."),
      live ? game.round : 1,
      live && !prefs.motion ? game.wait : 0,
    );
    if (live && chosen.includes(0))
      ninaAtRingside(prefs.motion ? 0 : game.elapsed);
    if (live)
      spectators(
        prefs.motion ? 0 : game.elapsed,
        venue,
        chosen.includes(1),
        !prefs.motion && game.wait && game.result.startsWith("K.O.")
          ? 109 - game.wait
          : 0,
      );
    c.restore();
  }
  const win = game.champion;
  const loading = !ready && win < 0 && !paused ? fighterStatus(chosen) : "";
  const cupIntro = mode === 2 && presentation && !paused ? cup?.preview : null;
  const statusLabel = paused
    ? "Pausa"
    : ready
      ? (routeOpen ? "Recorrido" : "Inicio") +
        (mode === 1 ? " · CPU " + levelNames[arcadeLevel] : "")
      : win >= 0
        ? "Ganó J" + (win + 1) + (resultLocked() ? " · Soltá los botones" : "")
        : presentation
          ? cupIntro
            ? [
                cupIntro.title,
                cupIntro.stakes,
                cupIntro.progress,
                "AL MEJOR DE " + cupIntro.bestOf,
                ...cupIntro.badges,
              ].join(" · ")
            : venues[venue].name
          : loading || (intro ? "Preparación · Round " + game.round : game.result || "Combate");
  const label =
    (mode === CHAOS && !ready && pickupStatus() ? pickupStatus() + " · " : "") +
    (game.cinema && !paused
      ? titles[game.p[game.cinema.id].kind]
      : statusLabel) +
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
    (mode === CHAOS
      ? " · Caos · " +
        (chaosLabel(ready ? chaosRules : game.active) || "Reglas normales")
      : "") +
    (practice ? " · Práctica" : "") +
    " · J1 " +
    crew[chosen[0]].name +
    " · J2 " +
    crew[chosen[1]].name +
    " · " +
    venues[venue].name +
    (mode === CAREER
      ? " · Carrera " +
        (career.round + 1) +
        "/4 · Foco " +
        career.stats[0] +
        " · Energía " +
        game.p[0].power +
        "%"
      : mode === 1
        ? " · Arcade " + (ladder + 1) + "/3"
        : mode === 3
          ? " · Entrenamiento " +
            (boxes ? "Áreas" : "") +
            " Daño " +
            game.stats[0].damage
          : "");
  const spoken =
    label +
    (mode === 2 && !ready && !presentation
      ? " · Round " + game.round + " · Escenario " + venues[venue].name
      : "") +
    [0, 1]
      .map((i) =>
        calls[i] ? " · " + crew[chosen[i]].name + ": " + tauntLine(i) : "",
      )
      .join("");
  if (screen.getAttribute("aria-label") !== spoken)
    screen.setAttribute("aria-label", spoken);
  if (ready) {
    if (routeOpen)
      arcadeRoute(chosen[0], venue, levelNames[arcadeLevel], picks[0]);
    else roster();
    return;
  }
  if (presentation && !paused) {
    versus(chosen, presentation, matchIndex, venue, cupIntro);
    curtain(presentation - 228, gold);
    return;
  }
  if (loading) {
    rect(0, 130, 640, 96, ink);
    text(loading.toUpperCase(), 320, 175, 24, gold);
    text(
      loading === "Cargando"
        ? "Preparando a los luchadores…"
        : "Recargá la página para volver a intentar",
      320,
      200,
      13,
    );
    return;
  }
  if (win >= 0) {
    summary(
      game,
      mode === CAREER ? [0, 0] : picks,
      matchIndex,
      prefs.motion ? 54 : clock - resultStart,
    );
    if (mode !== 0) modeResult();
    else text(practice ? "B · PRÁCTICA" : "B · NORMAL", 540, 337, 11, gold);
    if (resultLocked()) {
      rect(0, 292, 640, 68, ink);
      const elapsed = clock - resultStart;
      text(
        elapsed < 90 ? "FIN DE LA PELEA" : "SOLTÁ LOS BOTONES",
        320,
        320,
        15,
        gold,
      );
      rect(220, 334, 200, 3, "#393354");
      rect(220, 334, 200 * Math.min(1, elapsed / 90), 3, gold);
    }
    return;
  }
  if (game.cinema && !paused) {
    finisher(
      game,
      !!prefs.motion || !!prefs.flashes,
      finalDamage(game.cinema.id),
    );
    return;
  }
  c.save();
  if (live) camera();
  if (!prefs.motion && prefs.shake && game.stop && !paused)
    c.translate((clock % 2 ? 1 : -1) * prefs.shake, 0);
  streaks(game);
  game.p.forEach((p, i) => {
    const scale = game.scale ?? 1;
    if (scale !== 1) {
      c.save();
      c.translate(
        Math.round(p.x) * (1 - scale),
        (311 - Math.round(p.y)) * (1 - scale),
      );
      c.scale(scale, scale);
    }
    draw(prefs.flashes ? { ...p, flash: 0 } : p, i, game.frame);
    if (scale !== 1) c.restore();
  });
  paintPickup();
  sparks();
  effects(game, !!prefs.flashes, !!prefs.motion);
  c.restore();
  if (mode === 3 && !paused) trainingHud();
  hud();
  statusBars(game);
  if (!paused) impactBadges();
  paintTaunts();
  c.save();
  if (live) camera();
  if (chosen[0] === chosen[1])
    game.p.forEach((p, i) => {
      const y = Math.max(86, 150 - p.y);
      rect(p.x - 12, y - 12, 24, 15, i ? gold : paper);
      text(i ? "J2" : "J1", p.x, y, 11, ink);
    });
  c.restore();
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
    roundCard(title, game.result ? 0 : intro);
    if (intro) curtain(intro - 67, gold);
  }
  if (paused) {
    rect(0, 70, 640, 275, "#100e20f2");
    text("PAUSA  /  MOVIMIENTOS", 320, 108, 20, gold);
    game.p.forEach(({ kind }, side) => {
      const x = side ? 473 : 167,
        labels = mappedLabels(side),
        key = labels[5],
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
      text(labels[6] + "  ·  " + titles[kind], x, 254, 12, gold);
      text(labels.slice(0, 3).join(" › "), x, 276, 12, paper);
    });
    rect(224, 287, 192, 29, gold);
    text("ENTER  ▶  SEGUIR", 320, 307, 14, ink);
    text(
      "Atrás: guardia   ·   Abajo + atrás: cubrir bajos   ·   Start o toque: seguir",
      320,
      334,
      11,
      paper,
    );
  }
  rect(0, 345, 640, 15, ink);
  text(
    (paused
      ? "C · CAMBIAR SELECCIÓN"
      : mode === 3
        ? trainingTargets[dummy] +
          " · VIDA " +
          (infinite ? "∞" : "NORMAL") +
          " · ENERGÍA " +
          (energy ? "∞" : "NORMAL") +
          " · ÁREAS " +
          (boxes ? "SÍ" : "NO")
        : mode === CHAOS
          ? pickupStatus() ||
            (chaosLabel(game.active).length > 70
              ? "CAOS · " +
                chaosLabel(game.active).split(" + ").length +
                " REGLAS"
              : chaosLabel(game.active)) ||
            venues[venue].name
          : venues[venue].name +
            "  /  " +
            (live && game.round > 1
              ? variantNames[venue]
              : venues[venue].subtitle)) +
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
