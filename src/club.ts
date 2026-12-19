import { crew, panels } from "./roster.ts";

import { createCup } from "./cup.ts";
import { venues } from "./venues.ts";
import { mix } from "./audio.ts";
import { collectCards, stickers } from "./album.ts";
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
  return ["music", "fx", "volume", "sensitivity", "deadzone"].includes(k)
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
export function options() {
  const labels: Record<Preference, string> = {
    volume: "General",
    music: "Música",
    fx: "Efectos",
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
    `</div><p>Menú · LT / RT modo, cruceta navegar, A aceptar, B volver. Selección · LB / RB escenario, X estilo.</p><p>Pelea · Cruceta o stick para moverte. A / X / Y golpes, B especial, LB dash, RB agarre, RT definitiva, Start pausa.</p><button id="full">Pantalla completa</button> <span id="save"></span><h2>Créditos</h2>The Pibardos · Rama, Lizorzo, Gasty y Llanos`;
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
function faces(ids: number[], medals: string[], animate = false) {
  const row = document.createElement("div");
  row.className =
    (animate ? "faces standings" : "faces") +
    (animate && !prefs.motion ? " rise" : "");
  ids.forEach((id, i) => {
    const tile = document.createElement("article"),
      pic = document.createElement("canvas");
    pic.width = pic.height = 108;
    const ctx = pic.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    const img = panels[id >> 1];
    const drawFace = () =>
      ctx.drawImage(img, 20, id % 2 ? 508 : 4, 450, 432, 0, 0, 108, 108);
    if (img.naturalWidth) drawFace();
    else img.addEventListener("load", drawFace, { once: true });
    tile.style.color = crew[id].color;
    tile.append(pic, crew[id].name, document.createElement("br"), medals[i]);
    row.append(tile);
  });
  panel.append(row);
}
const albumKey = "pibardos.album.v1";
const album = { cards: 0, winners: 0, meals: 0 };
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
    });
} catch {
  albumSaved = false;
}

