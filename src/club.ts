import { friesChallenge, friesPortrait } from "./fries.ts";
import { bugChallenge, bugPortrait } from "./bug.ts";
import { megaChallenge, megaPortrait } from "./mega.ts";
import { voiceChannel } from "./voices.ts";
import { ninaTribute, petPortrait } from "./mascots.ts";
import { crew, panels } from "./roster.ts";
import { panelPortrait, skinGoal, skinCount, unlockedSkins } from "./skins.ts";

import { createCup, cupGameReport, leagueFixtures, summarizeCupSession } from "./cup.ts";
import { venues } from "./venues.ts";
import { mix } from "./audio.ts";
import {
  friesIndex,
  chiquiIndex,
  bugIndex,
  codeReviewIndex,
  megaIndex,
  collectCards,
  stickers,
  stickerInfo,
  ownsSticker,
  type Album,
} from "./album.ts";
import type { Match } from "./core.ts";
export const panel = document.querySelector<HTMLElement>("#panel")!;
export const hint = document.querySelector<HTMLElement>("#hint")!;
export const nav = document.querySelector("nav")!;
export const modes = [
  "Versus",
  "Arcade",
  "Pibardolimpiadas",
  "Entrenamiento",
  "Salón de la Fama",
  "Opciones",
  "Carrera",
  "Modo Caos",
];
nav.innerHTML = modes
  .map(
    (name, i) =>
      `<button data-mode="${i}" aria-current="${i === 0}">${name}</button>`,
  )
  .join("");
export const prefs = {
  level: 1,
  shake: 0,
  motion: 0,
  flashes: 0,
  volume: 80,
  music: 80,
  fx: 90,
  voices: 80,
  subtitles: 1,
  device: 0,
  deadzone: 35,
  sensitivity: 50,
};
type Preference = keyof typeof prefs;
const recent: string[] = [];
let storageOK = true;
try {
  const saved = JSON.parse(localStorage.getItem("pibardos.options.v1") || "{}");
  for (const k of Object.keys(prefs) as Preference[]) {
    const v = saved[k];
    if (Number.isInteger(v) && v >= 0 && v <= limit(k)) prefs[k] = v;
  }
  const past = JSON.parse(localStorage.getItem("pibardos.matches.v1") || "[]");
  if (Array.isArray(past))
    recent.push(...past.filter((v) => typeof v === "string").slice(0, 100));
} catch {
  storageOK = false;
}
function limit(k: Preference) {
  return [
    "music",
    "fx",
    "voices",
    "volume",
    "sensitivity",
    "deadzone",
  ].includes(k)
    ? 100
    : ["level", "shake", "device"].includes(k)
      ? 2
      : 1;
}
function applyMix() {
  mix.master = prefs.volume / 100;
  mix.music = prefs.music / 100;
  mix.effects = prefs.fx / 100;
}
applyMix();
function persist(key: string, value: unknown) {
  try {
    localStorage.setItem("pibardos." + key + ".v1", JSON.stringify(value));
  } catch {
    storageOK = false;
  }
}
export function saveResult(line: string) {
  recent.unshift(new Date().toLocaleDateString("es-AR") + "  ·  " + line);
  recent.length = Math.min(100, recent.length);
  persist("matches", recent);
}
function selectList(labels: string[], selected: number) {
  return labels
    .map(
      (v, i) =>
        `<option value="${i}" ${i === selected ? "selected" : ""}>${v}</option>`,
    )
    .join("");
}
const actions = [
  "Ligero",
  "Medio",
  "Fuerte",
  "Dash",
  "Agarre",
  "Especial",
  "Definitiva",
  "Provocar",
];
const buttonsByDevice = [
  ["F", "G", "H", "R", "T", "E", "Y", "Q"],
  ["U", "I", "O", "J", "K", "P", "L", "Shift derecho"],
  ["A", "X", "Y", "LB", "RB", "B", "RT", "LT"],
];
const defaults = () => buttonsByDevice.map((row) => row.map((_, i) => i));
let assignments = defaults();
try {
  const saved = JSON.parse(
    localStorage.getItem("pibardos.bindings.v1") || "null",
  );
  if (
    Array.isArray(saved) &&
    saved.length === 3 &&
    saved.every(
      (row) =>
        Array.isArray(row) &&
        row.length === actions.length &&
        actions.every((_, i) => row.includes(i)),
    )
  )
    assignments = saved;
} catch {
  storageOK = false;
}
export function combatButton(action: number) {
  return [0, 2, 3, 4, 5, 1, 7, 6][assignments[2][action]];
}
const keyCodes = buttonsByDevice
  .slice(0, 2)
  .map((row) =>
    row.map((label) => (label.length === 1 ? "Key" + label : "ShiftRight")),
  );
