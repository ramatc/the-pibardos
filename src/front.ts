export function createFront(
  cover: HTMLElement,
  choose: (id: number) => void,
  play: (level: number) => void,
) {
  const home = cover.querySelector<HTMLElement>("#homeMenu")!;
  const levels = cover.querySelector<HTMLElement>("#difficulty")!;
  const modesList = Array.from(home.querySelectorAll("button"));
  const cards = Array.from(
    levels.querySelectorAll<HTMLButtonElement>("[data-level]"),
  );
  const start = cover.querySelector<HTMLButtonElement>("#pressStart")!;
  const last = cover.querySelector<HTMLButtonElement>("#lastMode")!;
  const toggle = cover.querySelector<HTMLButtonElement>("#introToggle")!;
  const summary = cover.querySelector<HTMLElement>("#modeSummary")!;
  const descriptions: Record<string, string> = {
    0: "Dos jugadores · Una pelea",
    1: "Tres rivales · Una leyenda",
    2: "Semifinales, bronce y final",
    3: "Entrená tus golpes y combos",
    4: "Medallas, figuritas e historial",
    5: "Audio, pantalla y controles",
    6: "Entrená y peleá por el barrio",
    7: "Dos jugadores · Cambiá las reglas del combate",
  };
  const introKey = "pibardos.intro.v1";
  const lastKey = "pibardos.lastMode.v1";
  function read(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function save(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      toggle.title = "El navegador no permite guardar preferencias";
    }
  }
  function introPreference(enabled: boolean) {
    cover.dataset.intro = enabled ? "on" : "off";
    toggle.textContent = enabled ? "Intro: sí" : "Intro: no";
    toggle.setAttribute("aria-pressed", String(enabled));
  }
  introPreference(read(introKey) !== "off");
  toggle.onclick = () => {
    introPreference(cover.dataset.intro !== "on");
    save(introKey, cover.dataset.intro!);
    toggle.blur();
  };
  function displayLast(id: string | null) {
    const target = modesList.find((b) => b.dataset.home === id);
    last.hidden = !target || id === "4" || id === "5";
    if (target && !last.hidden) {
      last.textContent =
        "Último: " + target.textContent!.trim() + "  ·  R / RB";
      last.onclick = () => {
        last.blur();
        target.click();
      };
    }
  }
  displayLast(read(lastKey));
  let modeIndex = 0,
    levelIndex = 1;
  function select(index: number) {
    const list = levels.hidden ? modesList : cards;
    const i = (index + list.length) % list.length;
    if (levels.hidden) {
      modeIndex = i;
      const button = modesList[i];
      summary.textContent = descriptions[button.dataset.home!];
      start.setAttribute(
        "aria-label",
        "Presioná Start: " + button.textContent!.trim(),
      );
    } else levelIndex = i;
    list.forEach((b, j) => {
      b.dataset.active = String(i === j);
      b.setAttribute("aria-pressed", String(i === j));
    });
  }
  function show(difficulty = false) {
    cover.hidden = false;
    home.hidden = difficulty;
    levels.hidden = !difficulty;
    cover.querySelector<HTMLButtonElement>("#theme")!.hidden = difficulty;
    select(difficulty ? levelIndex : modeIndex);
  }
  for (const list of [modesList, cards])
    list.forEach((b, i) => {
      b.onpointerenter = () => select(i);
      b.onfocus = () => select(i);
      b.onclick = () => {
        b.blur();
        select(i);
        if (list === cards) play(i);
        else choose(Number(b.dataset.home));
      };
    });
  cover.querySelector<HTMLButtonElement>("#backHome")!.onclick = () => show();
  start.onclick = () => {
    start.blur();
    modesList[modeIndex].click();
  };
  select(0);
  return {
    remember(id: number) {
      displayLast(String(id));
      save(lastKey, String(id));
    },
    replayMode() {
      if (levels.hidden && !last.hidden) last.click();
    },
    show,
    difficulty: () => !levels.hidden,
    move: (delta: number) =>
      select((levels.hidden ? modeIndex : levelIndex) + delta),
    confirm: () =>
      (levels.hidden ? modesList[modeIndex] : cards[levelIndex]).click(),
  };
}
import { rect, text, ink, gold, paper } from "./stage.ts";
import { crew, panels } from "./roster.ts";
import { portrait } from "./larrap.ts";
import { venues } from "./venues.ts";
import { styles } from "./core.ts";
import { skinLabel } from "./skins.ts";
import { mappedLabels } from "./club.ts";

export function arcadeRoute(
  hero: number,
  start: number,
  level: string,
  style: number,
) {
  rect(0, 0, 640, 360, "#0b071cf2");
  const face = (id: number, x: number, y: number, size: number) =>
    portrait(panels[id >> 1], id % 2, x, y, size);
  const accent = crew[hero].color;
  text("LA RUTA DEL BARRIO", 320, 35, 26, gold);
  text(
    "ARCADE  /  CPU " + level + "    ·    AL MEJOR DE TRES ROUNDS",
    320,
    56,
    11,
    paper,
  );
  rect(24, 74, 266, 205, "#251b39");
  rect(24, 74, 266, 4, accent);
  face(hero, 36, 90, 86);
  text("J1  /  " + skinLabel(hero), 133, 106, 10, accent, "left");
  text(crew[hero].name, 133, 136, 22, paper, "left");
  text(styles[style].name, 133, 157, 12, accent, "left");
  const keys = mappedLabels(0),
    pad = mappedLabels(2);
  text("COMBO  /  LIGERO › MEDIO › FUERTE", 157, 202, 11, gold);
  text(
    keys.slice(0, 3).join(" › ") + "  /  " + pad.slice(0, 3).join(" › "),
    157,
    230,
    14,
  );
  text(
    "Especial: " +
      keys[5] +
      " / " +
      pad[5] +
      "   ·   Súper: " +
      keys[6] +
      " / " +
      pad[6],
    157,
    259,
    11,
  );
  for (let n = 0; n < 3; n++) {
    const id = (hero + n + 1) % 4,
      y = 74 + 70 * n,
      tone = n === 0 ? gold : crew[id].color;
    rect(307, y, 309, 65, n ? "#251b39" : "#462939");
    rect(307, y, 4, 65, tone);
    face(id, 317, y + 4, 57);
    text(
      (n === 2 ? "FINAL" : "PELEA 0" + (n + 1)) +
        "  /  " +
        venues[(start + n) % venues.length].name,
      387,
      y + 22,
      11,
      tone,
      "left",
    );
    text(crew[id].name, 387, y + 48, 19, paper, "left");
  }
  rect(204, 296, 232, 36, gold);
  text("ENTER  ▶  A PELEAR", 320, 320, 17, ink);
  text("‹ VOLVER", 89, 319, 13);
  text("Atrás: cubrirte   ·   Abajo + atrás: guardia baja", 320, 349, 11);
}
