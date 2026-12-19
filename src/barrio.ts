import { crew } from "./roster.ts";
import { prefs } from "./club.ts";

const districtArt = new Image();
districtArt.alt =
  "El barrio al atardecer, desde las vías de Liniers hasta la tribuna verdinegra.";
districtArt.src = "data:image/png;base64,__BARRIO_PNG__";

const stops = [
  {
    name: "Gimnasio",
    zone: "Mataderos",
    x: 21,
    y: 75,
    road: "315,333 360,445 254,462",
  },
  { name: "Plaza", zone: "Barrio Naón", x: 49, y: 43, road: "490,324 490,246" },
  {
    name: "Estación",
    zone: "Liniers",
    x: 18,
    y: 17,
    road: "300,330 214,132 172,95",
  },
  {
    name: "Casa",
    zone: "Barrio Naón",
    x: 15,
    y: 44,
    road: "300,330 258,235 158,260",
  },
  {
    name: "Laburo",
    zone: "Mataderos",
    x: 81,
    y: 19,
    road: "700,312 681,169 800,111",
  },
  {
    name: "Pizzería",
    zone: "Liniers",
    x: 86,
    y: 47,
    road: "703,314 704,277 880,274",
  },
  {
    name: "Cancha",
    zone: "Mataderos",
    x: 76,
    y: 82,
    road: "481,328 546,485 728,467",
  },
];
const bonusNames = ["Foco", "Técnica", "Guardia"];
const activities = ["Casa", "Laburo", "Pizzería", "Cancha"];
const plans = ["Descansar", "Hacer un turno", "Canjear vale", "Ver el partido"];
const offers = [
  "Dejá el bolso, bajá un cambio y descansá antes del cruce. +1 Guardia.",
  "Dale una mano a los pibes de Dharma. Te pagan con un vale por dos porciones en Liniers.",
  "Una de muzza y una de fugazzeta, recién salidas del horno. Canjeá tu vale por +1 Foco.",
  "Desde la popular de Chicago se ve cómo se mueve la defensa. +1 Técnica.",
];
const perks = [2, -1, 0, 1];
const outings = new Map<number, string>();
let saveTrips = true;
function tripKey(id: number) {
  return "pibardos.barrio.v1." + id;
}
function writeTrip(id: number, date: number, place: number) {
  const entry = date + ":" + place;
  outings.set(id, entry);
  try {
    localStorage.setItem(tripKey(id), entry);
  } catch {
    saveTrips = false;
  }
}
export function resetTrip(id: number) {
  writeTrip(id, 0, -1);
}
function readTrip(id: number, date: number) {
  if (!outings.has(id)) {
    try {
      outings.set(id, localStorage.getItem(tripKey(id)) || "");
    } catch {
      saveTrips = false;
    }
  }
  return activities.findIndex((_, i) => outings.get(id) === date + ":" + i);
}
export function addTripBonus(id: number, date: number, stats: number[]) {
  const perk = perks[readTrip(id, date)];
  if (perk >= 0) stats[perk]++;
}
type MapVisit = {
  hero: number;
  date: number;
  rival: number;
  stage: string;
  step: number;
  stats: number[];
  decision: HTMLElement;
  face: HTMLCanvasElement;
  back: () => void;
  refresh: () => void;
  saved: boolean;
};
export function neighborhood(view: HTMLElement, visit: MapVisit) {
  const { hero, date, rival, stage, step, stats, decision, face } = visit;
  const trip = readTrip(hero, date),
    perk = perks[trip];
  const extra =
    perk >= 0
      ? "+1 " + bonusNames[perk] + " · " + activities[trip]
      : trip === 1
        ? "Vale listo › Pizzería"
        : "Una salida libre";
  const dateName =
    date === 3 ? "Final en Gesell" : "Fecha " + (date + 1) + " / 4";
  const goal = stops[step].name;
  const labels = [
    "Gimnasio",
    "Plaza",
    "Estación Liniers",
    "Casa · Naón",
    "Laburo",
    "Pizzería",
    "Cancha · Chicago",
  ];
  view.innerHTML = `<div class="barrio">
 <div class="barrio-head"><button data-back>‹ Luchadores</button><strong>${dateName}</strong><span>${crew[hero].name} vs ${crew[rival].name} · ${stage}</span></div>
 <div class="barrio-board">
 <div class="barrio-map">
 <svg viewBox="0 0 1000 562" aria-hidden="true"><polyline/><polyline/></svg>
 ${stops.map((s, i) => `<button data-place="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="${s.name}" class="${i === step ? "objective" : i < step ? "visited" : ""}"><span>${i === step ? "★ " : i < step ? "✓ " : ""}${labels[i]}</span></button>`).join("")}
 </div>
 <aside class="barrio-info" aria-live="polite"></aside>
 </div>
 <div class="trip-stats">${stats.map((v, i) => `<span>${bonusNames[i]} <strong>${v}</strong></span>`).join("")}<b>${extra}</b></div>
 <div class="barrio-foot">MATADEROS · LINIERS · BARRIO NAÓN <span>${visit.saved && saveTrips ? "Guardado local" : "Solo por esta sesión"}</span></div>
 </div>`;
  view.querySelector<HTMLButtonElement>("[data-back]")!.onclick = visit.back;
  const board = view.querySelector<HTMLElement>(".barrio-map")!;
  board.prepend(districtArt);
  const info = view.querySelector<HTMLElement>(".barrio-info")!;
  const buttons = board.querySelectorAll<HTMLButtonElement>("button");
  const routes = board.querySelectorAll("polyline");
  const origin = "490,326 ";
  let last = step;
  function show(index: number) {
    const stop = stops[index];
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
    const from =
      last === index
        ? ""
        : stops[last].road.split(" ").reverse().join(" ") + " ";
    routes.forEach((r) => r.setAttribute("points", from + origin + stop.road));
    last = index;
    info.scrollTop = 0;
    info.innerHTML = `<div class="where"><div><small>${stop.zone}</small><h3>${stop.name}</h3></div></div>`;
    info.querySelector(".where")!.prepend(face);
    if (index === step) {
      info.append(decision);
      if (step === 2 && date === 3)
        info.insertAdjacentHTML(
          "beforeend",
          "<p>Revancha contra quien más daño te hizo, con prioridad para los que te ganaron.</p>",
        );
    } else {
      let description =
        index < step
          ? [
              "Ya entrenaste. Guardá fuerzas para el ring.",
              "Los pibes ya leyeron tu respuesta.",
            ][index]
          : "Primero completá la parada marcada con la estrella.";
      const activity = index - 3;
      const available =
        trip === -1 ? activity !== 2 : trip === 1 && activity === 2;
      if (activity >= 0) {
        description = offers[activity];
        if (!available)
          description =
            perk >= 0
              ? "Ya usaste tu salida en " +
                activities[trip] +
                ". Tenés +1 " +
                bonusNames[perk] +
                " para esta pelea."
              : trip === 1
                ? "Turno terminado. Llevá el vale a la pizzería de Liniers."
                : "Para pedir las porciones necesitás un vale. Lo conseguís haciendo un turno en Dharma.";
      }
      info.insertAdjacentHTML("beforeend", `<p>${description}</p>`);
      if (activity >= 0 && available) {
        const action = document.createElement("button");
        action.className = "primary";
        action.textContent = plans[activity];
        action.onclick = () => {
          writeTrip(hero, date, activity);
          visit.refresh();
        };
        info.append(action);
        info.insertAdjacentHTML(
          "beforeend",
          "<small>Una sola salida por fecha. El beneficio dura esta pelea.</small>",
        );
      }
      const next = document.createElement("button");
      next.textContent = "★ Ir a " + goal;
      next.onclick = () => show(step);
      info.append(next);
    }
    if (perk >= 0)
      info.insertAdjacentHTML(
        "beforeend",
        `<small>Salida: +1 ${bonusNames[perk]} en esta fecha.</small>`,
      );
    else if (trip === 1 && index !== 5)
      info.insertAdjacentHTML(
        "beforeend",
        "<small>Pasá por la pizzería a canjear el vale.</small>",
      );
  }
  buttons.forEach((b, i) => (b.onclick = () => show(i)));
  if (!prefs.motion) board.classList.add("walk");
  show(step);
}