export function combatKey(code: string) {
  for (const [side, row] of keyCodes.entries()) {
    const physical = row.indexOf(code);
    if (physical >= 0) return row[assignments[side].indexOf(physical)];
  }
  return code;
}
export function mappedLabels(device: number) {
  return assignments[device].map((i) => buttonsByDevice[device][i]);
}
function refreshKeys() {
  document.querySelectorAll("main > section > b").forEach((line, i) => {
    const row = mappedLabels(i);
    const labels = [row.slice(0, 3).join(" "), ...row.slice(3, 6)];
    line.querySelectorAll("kbd").forEach((el, j) => {
      if (j) el.textContent = labels[j - 1];
    });
  });
  document.querySelector("#ultKeys")!.textContent = [0, 1]
    .map((i) => mappedLabels(i)[6])
    .join(" / ");
  document.querySelector("#callKeys")!.textContent = [0, 1]
    .map((i) => mappedLabels(i)[7])
    .join(" / ");
}
refreshKeys();
function bindingPanel() {
  panel.innerHTML = `<h1>Controles de pelea</h1>
  <p>Elegí un botón para intercambiar dos acciones. El movimiento, los menús y los controles táctiles no cambian.</p>
  <div class="grid bindings">${["Teclado J1", "Teclado J2", "Mandos"]
    .map(
      (name, d) =>
        `<div><h2>${name}</h2>${actions.map((action, i) => `<label>${action}<select aria-label="${name} · ${action}" id="bind${d}-${i}">${selectList(buttonsByDevice[d], assignments[d][i])}</select></label>`).join("")}</div>`,
    )
    .join("")}</div>
  <p role="status"></p><button id="resetBindings">Restablecer controles</button> <button id="backBindings" class="primary">Volver a opciones</button>`;
  const fields = panel.querySelectorAll<HTMLSelectElement>("select");
  function save() {
    persist("bindings", assignments);
    fields.forEach(
      (el, n) =>
        (el.selectedIndex =
          assignments[Math.floor(n / actions.length)][n % actions.length]),
    );
    refreshKeys();
    panel.querySelector('[role="status"]')!.textContent = storageOK
      ? "Controles guardados"
      : "Solo durante esta sesión";
  }
  fields.forEach(
    (el, n) =>
      (el.onchange = () => {
        const row = assignments[Math.floor(n / actions.length)],
          i = n % actions.length,
          j = row.indexOf(el.selectedIndex);
        [row[i], row[j]] = [row[j], row[i]];
        save();
      }),
  );
  panel.querySelector<HTMLButtonElement>("#resetBindings")!.onclick = () => {
    assignments = defaults();
    save();
  };
  panel.querySelector<HTMLButtonElement>("#backBindings")!.onclick = () => {
    options();
    panel.querySelector<HTMLButtonElement>("#bindings")!.focus();
  };
  fields[0].focus();
}
export function options() {
  const pad = mappedLabels(2);
  const labels: Record<Preference, string> = {
    volume: "General",
    music: "Música",
    fx: "Efectos",
    voices: "Voces",
    subtitles: "Subtítulos de voz",
    level: "CPU",
    shake: "Sacudida",
    device: "Controles",
    deadzone: "Zona muerta",
    sensitivity: "Sensibilidad",
    motion: "Reducir movimiento",
    flashes: "Reducir destellos",
  };
  panel.innerHTML =
    `<h1>Opciones</h1><div class="grid">` +
    (Object.keys(labels) as Preference[])
      .map((k) => {
        const choices =
          k === "level"
            ? ["Fácil", "Normal", "Difícil"]
            : k === "device"
              ? ["Teclado + mandos", "Mando 1 → J2", "Solo teclado"]
              : ["No", "Suave", "Fuerte"];
        const field =
          limit(k) === 2
            ? `<select id="${k}">${selectList(choices, prefs[k])}</select>`
            : limit(k) === 1
              ? `<input id="${k}" type="checkbox" ${prefs[k] ? "checked" : ""}>`
              : `<input id="${k}" type="range" value="${prefs[k]}">`;
        return `<label>${labels[k]}${field}</label>`;
      })
      .join("") +
    `</div><p id="voiceStatus">${voiceChannel.available ? "Voces disponibles · Los subtítulos funcionan también sin sonido." : "Sin voces grabadas · Se mantienen la música y los efectos."}</p><p>Menú · LT / RT modo, cruceta navegar, A aceptar, B volver. Selección · LB / RB escenario, X estilo.</p><p>Pelea · Cruceta o stick para moverte. ${pad.slice(0, 3).join(" / ")} golpes, ${pad[5]} especial, ${pad[3]} dash, ${pad[4]} agarre, ${pad[6]} definitiva, Start pausa. Provocar · ${[0, 1, 2].map((i) => mappedLabels(i)[7]).join(" / ")}.</p><button id="full">Pantalla completa</button> <button id="cast">Ver créditos</button> <button id="bindings">Personalizar controles</button> <span id="save"></span>`;
  panel.querySelector<HTMLButtonElement>("#bindings")!.onclick = bindingPanel;
  panel.querySelector<HTMLButtonElement>("#cast")!.onclick = () => {
    panel.scrollTop = 0;
    panel.innerHTML = `<div id="credits"><h2>THE PIBARDOS / FIGHT CLUB</h2><h1>Créditos</h1></div>`;
    const cast = panel.querySelector<HTMLElement>("#credits")!;
    faces(
      [0, 1, 2, 3],
      crew.map((p) => p.alias),
      false,
      cast,
    );
    cast.insertAdjacentHTML(
      "beforeend",
      `<h2>De Larrap a Gesell</h2>
      <p>Cuatro amigos, una rivalidad que empezó en el colegio y una revancha que nunca termina.</p>
      <p>Mataderos · Liniers · Barrio Naón<br>Con Nano, Chiqui y Biggie</p>
      <button class="primary">Volver a opciones</button>`,
    );
    const back = cast.querySelector("button")!;
    back.onclick = () => {
      options();
      panel.querySelector<HTMLButtonElement>("#cast")!.focus();
    };
    back.focus({ preventScroll: true });
  };
  const status = () =>
    (panel.querySelector("#save")!.textContent = storageOK
      ? "Preferencias locales"
      : "Solo durante esta sesión");
  status();
  panel
    .querySelectorAll<HTMLInputElement | HTMLSelectElement>("input,select")
    .forEach(
      (el) =>
        (el.oninput = () => {
          prefs[el.id as Preference] =
            el instanceof HTMLInputElement && el.type === "checkbox"
              ? Number(el.checked)
              : Number(el.value);
          applyMix();
          persist("options", prefs);
          status();
        }),
    );
  panel.querySelector<HTMLButtonElement>("#full")!.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      panel.querySelector("#save")!.textContent =
        "Pantalla completa no disponible";
    }
  };
}
function faces(
  ids: number[],
  medals: string[],
  animate = false,
  target: HTMLElement = panel,
) {
  const row = document.createElement("div");
  row.className =
    (animate ? "faces standings" : "faces") +
    (animate && !prefs.motion ? " rise" : "");
  ids.forEach((id, i) => {
    const tile = document.createElement("article"),
      pic = document.createElement("canvas");
    pic.width = pic.height = 108;
    panelPortrait(pic, id, panels[id >> 1]);
    tile.style.color = crew[id].color;
    tile.append(pic, crew[id].name, document.createElement("br"), medals[i]);
    row.append(tile);
  });
  target.append(row);
}
const albumKey = "pibardos.album.v1";
const album: Album = { cards: 0, winners: 0, meals: 0 };
let albumSaved = true;
try {
  const data = JSON.parse(localStorage.getItem(albumKey) || "null");
  if (
    data &&
    [data.cards, data.winners, data.meals].every(
      (v, i) => Number.isInteger(v) && v >= 0 && v <= [127, 15, 10][i],
    )
  )
    Object.assign(album, {
      cards: data.cards,
      winners: data.winners,
      meals: data.meals,
      ...(data.fries === true ? { fries: true } : {}),
      ...(data.bug === true ? { bug: true } : {}),
      ...(data.mega === true ? { mega: true } : {}),
      ...(data.torito === true ? { torito: true } : {}),
      ...(Number.isInteger(data.pets) && data.pets >= 0 && data.pets <= 7
        ? { pets: data.pets }
        : {}),
    });
} catch {
  albumSaved = false;
}