export function awardMatch(
  match: Match,
  stage: number,
  cinematic: number | undefined,
  human: boolean,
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
  try {
    localStorage.setItem(albumKey, JSON.stringify(album));
  } catch {
    albumSaved = false;
  }
  if (!fresh.length) return;
  const toast = document.createElement("div");
  toast.className = "unlock";
  toast.setAttribute("role", "status");
  toast.textContent = "★ " + fresh.map((card) => card[0]).join(" · ");
  document.body.append(toast);
  setTimeout(() => toast.remove(), 3600);
}
function renderCollection() {
  const count = stickers.filter((_, i) => album.cards & (1 << i)).length;
  const book = document.createElement("section");
  book.className = "album";
  book.innerHTML = `<h2>Figuritas secretas · ${count}/7 ${count === 7 ? "★ Álbum completo" : ""}</h2>
    <div class="stickers"></div><p>${albumSaved ? "Guardado en este navegador" : "Solo por esta sesión"} · No cuentan las prácticas ni el entrenamiento.</p>`;
  stickers.forEach(([name, hint, detail, stage], i) => {
    const won = !!(album.cards & (1 << i));
    const card = document.createElement("article");
    const progress =
      i === 1
        ? album.meals + "/10"
        : i === 6
          ? album.winners.toString(2).split("1").length - 1 + "/4"
          : "";
    card.innerHTML = `<small>0${i + 1} / 07 · ${won ? "★" : progress || "?"}</small><strong>${won ? name : "??? "}</strong><span>${won ? detail : hint}</span>`;
    if (won) {
      card.className = "earned";
      const picture = venues[stage].image.cloneNode() as HTMLImageElement;
      picture.alt = "";
      card.prepend(picture);
    }
    book.querySelector(".stickers")!.append(card);
  });
  panel.append(book);
}
export function hall() {
  panel.scrollTop = 0;
  panel.innerHTML = "<h1>Salón de la Fama</h1>";
  renderCollection();
  panel.insertAdjacentHTML(
    "beforeend",
    "<h2>Pibardolimpiadas reales · Medallas</h2>",
  );
  faces(
    [0, 3, 2, 1],
    ["2 · Fútbol y carrera", "2 · Básquet y fuerza", "1 · Videojuegos", "0"],
  );
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>Pendientes: ping-pong, cartas y panchos.</p><h2>Historial virtual · Últimos 100 resultados</h2>",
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
export function bracket(
  cup: Cup | null,
  stage: number,
  start: (bronze: boolean, venue: number) => void,
  reset: () => void,
) {
  const done = cup?.games.length ?? 0;
  const bronze = bronzeEnabled;
  const rounds = [
    "Semifinal 1",
    "Semifinal 2",
    ...(bronze ? ["Bronce"] : []),
    "Final",
  ];
  panel.innerHTML = "<h1>Pibardolimpiadas</h1>";
  if (cup && !cup.next) {
    panel.insertAdjacentHTML(
      "beforeend",
      "<h2>★ Campeón · " + crew[cup.podium[0]].name + " ★</h2>",
    );
    faces(cup.podium, ["🥇 Oro", "🥈 Plata", "🥉 Bronce"], true);
    const stats = cup.stats.map(
      (s, i) =>
        `<div class="tile">${crew[i].name} · ${s.wins} G · ${s.damage} daño · combo ${s.best} · ${s.specials} esp.</div>`,
    );
    panel.insertAdjacentHTML(
      "beforeend",
      `<p>Estadísticas individuales</p><div class="grid">${stats.join("")}</div><p><button id="newCup">Nuevo torneo</button></p>`,
    );
    panel.querySelector<HTMLButtonElement>("#newCup")!.onclick = reset;
    return;
  }
  panel.insertAdjacentHTML(
    "beforeend",
    `<div class="grid">${rounds
      .map((title, i) => {
        const played = cup?.games[i],
          pair =
            played?.pair ??
            (done === i ? cup?.next : null) ??
            (i === 0 ? [0, 1] : i === 1 ? [2, 3] : []);
        const names = pair.map((id) => crew[id].name).join("  vs  ");
        return `<div class="tile ${i === done ? "active" : ""}"><strong>${title}</strong><p>${names || "Por definir"} ${played ? " · " + played.score.join("–") + " → " + crew[played.winner].name : ""}</p></div>`;
      })
      .join("")}</div>
 <h2>Participantes · el primer nombre usa J1</h2>
 <div class="grid">${crew.map((p, i) => `<label style="color:${p.color}">${p.name}<select data-seat="${i}">${selectList(["Teclado", "CPU", "Mando 1", "Mando 2"], seats[i])}</select></label>`).join("")}</div>
 <p class="row"><button id="auto">Todos CPU</button>${done ? "" : '<label><input id="bronze" type="checkbox">Tercer puesto</label>'}<select id="arenaPick" aria-label="Escenario">${selectList(
   venues.map((v) => v.name),
   stage,
 )}</select><button class="primary" id="playCup">Pelear</button></p><span id="warning"></span>`,
  );
  const check = panel.querySelector<HTMLInputElement>("#bronze");
  if (check) {
    check.checked = bronzeEnabled;
    check.onchange = () => {
      bronzeEnabled = check.checked;
      bracket(
        cup,
        Number(panel.querySelector<HTMLSelectElement>("#arenaPick")!.value),
        start,
        reset,
      );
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
    const [a, b] = cup?.next ?? [0, 1];
    if (seats[a] >= 2 && seats[a] === seats[b]) {
      panel.querySelector("#warning")!.textContent = "Elegí mandos distintos.";
      return;
    }
    start(
      !!panel.querySelector<HTMLInputElement>("#bronze")?.checked,
      Number(panel.querySelector<HTMLSelectElement>("#arenaPick")!.value),
    );
  };
}
