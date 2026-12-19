import { crew, panels } from "./roster.ts";
import { panel, saveResult } from "./club.ts";
import { venues } from "./venues.ts";
import type { Match } from "./core.ts";
import { rivalDate } from "./season.ts";
import { neighborhood, addTripBonus, resetTrip } from "./barrio.ts";

type Season = { training: number[]; answers: number[]; results: number[] };
const drills = ["Foco", "Técnica", "Guardia"];
const events = [
  [
    "Rama mandó un audio desde el gimnasio: «Una serie más y vamos a bajonear».",
    "Quedarte a hacer bolsa",
    "Ir directo al Mc",
  ],
  [
    "Lizo quiere probar un tema nuevo. Nano ya se acomodó al lado del parlante.",
    "Marcarle el ritmo",
    "Salir a correr con Nano",
  ],
  [
    "Gasty consiguió dos entradas para ver a Chicago. La práctica cae a la misma hora.",
    "Ir a la cancha",
    "Practicar esquives",
  ],
  [
    "Llanos avisa que tiene el cumple de la hermana. Ayer era el del hermano.",
    "Caer con una torta",
    "Hacer sombra mientras esperás",
  ],
  [
    "Llegaron a Gesell. Queda una hora para la final y el grupo se va a la playa.",
    "Cerrar la guardia en la arena",
    "Repasar la pelea anterior",
  ],
];
const rewards = [
  [1, 0],
  [1, 2],
  [2, 1],
  [0, 1],
  [2, 0],
];
const homeArenas = [3, 0, 1, 2];
const seasons: Season[] = [];
let localSave = true;
function blankSeason(): Season {
  return { training: [], answers: [], results: [] };
}
function loadSeason(id: number) {
  try {
    const s = JSON.parse(
      localStorage.getItem("pibardos.career.v1." + id) || "null",
    );
    if (
      s &&
      [s.training, s.answers, s.results].every(
        (a) =>
          Array.isArray(a) && a.length <= 4 && a.every(Number.isSafeInteger),
      ) &&
      s.results.length <= s.answers.length &&
      s.answers.length <= s.training.length &&
      s.training.length <= s.results.length + 1 &&
      s.training.every((v: number) => v >= 0 && v < 3) &&
      s.answers.every((v: number) => v === 0 || v === 1) &&
      s.results.every((v: number) => v !== 0 && Math.abs(v) <= 100000)
    )
      return s as Season;
  } catch {
    localSave = false;
  }
  return blankSeason();
}
for (let i = 0; i < 4; i++) seasons.push(loadSeason(i));
export const career = {
  hero: -1,
  round: 0,
  rival: 0,
  stats: [0, 0, 0],
  stage: 0,
};
function storeSeason() {
  try {
    localStorage.setItem(
      "pibardos.career.v1." + career.hero,
      JSON.stringify(seasons[career.hero]),
    );
  } catch {
    localSave = false;
  }
}
function opponent(n: number) {
  return (career.hero + 1 + n) % 4;
}
function eventAt(n: number) {
  return n === 3 ? 4 : opponent(n);
}
function prepareSeason(s: Season) {
  const n = s.results.length;
  career.round = Math.min(3, n);
  career.rival = opponent(n < 3 ? n : rivalDate(s.results));
  career.stage = n >= 3 ? 4 : homeArenas[career.rival];
  career.stats = [0, 0, 0];
  s.training.forEach((v) => career.stats[v]++);
  s.answers.forEach((v, i) => career.stats[rewards[eventAt(i)][v]]++);
}
export function careerResult(m: Match) {
  const s = seasons[career.hero];
  if (s.results.length !== career.round) return;
  const won = m.champion === 0;
  s.results.push((m.stats[1].damage + 1) * (won ? 1 : -1));
  storeSeason();
  saveResult(
    "Carrera · " +
      (career.round === 3 ? "Final" : "Fecha " + (career.round + 1)) +
      " · " +
      crew[career.hero].name +
      " " +
      m.wins.join("–") +
      " " +
      crew[career.rival].name +
      " · " +
      (won ? "Victoria" : "Derrota"),
  );
}
function careerFace(id: number) {
  const pic = document.createElement("canvas");
  pic.width = pic.height = 144;
  const img = panels[id >> 1],
    ctx = pic.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const paint = () =>
    ctx.drawImage(img, 20, id % 2 ? 508 : 4, 450, 432, 0, 0, 144, 144);
  if (img.naturalWidth) paint();
  else img.addEventListener("load", paint, { once: true });
  return pic;
}
export function careerPanel(start: () => void) {
  panel.scrollTop = 0;
  panel.innerHTML = '<div class="season"></div>';
  const view = panel.querySelector<HTMLElement>(".season")!;
  const render = () => careerPanel(start);
  const note = localSave
    ? "Guardado local · Una historia por luchador"
    : "Sin almacenamiento · Solo esta sesión";
  if (career.hero < 0) {
    view.innerHTML =
      '<h2>CARRERA &nbsp; / &nbsp; TEMPORADA LOCAL</h2><h1>La última noche</h1><p>Elegí a tu luchador. Tenés tres fechas para entrenar y una revancha en Gesell.</p><div class="lineup"></div>';
    crew.forEach((p, i) => {
      const b = document.createElement("button"),
        count = seasons[i].results.length;
      b.setAttribute("aria-label", p.name);
      b.style.setProperty("--tint", p.color);
      b.innerHTML = `<b>${p.name}</b><small>${p.alias}</small><span>${count === 4 ? "Ver final" : seasons[i].training.length ? "Seguir · " + (count + 1) + "/4" : "Empezar ›"}</span>`;
      b.prepend(careerFace(i));
      b.onclick = () => {
        career.hero = i;
        render();
      };
      view.querySelector(".lineup")!.append(b);
    });
    view.insertAdjacentHTML("beforeend", "<p>" + note + "</p>");
    return;
  }
  const s = seasons[career.hero],
    n = s.results.length;
  prepareSeason(s);
  addTripBonus(career.hero, n, career.stats);
  const id = career.hero,
    hero = crew[id],
    rival = crew[career.rival],
    stage = venues[career.stage];
  const [focus, tech, guard] = career.stats;
  const back = () => {
    career.hero = -1;
    render();
  };
  const choice = document.createElement("div");
  choice.className = "decision";
  if (n === 4) {
    view.innerHTML = `<div class="row"><button data-back>‹ Luchadores</button><strong>${hero.name} / ${hero.alias}</strong></div>
 <div class="route">${[0, 1, 2, 3].map((i) => `<span class="${n === i ? "current" : ""}">${i === 3 ? "FINAL" : crew[opponent(i)].name} &nbsp; ${i < n ? (s.results[i] > 0 ? "✓" : "✕") : i === n ? "◆" : "·"}</span>`).join("")}</div>
 <div class="duel-card"><div><h2>Temporada terminada · ${stage.name}</h2><h1>${s.results[3] > 0 ? "¡Ganaste en Gesell!" : "Se escapó la final"}</h1><span>${s.results.filter((v) => v > 0).length} victorias en 4 fechas · Rival: ${rival.name}</span></div></div>
 <div class="attributes">${drills.map((name, i) => `<div>${name} <strong>${career.stats[i]}</strong><small>${["+" + focus * 10 + "% inicial por round", "−" + tech * 6 + " f de recarga", "+" + guard * 3 + "% por bloqueo"][i]}</small></div>`).join("")}</div>
 `;
    const banner = view.querySelector<HTMLElement>(".duel-card")!;
    banner.prepend(careerFace(id));
    banner.append(careerFace(career.rival));
    const art = document.createElement("canvas");
    art.width = 640;
    art.height = 120;
    const drawStage = () =>
      art
        .getContext("2d")!
        .drawImage(
          stage.image,
          0,
          85,
          stage.image.naturalWidth,
          stage.image.naturalHeight * 0.64,
          0,
          0,
          640,
          120,
        );
    if (stage.image.naturalWidth) drawStage();
    else stage.image.addEventListener("load", drawStage, { once: true });
    art.className = "landscape";
    banner.prepend(art);
    view.querySelector<HTMLButtonElement>("[data-back]")!.onclick = back;
    view.append(choice);
  }
  const event = eventAt(n);
  if (n === 4) {
    choice.innerHTML = `<p>${s.results[3] > 0 ? ["DODO levantó la copa. Ahora sí, al Mc.", "Lizo soltó el micrófono. Nano se llevó la ovación.", "El Torito dio la vuelta al grito de Chicago.", "Llanos levantó la copa y se fue al cumple."][id] : "El grupo ya está pidiendo otra temporada."}</p><button>Nueva temporada</button>`;
    const restart = choice.querySelector("button")!;
    restart.onclick = () => {
      restart.textContent = "Confirmar nueva temporada";
      restart.onclick = () => {
        seasons[id] = blankSeason();
        resetTrip(id);
        storeSeason();
        render();
      };
    };
  } else if (s.training.length === n) {
    const effects = [
      "+10% de energía inicial",
      "−6 f para repetir especial",
      "+3% de energía al bloquear",
    ];
    choice.innerHTML =
      '<h2>01 / Elegí un entrenamiento</h2><div class="row">' +
      drills
        .map(
          (v, i) =>
            `<button data-train>${v}<small>${effects[i]}</small></button>`,
        )
        .join("") +
      "</div>";
    choice.querySelectorAll<HTMLButtonElement>("[data-train]").forEach(
      (b, i) =>
        (b.onclick = () => {
          s.training.push(i);
          storeSeason();
          render();
        }),
    );
  } else if (s.answers.length === n) {
    choice.innerHTML = `<h2>02 / El grupo</h2><p>${events[event][0]}</p><div class="row">${rewards[event].map((v, i) => `<button data-answer>${events[event][1 + i]}<small>+1 ${drills[v]}</small></button>`).join("")}</div>`;
    choice.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach(
      (b, i) =>
        (b.onclick = () => {
          s.answers.push(i);
          storeSeason();
          render();
        }),
    );
  } else {
    choice.innerHTML = `<h2>03 / Rumbo a ${stage.name}</h2><p>${events[event][1 + s.answers[n]]} · +1 ${drills[rewards[event][s.answers[n]]]}</p><button class="primary">Pelear</button>`;
    const reactions = [
      [
        "¿Otra serie? Después no me pidas que te lleve a casa.",
        "Te guardé papas. Ya están frías.",
      ],
      [
        "Ese ritmo te sale. Ahora seguime en el ring.",
        "Nano volvió con aire. ¿Vos?",
      ],
      [
        "Con esa garganta te quiero escuchar en la tribuna.",
        "Esquivaste la cancha. A ver si me esquivás a mí.",
      ],
      [
        "Gracias por la torta. Era el cumple de mi hermano.",
        "Ya cortaron la torta. Tengo diez minutos.",
      ],
      [
        "La arena te frena los pies. A mí también.",
        "¿Viste la repetición? Esta vez cambié el plan.",
      ],
    ];
    choice
      .querySelector("button")!
      .insertAdjacentHTML(
        "beforebegin",
        `<p><strong>${rival.name} ›</strong> ${reactions[event][s.answers[n]]}</p>`,
      );
    choice.querySelector("button")!.onclick = start;
  }
  if (n < 4) {
    neighborhood(view, {
      hero: id,
      date: n,
      rival: career.rival,
      stage: stage.name,
      step: s.training.length === n ? 0 : s.answers.length === n ? 1 : 2,
      stats: career.stats,
      decision: choice,
      face: careerFace(id),
      back,
      refresh: render,
      saved: localSave,
    });
    return;
  }
  view.insertAdjacentHTML("beforeend", "<p>" + note + "</p>");
}