function saveAlbum() {
  try {
    localStorage.setItem(albumKey, JSON.stringify(album));
  } catch {
    albumSaved = false;
  }
}

export function awardMatch(
  match: Match,
  stage: number,
  cinematic: number | undefined,
  human: boolean,
  reward: string,
) {
  const side = match.champion;
  const fresh = collectCards(
    album,
    stage,
    match.p[side].kind,
    match.p[1 - side].kind,
    match.wins[1 - side] === 0,
    cinematic === side && match.p[1 - side].hp === 0,
    human,
  );
  saveAlbum();
  const prizes: string[] = fresh.map((card) => card[0]);
  if (
    (stage === 1 && album.meals === 1) ||
    fresh.includes(stickers[codeReviewIndex])
  )
    prizes.push("Jefe bonus disponible en Salón de la Fama");
  if (fresh.includes(stickers[chiquiIndex]))
    prizes.push("Desafío de las papas en Salón de la Fama");
  if (reward) prizes.unshift(reward);
  if (!prizes.length) return;
  const toast = document.createElement("div");
  toast.className = "unlock";
  toast.setAttribute("role", "status");
  toast.textContent = "★ " + prizes.join(" · ");
  document.body.append(toast);
  setTimeout(() => toast.remove(), 3600);
}
function renderCollection() {
  const count = stickers.filter((_, i) => ownsSticker(album, i)).length;
  const book = document.createElement("section");
  book.className = "album";
  book.innerHTML = `<h2>Figuritas secretas · ${count}/${stickers.length} ${count === stickers.length ? "★ Álbum completo" : ""}</h2>
    <div class="stickers"></div><p>${albumSaved ? "Guardado en este navegador" : "Solo por esta sesión"} · No cuentan las prácticas ni el entrenamiento.</p>`;
  stickers.forEach(([name, hint, detail, stage], i) => {
    const won = ownsSticker(album, i);
    const [rarity, category, story] = stickerInfo[i];
    const card = document.createElement("article");
    const progress =
      i === 1
        ? album.meals + "/10"
        : i === 6
          ? album.winners.toString(2).split("1").length - 1 + "/4"
          : "";
    card.dataset.rarity = rarity;
    card.innerHTML = `<header><b>#${String(i + 1).padStart(2, "0")}</b> ${rarity} · ${won ? "★" : progress || "?"}</header>
      <div class="sticker-art"></div><small>${category}</small>
      <strong>${won ? name : "???"}</strong><span>${won ? story : hint}</span>
      <footer>${won ? detail : "Por descubrir"}</footer>`;
    const art = card.querySelector<HTMLElement>(".sticker-art")!;
    if (won) {
      card.className = "earned";
      const picture = venues[stage].image.cloneNode() as HTMLImageElement;
      picture.alt = "";
      art.append(picture);
      if (i === megaIndex) art.append(megaPortrait());
      if (i === bugIndex) art.append(bugPortrait());
      if (i === friesIndex) art.append(friesPortrait());
      if (category === "Mascotas") art.append(petPortrait(i - 8));
      const cast =
        [[0], [], [1], [3], [0, 2], [0, 1], [0, 1, 2, 3], [2]][i] ?? [];
      for (const id of cast) {
        const portrait = document.createElement("canvas");
        portrait.width = portrait.height = 120;
        panelPortrait(portrait, id, panels[id >> 1]);
        portrait.style.borderColor = crew[id].color;
        art.append(portrait);
      }
    } else art.textContent = "?";
    book.querySelector(".stickers")!.append(card);
  });
  book.prepend(ninaTribute());
  const previous = panel.querySelector(".album");
  if (previous) previous.replaceWith(book);
  else panel.append(book);
}
type RealEdition = {
  id: string;
  disciplinas: { disciplina: string; ganador: string | null }[];
};
const editions: RealEdition[] = JSON.parse("__REAL_EDITIONS__");
const crest = `<svg class="cup-crest" aria-hidden="true" viewBox="0 0 80 84">
<path fill="#130e28" stroke="#ffd461" stroke-width="3" d="M5 5H75V48L63 66L40 81L17 66L5 48Z"/>
<path fill="#ffca43" d="M21 17H59V21H71V34L60 45H53L45 51V58H54V64H26V58H35V51L27 45H20L9 34V21H21ZM21 26H14V32L22 40H25ZM59 26L55 40H58L66 32V26Z" fill-rule="evenodd"/>
<path fill="#fff2bd" d="M25 20H30V35L34 42L27 38Z"/>
<path fill="#221631" d="M40 22L43 29H51L45 34L47 42L40 37L33 42L35 34L29 29H37Z"/>
<path fill="#ff758a" d="M30 68H50L40 75Z"/></svg>`;
function cupTitle(title: string) {
  const flags = crew
    .map((p) => `<i style="background:${p.color}"></i>`)
    .join("");
  return `<header class="cup-banner">${crest}<div><small>THE PIBARDOS / FIGHT CLUB</small><h1>${title}</h1></div><div class="pennants" aria-hidden="true">${flags}</div></header>`;
}
const localResults = new Map<string, number[]>();
function editionResults(edition: RealEdition) {
  const events = edition.disciplinas.slice();
  const optional = !events.some((d) => d.disciplina === "Fight Club");
  if (optional) events.push({ disciplina: "Fight Club", ganador: null });
  const key = "medals." + JSON.stringify([edition.id, events]);
  if (!localResults.has(key)) {
    let scores = events.map((d) =>
      crew.findIndex((p) => p.name === d.ganador?.toUpperCase()),
    );
    try {
      const data = JSON.parse(
        localStorage.getItem("pibardos." + key + ".v1") || "null",
      );
      if (
        Array.isArray(data) &&
        data.length === events.length &&
        data.every((n) => Number.isInteger(n) && n >= -1 && n < crew.length)
      )
        scores = data;
    } catch {
      storageOK = false;
    }
    localResults.set(key, scores);
  }
  const winners = localResults.get(key)!;
  return { events, optional, key, winners };
}
export function realMedals(id: number) {
  return editions.flatMap((edition) => {
    const { events, winners } = editionResults(edition);
    return events.filter((_, i) => winners[i] === id).map((d) => d.disciplina);
  });
}
function medalBoard() {
  const board = document.createElement("section");
  board.id = "medals";
  panel.append(board);
  let edition = editions[editions.length - 1];
  function show(edit = false) {
    const { events, optional, key, winners } = editionResults(edition);
    const total = events.length - Number(optional && winners.at(-1) === -1);
    const medals = crew.map((_, id) => winners.filter((w) => w === id).length);
    const ranking = crew.map((_, i) => i).sort((a, b) => medals[b] - medals[a]);
    board.innerHTML = `<div class="medal-head"><h2>Medallero real · ${winners.filter((n) => n >= 0).length} de ${total}</h2>
    <select aria-label="Edición"></select><button data-edit>Editar resultados</button></div>`;
    const picker = board.querySelector("select")!;
    editions.forEach((e, i) =>
      picker.add(
        new Option("Edición " + e.id, String(i), false, e === edition),
      ),
    );
    picker.disabled = edit;
    picker.onchange = () => {
      edition = editions[Number(picker.value)];
      show();
    };
    const editButton = board.querySelector("button")!;
    if (edit) editButton.remove();
    else editButton.onclick = () => show(true);
    if (!edit)
      faces(
        ranking,
        ranking.map(
          (i) => medals[i] + (medals[i] === 1 ? " medalla" : " medallas"),
        ),
        false,
        board,
      );
    const grid = document.createElement("div");
    grid.className = "events";
    board.append(grid);
    events.forEach(({ disciplina }, i) => {
      if (!edit && i >= total) return;
      const row = document.createElement(edit ? "label" : "div");
      row.textContent = disciplina;
      const id = winners[i];
      if (edit) {
        const select = document.createElement("select");
        select.setAttribute("aria-label", disciplina);
        select.add(
          new Option(
            optional && i === events.length - 1 ? "Sin incluir" : "Pendiente",
            "-1",
          ),
        );
        crew.forEach((p, n) => select.add(new Option(p.name, String(n))));
        select.value = String(id);
        row.append(select);
      } else {
        const name = document.createElement("strong");
        name.textContent = id < 0 ? "Pendiente" : crew[id].name;
        if (id < 0) name.className = "pending";
        else name.style.color = crew[id].color;
        row.append(name);
      }
      grid.append(row);
    });
    if (edit) {
      board.insertAdjacentHTML(
        "beforeend",
        `<p>Solo resultados reales. Fight Club es opcional. Estos cambios no se comparten con otros dispositivos.</p><div class="row"><button class="primary" data-save>Guardar en este navegador</button><button data-cancel>Cancelar</button></div>`,
      );
      board.querySelector<HTMLButtonElement>("[data-cancel]")!.onclick = () =>
        show();
      board.querySelector<HTMLButtonElement>("[data-save]")!.onclick = () => {
        const scores = Array.from(grid.querySelectorAll("select"), (s) =>
          Number(s.value),
        );
        localResults.set(key, scores);
        persist(key, scores);
        show();
        const note = document.createElement("p");
        note.setAttribute("role", "status");
        note.textContent = storageOK
          ? "Medallero guardado en este navegador."
          : "Sin almacenamiento. Cambios solo para esta sesión.";
        board.prepend(note);
      };
    }
  }
  show();
}
export function hall() {
  panel.scrollTop = 0;
  panel.innerHTML = cupTitle("Salón de la Fama");
  panel.append(
    megaChallenge(album.meals > 0, ownsSticker(album, megaIndex), () => {
      album.mega = true;
      saveAlbum();
      renderCollection();
    }),
    bugChallenge(
      ownsSticker(album, codeReviewIndex),
      ownsSticker(album, bugIndex),
      () => {
        album.bug = true;
        saveAlbum();
        renderCollection();
      },
    ),
    friesChallenge(
      ownsSticker(album, chiquiIndex),
      ownsSticker(album, friesIndex),
      () => {
        album.fries = true;
        saveAlbum();
        renderCollection();
      },
    ),
  );
  medalBoard();
  const champions = recent.filter(
    (line) => line.includes("Pibardolimpiadas · ") && line.includes("Oro:"),
  );
  const history = document.createElement("section");
  history.id = "champions";
  history.innerHTML = "<h2>Podios virtuales · Últimos 100 resultados</h2>";
  if (!champions.length) history.append("Todavía no se completaron torneos.");
  for (const line of champions) {
    const result = document.createElement("p");
    result.textContent = line;
    history.append(result);
  }
  panel.append(history);
  const wardrobePanel = document.createElement("div");
  wardrobePanel.id = "wardrobe";
  wardrobePanel.innerHTML = `<h2>Disfraces · ${crew.reduce((n, _, i) => n + unlockedSkins(i), 0)}/${crew.reduce((n, _, i) => n + skinCount(i), 0)}</h2>
  <p>Sumá victorias con cada luchador o completá fechas en una misma temporada de Carrera. No cuentan práctica, entrenamiento ni victorias de la CPU.</p>
  <div class="grid">${crew
    .map(({ name, color }, i) => {
      const goal = skinGoal(i);
      return `<div class="tile" style="border-color:${color}"><b>${name} · ${unlockedSkins(i)}/${skinCount(i)}</b><p>${goal ? `${goal.name} · ${goal.wins} victorias${goal.dates ? " o " + goal.dates + " fechas" : ""}` : "★ Colección completa"}</p></div>`;
    })
    .join("")}</div>`;
  panel.append(wardrobePanel);
  renderCollection();
  panel.insertAdjacentHTML(
    "beforeend",
    "<h2>Historial virtual · Últimos 100 resultados</h2>",
  );
  if (!storageOK) panel.append("Almacenamiento no disponible. ");
  if (!recent.length) panel.append("Todavía no hay resultados.");
  for (const entry of recent) {
    const p = document.createElement("p");
    p.textContent = entry;
    panel.append(p);
  }
}
type Cup = ReturnType<typeof createCup>;
export const seats = [0, 0, 0, 0];
let bronzeEnabled = false;
type SessionCupGame = NonNullable<ReturnType<typeof cupGameReport>>;
const sessionCupGames: SessionCupGame[] = [];
export function recordCupSession(match: Match) {
  const game = cupGameReport(match, Date.now());
  if (game) sessionCupGames.push(game);
}

