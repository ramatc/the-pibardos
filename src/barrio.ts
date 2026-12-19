import { queueArt, loadOptionalArt } from "./stage.ts";
import { crew } from "./roster.ts";
import { prefs } from "./club.ts";

const districtArt = new Image();
districtArt.alt =
  "El barrio al atardecer, desde las vías de Liniers hasta la tribuna verdinegra.";
queueArt(districtArt, "__BARRIO_PNG__", true);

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
const offers = [
  "Dejá el bolso, bajá un cambio y descansá antes del cruce. +1 Guardia.",
  "En Dharma te pagan el turno y te dan un vale para la pizzería. Los repartos no gastan tu salida.",
  "Una de muzza y una de fugazzeta, recién salidas del horno. Canjeá tu vale por +1 Foco.",
  "Desde la popular de Chicago se ve cómo se mueve la defensa. +1 Técnica.",
];
const perks = [2, -1, 0, 1];
const outings = new Map<number, string>();
type Daily = {
  day: number;
  hour: number;
  cash: number;
  energy: number;
  hunger: number;
  lesson: number;
};
const routines = new Map<number, Daily>();
function freshDay(): Daily {
  return { day: 1, hour: 8, cash: 500, energy: 100, hunger: 10, lesson: -1 };
}
function routine(id: number) {
  const cached = routines.get(id);
  if (cached) return cached;
  const state = freshDay();
  try {
    const data = JSON.parse(
      localStorage.getItem("pibardos.daily.v1." + id) || "null",
    );
    const valid = (value: number, min: number, max: number) =>
      Number.isSafeInteger(value) && value >= min && value <= max;
    if (
      data &&
      valid(data.day, 1, 999999) &&
      valid(data.hour, 8, 23) &&
      valid(data.cash, 0, 9999999999) &&
      valid(data.energy, 0, 100) &&
      valid(data.hunger, 0, 100) &&
      valid(data.lesson, -1, 3)
    ) {
      for (const key of Object.keys(state) as (keyof Daily)[])
        state[key] = data[key];
    }
  } catch {
    saveTrips = false;
  }
  routines.set(id, state);
  return state;
}
function saveRoutine(id: number, state: Daily) {
  routines.set(id, state);
  try {
    localStorage.setItem("pibardos.daily.v1." + id, JSON.stringify(state));
  } catch {
    saveTrips = false;
  }
}
export function nextMorning(id: number) {
  const d = routine(id);
  d.day++;
  d.hour = 8;
  d.energy = 100;
  d.hunger = Math.min(100, d.hunger + 15);
  saveRoutine(id, d);
}
const errands = [
  { name: "Hacer un turno", cash: 1500, energy: -40, hunger: 35, hours: 8 },
  { name: "Repartir pedidos", cash: 900, energy: -30, hunger: 25, hours: 3 },
  { name: "Comprar porciones", cash: -700, energy: 20, hunger: -60, hours: 1 },
  { name: "Canjear vale", cash: 0, energy: 20, hunger: -60, hours: 1 },
  { name: "Clase privada", cash: -1800, energy: -35, hunger: 30, hours: 3 },
  { name: "Descansar", cash: 0, energy: 40, hunger: 10, hours: 2 },
  { name: "Ver el partido", cash: 0, energy: -10, hunger: 15, hours: 2 },
  { name: "Mate con tostadas", cash: 0, energy: 5, hunger: -30, hours: 1 },
];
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
  saveRoutine(id, freshDay());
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
  if (routine(id).lesson === date) stats[2]++;
}
type MapVisit = {
  mission?: {
    title: string;
    message: string;
    place: number;
    action: string;
    progress: number;
    advance: () => void;
  };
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
  const d = routine(hero);
  const night = d.hour >= 19;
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
 <div class="barrio-map ${night ? "night" : d.hour < 15 ? "morning" : "sunset"}">
 <svg viewBox="0 0 1000 562" aria-hidden="true"><polyline/><polyline/></svg>
 ${stops.map((s, i) => `<button data-place="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="${s.name}" class="${i === step ? "objective" : i < step ? "visited" : ""}"><span>${i === step ? "★ " : i < step ? "✓ " : ""}${labels[i]}</span></button>`).join("")}
 </div>
 <aside class="barrio-info" aria-live="polite"></aside>
 </div>
 <div class="trip-stats">${stats.map((v, i) => `<span>${bonusNames[i]} <strong>${v}</strong></span>`).join("")}<b>${extra}</b></div>
 <div class="daily" aria-live="polite"><b>${night ? "☾" : "☀"} Día ${d.day} · ${String(d.hour).padStart(2, "0")}:00</b><strong>$${d.cash}</strong><span>Energía ${d.energy}%<i style="width:${d.energy}%"></i></span><span>Hambre ${d.hunger}%<i style="width:${d.hunger}%"></i></span></div>
 <div class="barrio-foot">MATADEROS · LINIERS · BARRIO NAÓN <span>${visit.saved && saveTrips ? "Guardado local" : "Solo por esta sesión"}</span></div>
 </div>`;
  view.querySelector<HTMLButtonElement>("[data-back]")!.onclick = visit.back;
  const board = view.querySelector<HTMLElement>(".barrio-map")!;
  loadOptionalArt(districtArt);
  board.prepend(districtArt);
  const info = view.querySelector<HTMLElement>(".barrio-info")!;
  const mission = visit.mission;
  if (mission) {
    const shortcut = document.createElement("button");
    shortcut.dataset.mission = "";
    shortcut.textContent =
      "✉ " + (mission.progress + 1) + "/2 › " + stops[mission.place].name;
    shortcut.onclick = () => show(mission.place);
    view.querySelector(".barrio-head span")!.replaceWith(shortcut);
    board
      .querySelector(`[data-place="${mission.place}"]`)!
      .classList.add("quest");
  }
  const buttons = board.querySelectorAll<HTMLButtonElement>("button");
  const routes = board.querySelectorAll("polyline");
  const origin = "490,326 ";
  let last = step;
  function activityButton(task: number, place = -1) {
    const job = errands[task];
    const button = document.createElement("button");
    const reason =
      d.hour + job.hours > 23
        ? "Es tarde · Dormí en Casa"
        : d.cash + job.cash < 0
          ? "Faltan $" + (-job.cash - d.cash)
          : d.energy + job.energy < 0
            ? "Sin energía · Dormí en Casa"
            : job.energy < 0 && d.hunger >= 80
              ? "Comé en Casa o en la Pizzería"
              : job.hunger < 0 && !d.hunger && place < 0
                ? "Ya comiste"
                : "";
    button.disabled = !!reason;
    button.setAttribute("aria-label", job.name);
    const delta = (n: number) => (n > 0 ? "+" : "") + n;
    const price = job.cash
      ? (job.cash > 0 ? "+" : "−") + "$" + Math.abs(job.cash) + " · "
      : "";
    button.innerHTML =
      job.name +
      "<small>" +
      price +
      job.hours +
      " h · Energía " +
      delta(job.energy) +
      " · Hambre " +
      delta(job.hunger) +
      (reason ? "<br>" + reason : "") +
      "</small>";
    if (place >= 0) button.className = "primary";
    button.onclick = () => {
      if (reason || !button.isConnected) return;
      d.cash += job.cash;
      d.hour += job.hours;
      d.energy = Math.min(100, d.energy + job.energy);
      d.hunger = Math.max(0, Math.min(100, d.hunger + job.hunger));
      if (task === 4) d.lesson = date;
      saveRoutine(hero, d);
      if (place >= 0) writeTrip(hero, date, place);
      visit.refresh();
    };
    info.append(button);
  }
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
    if (mission && index === mission.place) {
      info.insertAdjacentHTML(
        "beforeend",
        `<div class="group-chat"><p><b>${mission.title} · ${mission.progress + 1}/2</b>${mission.message}</p><button data-task>${mission.action}</button><small>Opcional · +1 Técnica al completar los dos pasos antes de pelear.</small></div>`,
      );
      info.querySelector<HTMLButtonElement>("[data-task]")!.onclick =
        mission.advance;
    }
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
                : "Podés pagar en efectivo o canjear el vale de Dharma por +1 Foco.";
      }
      info.insertAdjacentHTML("beforeend", `<p>${description}</p>`);
      if (activity >= 0 && available) {
        activityButton([5, 0, 3, 6][activity], activity);
        info.insertAdjacentHTML(
          "beforeend",
          "<small>Una sola salida por fecha. El beneficio dura esta pelea.</small>",
        );
      }
      if (index === 4) activityButton(1);
      if (index === 5) activityButton(2);
      if (index === 3) {
        activityButton(7);
        const sleep = document.createElement("button");
        sleep.setAttribute("aria-label", "Dormir");
        sleep.innerHTML =
          "Dormir<small>Mañana a las 08:00 · Energía al 100% · Hambre +15</small>";
        sleep.onclick = () => {
          nextMorning(hero);
          visit.refresh();
        };
        info.append(sleep);
      }
      const next = document.createElement("button");
      next.textContent = "★ Ir a " + goal;
      next.onclick = () => show(step);
      info.append(next);
    }
    if (index === 0) {
      info.insertAdjacentHTML(
        "beforeend",
        "<p>" +
          (d.lesson === date
            ? "Clase completada · +1 Guardia esta fecha."
            : "Clase privada opcional · +1 Guardia para esta pelea.") +
          "</p>",
      );
      if (d.lesson !== date) activityButton(4);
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
