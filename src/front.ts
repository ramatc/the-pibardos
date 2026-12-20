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
  let modeIndex = 0,
    levelIndex = 1;
  function select(index: number) {
    const list = levels.hidden ? modesList : cards;
    const i = (index + list.length) % list.length;
    if (levels.hidden) modeIndex = i;
    else levelIndex = i;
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
  return {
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