function leagueSummary(cup: Cup | null) {
  return cup?.league
    ? `<h2>Tabla · Todos contra Todos</h2><div class="grid">${cup.standings
        .map(
          ({ id, wins, margin }, i) =>
            `<div class="tile" data-standing>${i + 1}° · ${crew[id].name} · ${wins} G · ${margin > 0 ? "+" : ""}${margin} rounds</div>`,
        )
        .join("")}</div>`
    : "";
}

function cupSessionSummary() {
  if (!sessionCupGames.length) return "";
  const report = summarizeCupSession(sessionCupGames, venues.findIndex((stage) => stage.name === "EL MC"));
  const score = (game: SessionCupGame) =>
    `${crew[game.pair[0]].name} ${game.score.join("–")} ${crew[game.pair[1]].name}`;
  const date = (game: SessionCupGame) =>
    new Date(game.time).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
  const rows = report.rivalries.map(({ pair: [a, b], games, wins, combo, ko, perfect, latest }) =>
    `<div class="tile" data-rivalry><strong>${crew[a].name} ${wins.join("–")} ${crew[b].name}</strong><br>
    Partidas: ${games} · Victorias: ${wins.join("–")} · Derrotas: ${wins.slice().reverse().join("–")}<br>
    Mayor combo: ${combo.join("–")} · K.O.: ${ko.join("–")} · Perfectos: ${perfect.join("–")}<br>
    Último cruce: ${score(latest)} · ${date(latest)}</div>`
  ).join("");
  const highlight = (
    label: string,
    best: typeof report.usage,
    unit: string,
    name = (id: number) => crew[id].name,
  ) => best
    ? `<li><strong>${label}:</strong> ${best.ids.map(name).join(" / ")} · ${best.value} ${unit}</li>`
    : "";
  const highlights = [
    highlight("Personaje más utilizado", report.usage, "peleas"),
    highlight("Escenario más jugado", report.venue, "rounds", (id) => venues[id].name),
    highlight("Mayor racha", report.streak, "victorias seguidas"),
    highlight("Especialista en remontadas", report.comeback, "rounds de desventaja revertidos"),
    highlight("Definitiva más efectiva", report.ultimate, "de daño en un impacto"),
    highlight("Maestro de los combos", report.combo, "impactos seguidos"),
    highlight("La bestia del barrio", report.ko, "rounds por K.O."),
    highlight("El más tilteado", report.losses, "derrotas"),
    highlight("Rey del bajón", report.mc, "rounds ganados en El Mc"),
  ].join("");
  const recent = report.recent.map((game) =>
    `<li data-cup-result>${score(game)} · ${date(game)}</li>`
  ).join("");
  return `<details><summary>Estadísticas de la sesión</summary><ul data-cup-highlights>${highlights}</ul>
    <h3>Últimos cruces</h3><ul>${recent}</ul></details>
    <details><summary>Rivalidades · torneos de esta sesión</summary><div class="grid">${rows}</div></details>`;
}

function cupTree(cup: Cup | null, order: number[], bronze: boolean) {
  const games = cup?.games ?? [];
  function card(
    label: string,
    index: number,
    slots: (number | undefined)[],
    attr: string,
  ) {
    const game = games[index];
    const current = index === games.length;
    const rows = slots
      .map((id, side) => {
        if (id === undefined)
          return `<div class="cup-slot pending"><b>?</b>Por definir</div>`;
        const hero = crew[id];
        return `<div class="cup-slot ${game?.winner === id ? "won" : ""}" style="--team:${hero.color}"><canvas aria-hidden="true" width="108" height="108" data-fighter="${id}"></canvas>${hero.name}<b>${game?.score[side] ?? "–"}</b></div>`;
      })
      .join("");
    return `<article data-fixture ${attr} class="cup-match ${current ? "active" : game ? "played" : ""}" ${current ? 'aria-current="step"' : ""}><header>${label}<small>${current ? "AHORA" : game ? "FIN" : " "}</small></header>${rows}</article>`;
  }
  const semis = [0, 1].map((i) =>
    card("Semifinal " + (i + 1), i, order.slice(2 * i, 2 * i + 2), "data-semi"),
  );
  const winners = [0, 1].map((i) => games[i]?.winner);
  const losers = [0, 1].map((i) =>
    games[i]?.pair.find((id) => id !== games[i].winner),
  );
  return `<div class="cup-tree" aria-label="Cuadro de eliminación">${semis[0]}${card("★ Final", bronze ? 3 : 2, winners, "data-final")}${semis[1]}${bronze ? card("Bronce", 2, losers, "data-bronze") : ""}</div>`;
}
function cupCeremony(cup: Cup) {
  const ceremony = document.createElement("div");
  ceremony.className = "cup-ceremony";
  ceremony.innerHTML = `<p class="cup-awards-kicker">ENTREGA DE MEDALLAS · ${cup.league ? "TODOS CONTRA TODOS" : "COPA LOCAL"}</p>
    <h2>★ Campeón · ${crew[cup.podium[0]].name} ★</h2>
    <div class="faces cup-awards" aria-label="Podio del torneo"></div>
    <div class="cup-awards-controls"><button type="button" data-replay>Repetir ceremonia</button><button type="button" data-skip>Saltar animación</button></div>`;
  const row = ceremony.querySelector(".cup-awards")!;
  const medals = ["oro", "plata", "bronce"];
  for (const [rank, id] of cup.podium.entries()) {
    const tile = document.createElement("article");
    tile.dataset.medal = medals[rank];
    tile.style.setProperty("--reveal", (2 - rank) * 240 + "ms");
    tile.style.setProperty("--fighter", crew[id].color);
    const pic = document.createElement("canvas");
    pic.width = pic.height = 108;
    pic.setAttribute("aria-hidden", "true");
    panelPortrait(pic, id, panels[id >> 1]);
    tile.innerHTML = `<span class="cup-medal" aria-hidden="true">${rank + 1}</span><strong>${crew[id].name}</strong><small>${medals[rank]}</small>`;
    tile.prepend(pic);
    row.append(tile);
  }
  function play() {
    ceremony.classList.remove("awarding");
    void ceremony.offsetWidth;
    ceremony.classList.add("awarding");
  }
  ceremony.querySelector<HTMLButtonElement>("[data-replay]")!.onclick = play;
  ceremony.querySelector<HTMLButtonElement>("[data-skip]")!.onclick = () =>
    ceremony.classList.remove("awarding");
  panel.append(ceremony);
  if (!prefs.motion && !prefs.flashes) play();
}
export function bracket(
  cup: Cup | null,
  stage: number,
  start: (
    bronze: boolean,
    venue: number,
    league: boolean,
    order: number[],
    bestOf: 3 | 5,
  ) => void,
  reset: () => void,
  league = cup?.league ?? false,
  order = cup?.draw ?? [0, 1, 2, 3],
  bestOf: 3 | 5 = cup?.bestOf ?? 3,
) {
  const done = cup?.games.length ?? 0;
  const bronze = bronzeEnabled;
  panel.scrollTop = 0;
  panel.innerHTML = cupTitle("Pibardolimpiadas");
  if (cup && !cup.next) {
    cupCeremony(cup);
    const line = [
      "En fútbol y carrera ya me vieron. Ahora también en el ring.",
      "Vine por la experiencia. Me llevo la copa y un tema para el próximo disco.",
      "¿Videojuegos? Esa medalla ya tenía dueño. Esta también.",
      "Básquet, fuerza y ahora esto. ¿Me guardan la copa? Tengo un cumple.",
    ][cup.podium[0]];
    panel.insertAdjacentHTML(
      "beforeend",
      `<blockquote class="champion-line">«${line}»</blockquote>`,
    );
    const stats = cup.stats.map(
      (s, i) =>
        `<div class="tile">${crew[i].name} · ${s.wins} G · ${s.damage} daño · combo ${s.best} · ${s.specials} esp.</div>`,
    );
    panel.insertAdjacentHTML(
      "beforeend",
      `<p>Estadísticas individuales</p><div class="grid">${stats.join("")}</div><p><button id="newCup">Nuevo torneo</button></p>`,
    );
    panel.querySelector<HTMLButtonElement>("#newCup")!.onclick = reset;
    if (league) panel.insertAdjacentHTML("beforeend", leagueSummary(cup));
    else mountTree();
    panel.insertAdjacentHTML("beforeend", cupSessionSummary());
    return;
  }
  function mountTree() {
    panel.insertAdjacentHTML("beforeend", cupTree(cup, order, bronze));
    panel
      .querySelectorAll<HTMLCanvasElement>(".cup-tree canvas")
      .forEach((canvas) => {
        const id = Number(canvas.dataset.fighter);
        panelPortrait(canvas, id, panels[id >> 1]);
      });
  }
  function formatValue() {
    const select = panel.querySelector<HTMLSelectElement>("#cupFormat");
    return select
      ? select.value === "5"
        ? (5 as const)
        : (3 as const)
      : bestOf;
  }
  function refresh(nextLeague: boolean, nextOrder = order) {
    bracket(
      cup,
      Number(panel.querySelector<HTMLSelectElement>("#arenaPick")!.value),
      start,
      reset,
      nextLeague,
      nextOrder,
      formatValue(),
    );
  }
  if (!done) {
    panel.insertAdjacentHTML(
      "beforeend",
      `<div class="cup-tools"><label><input id="league" type="checkbox" ${league ? "checked" : ""}>Todos contra Todos</label>${league ? "" : '<button id="shuffleCup">Sortear cruces</button>'}</div>`,
    );
    const toggle = panel.querySelector<HTMLInputElement>("#league")!;
    toggle.onchange = () => refresh(toggle.checked);
    const shuffle = panel.querySelector<HTMLButtonElement>("#shuffleCup");
    if (shuffle)
      shuffle.onclick = () => {
        const next = [...order];
        // Swap across halves to guarantee a different pairing on every draw.
        const a = Math.floor(Math.random() * 2),
          b = 2 + Math.floor(Math.random() * 2);
        [next[a], next[b]] = [next[b], next[a]];
        refresh(false, next);
        panel.querySelector<HTMLButtonElement>("#shuffleCup")?.focus();
      };
  }
  if (league)
    panel.insertAdjacentHTML(
      "beforeend",
      "<p>Una vuelta · 6 peleas · Desempate por diferencia de rounds y luego orden de participantes.</p>",
    );
  if (!league) mountTree();
  else
    panel.insertAdjacentHTML(
      "beforeend",
      `<div class="grid">${leagueFixtures
        .map((pair, i) => {
          const played = cup?.games[i];
          const title = "Fecha " + (1 + Math.floor(i / 2));
          const names = pair.map((id) => crew[id].name).join("  vs  ");
          return `<div data-fixture class="tile ${i === done ? "active" : ""}"><strong>${title}</strong><p>${names || "Por definir"} ${played ? " · " + played.score.join("–") + " → " + crew[played.winner].name : ""}</p></div>`;
        })
        .join("")}</div>`,
    );
  panel.insertAdjacentHTML(
    "beforeend",
    `<div class="cup-controls"><h2>Participantes · el primer nombre usa J1</h2>
 <div class="grid">${crew.map((p, i) => `<label style="color:${p.color}">${p.name}<select data-seat="${i}">${selectList(["Teclado", "CPU", "Mando 1", "Mando 2"], seats[i])}</select></label>`).join("")}</div>
 <p class="row"><button id="auto">Todos CPU</button>${done || league ? "" : '<label><input id="bronze" type="checkbox">Tercer puesto</label>'}${done ? `<span class="cup-format">Mejor de ${bestOf}</span>` : `<select id="cupFormat" aria-label="Formato del torneo"><option value="3">Mejor de 3</option><option value="5" ${bestOf === 5 ? "selected" : ""}>Mejor de 5</option></select>`}<select id="arenaPick" aria-label="Escenario">${selectList(
   [...venues.map((v) => v.name), "Azar por round"],
   stage,
 )}</select><button class="primary" id="playCup">Pelear</button></p><span id="warning"></span></div>`,
  );
  const check = panel.querySelector<HTMLInputElement>("#bronze");
  if (league || !done)
    panel.insertAdjacentHTML("beforeend", leagueSummary(cup));
  panel.insertAdjacentHTML("beforeend", cupSessionSummary());
  if (check) {
    check.checked = bronzeEnabled;
    check.onchange = () => {
      bronzeEnabled = check.checked;
      refresh(false);
    };
  }
  const controls = panel.querySelectorAll<HTMLSelectElement>("[data-seat]");
  controls.forEach(
    (el, i) => (el.onchange = () => (seats[i] = Number(el.value))),
  );
  panel.querySelector<HTMLButtonElement>("#auto")!.onclick = () =>
    controls.forEach((el, i) => {
      el.value = "1";
      seats[i] = 1;
    });
  panel.querySelector<HTMLButtonElement>("#playCup")!.onclick = () => {
    const [a, b] = done ? cup!.next! : league ? leagueFixtures[0] : order;
    if (seats[a] >= 2 && seats[a] === seats[b]) {
      panel.querySelector("#warning")!.textContent = "Elegí mandos distintos.";
      return;
    }
    start(
      !!panel.querySelector<HTMLInputElement>("#bronze")?.checked,
      Number(panel.querySelector<HTMLSelectElement>("#arenaPick")!.value),
      league,
      order,
      formatValue(),
    );
  };
}
