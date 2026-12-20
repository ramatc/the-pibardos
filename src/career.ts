import { voiceChannel } from "./voices.ts";
import { crew, panels } from "./roster.ts";
import { panelPortrait, restoreSkinProgress } from "./skins.ts";
import { panel, saveResult } from "./club.ts";
import { venues } from "./venues.ts";
import type { Match } from "./core.ts";
import { rivalDate } from "./season.ts";
import {
  neighborhood,
  addTripBonus,
  resetTrip,
  nextMorning,
  careerStoryChoice,
} from "./barrio.ts";

type Season = { training: number[]; answers: number[]; results: number[] };
const drills = ["Foco", "Técnica", "Guardia"];
const events = [
  [
    "Estoy en el gimnasio. ¿Una serie más o vamos a bajonear?",
    "Quedarte a hacer bolsa",
    "Ir directo al Mc",
  ],
  [
    "Quiero probar un tema nuevo. Nano ya se acomodó al lado del parlante.",
    "Marcarle el ritmo",
    "Salir a correr con Nano",
  ],
  [
    "Conseguí dos entradas para ver a Chicago. La práctica cae a la misma hora. ¿Qué hacemos?",
    "Ir a la cancha",
    "Practicar esquives",
  ],
  [
    "Hoy tengo el cumple de mi hermana. El de ayer era el de mi hermano, les juro.",
    "Caer con una torta",
    "Hacer sombra mientras esperás",
  ],
  [
    "En una hora sale el micro a Gesell. ¿Practicamos acá o en la playa?",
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
type Task = [place: number, action: string];
type Chapter = [
  title: string,
  message: string,
  first: Task,
  alternate: Task,
  finish: Task,
  reply: string,
];
const stories: Chapter[][] = [
  [
    [
      "La mesa de DODO",
      "DODO, somos ocho y reservaste para cuatro. ¿Nos das una mano?",
      [5, "Pedir otra mesa"],
      [3, "Buscar las plegables"],
      [1, "Armar la juntada"],
      "Al final éramos doce. Menos mal que trajiste sillas.",
    ],
    [
      "El último bondi",
      "Rama, quedó tu bolso en el 80. El chofer te reconoce por el apodo.",
      [2, "Esperar al chofer"],
      [4, "Llamar a la terminal"],
      [0, "Revisar los guantes"],
      "El bolso era tuyo. Los guantes eran de arquero.",
    ],
    [
      "El bajón",
      "DODO, están por cerrar y nadie pidió la cena.",
      [4, "Retirar el pedido"],
      [5, "Encargar tres grandes"],
      [3, "Repartir la cena"],
      "Guardamos la última porción. Nadie se animó a tocarla.",
    ],
    [
      "Ahora sí",
      "No sale el micro hasta que estemos todos. Esta vez venís, DODO.",
      [3, "Cerrar el bolso"],
      [1, "Juntar a los pibes"],
      [2, "Subir al micro"],
      "Foto del grupo completo. Ahora sí, rumbo a Gesell.",
    ],
  ],
  [
    [
      "Prueba de sonido",
      "Lizo, falta música en la plaza. ¿Estrenamos ese tema?",
      [3, "Buscar el parlante"],
      [4, "Pedir un amplificador"],
      [1, "Probar el beat"],
      "Nano no se movió del parlante. Ya tenés tu primer fan.",
    ],
    [
      "Lado B",
      "Nos falta un bombo para el estribillo. Grabá un sonido del barrio.",
      [6, "Grabar a la tribuna"],
      [2, "Grabar el tren"],
      [3, "Mezclar la pista"],
      "Hasta el vecino de arriba pidió el link.",
    ],
    [
      "El debut",
      "Lizo, te conseguimos tu primera fecha. Hay que llenarla.",
      [5, "Pegar afiches"],
      [0, "Invitar al gimnasio"],
      [4, "Tocar en Dharma"],
      "Te pidieron otra. Y eso que todavía no terminaste la primera.",
    ],
    [
      "En vivo en Gesell",
      "Llevate el tema nuevo a la costa. Que suene antes de la final.",
      [3, "Exportar la mezcla"],
      [1, "Ensayar el estribillo"],
      [2, "Compartir el estreno"],
      "El micro entero está cantando tu tema.",
    ],
  ],
  [
    [
      "La bandera",
      "Torito, se rompió el trapo de Chicago. Hay que salvarlo.",
      [3, "Buscar hilo verde"],
      [4, "Pedir cinta negra"],
      [6, "Colgar la bandera"],
      "Desde la otra punta se lee MATADEROS.",
    ],
    [
      "La previa",
      "Gasty, hoy juega Chicago y nadie organizó la previa.",
      [5, "Buscar las pizzas"],
      [3, "Llevar el termo"],
      [1, "Reunir a la banda"],
      "Vinieron hasta los que dijeron que no llegaban.",
    ],
    [
      "La promesa",
      "Torito, prometiste entrenar con los pibes del club.",
      [6, "Pasar por el club"],
      [1, "Armar el equipo"],
      [0, "Dar la primera clase"],
      "Uno de los chicos ya te pidió revancha.",
    ],
    [
      "Verde y negro",
      "Que en la costa sepan de qué barrio venimos.",
      [6, "Buscar el bombo"],
      [3, "Guardar la bandera"],
      [2, "Despedir a la hinchada"],
      "Te vas a Gesell con toda la tribuna de fondo.",
    ],
  ],
  [
    [
      "Otro cumpleaños",
      "Llanos, ¿esta vez cumple tu hermana o tu hermano?",
      [3, "Consultar el calendario"],
      [1, "Preguntar en el grupo"],
      [5, "Encargar la torta"],
      "Eran los dos. Esta vez tenías razón.",
    ],
    [
      "Chico Bestia",
      "Se escapó el perro del cumple. Chico Bestia, te necesitamos.",
      [5, "Buscar una porción"],
      [3, "Buscar la correa"],
      [1, "Encontrar al perro"],
      "Volvió con otro perro. Ahora tenemos dos.",
    ],
    [
      "La coartada",
      "Llanos, hoy no vale poner otro cumple de excusa. Te esperamos.",
      [4, "Cambiar el turno"],
      [3, "Dejar el regalo"],
      [0, "Llegar a horario"],
      "Primera vez que llegás antes que el entrenador.",
    ],
    [
      "Sin excusas",
      "Hay una invitación para el sábado de la final. Ni se te ocurra.",
      [1, "Organizar el festejo"],
      [3, "Adelantar el cumple"],
      [2, "Mostrar el pasaje"],
      "Chico Bestia está arriba del micro. Que alguien saque una foto.",
    ],
  ],
];
const journals = new Map<number, string>();
function journal(id: number) {
  if (!journals.has(id)) {
    let log = "";
    try {
      log = localStorage.getItem("pibardos.missions.v1." + id) || "";
    } catch {
      localSave = false;
    }
    journals.set(id, /^[012]{4}$/.test(log) ? log : "0000");
  }
  return journals.get(id)!;
}
function saveJournal(id: number, log: string) {
  journals.set(id, log);
  try {
    localStorage.setItem("pibardos.missions.v1." + id, log);
  } catch {
    localSave = false;
  }
}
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
seasons.forEach((season, id) => restoreSkinProgress(id, season.results.length));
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
  if (s.results.length < 4) nextMorning(career.hero);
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
  panelPortrait(pic, id, panels[id >> 1]);
  return pic;
}
const careerFinales = [
  [
    "DODO se queda un rato en la arena. La otra vez faltó al viaje. Esta vez llegó hasta la final y ya está organizando la próxima.",
    "DODO levanta la copa en Gesell. En la foto del grupo, esta vez es el que está en el medio, lleno de arena y con los ojos cerrados.",
  ],
  [
    "Lizorzo le presta el micrófono al campeón. A los dos compases ya están cantando juntos, como aquella noche en Larrap.",
    "Lizorzo gana, le da la mano al rival y pide silencio. El primer aplauso se lo lleva el que acaba de perder. Después arranca el beat.",
  ],
  [
    "Gasty mira la repetición, cuadro por cuadro. «Ahí tenía que cubrirme». Antes de salir de la playa ya pidió la revancha con joystick.",
    "El Torito leyó el último movimiento como si tuviera el joystick del rival. Se lleva la copa y recupera el título de gamer del grupo.",
  ],
  [
    "Llanos sacude la arena de las zapatillas. «¿Perdiste la final y estás así de tranquilo?» Mira el reloj. «Sí. Llegamos a comer».",
    "Le entregan la copa a Llanos. El grupo espera un discurso. «Gracias». Se baja del podio y pregunta quién tiene hambre.",
  ],
];

function showEpilogue(view: HTMLElement, id: number, resume: () => void) {
  const lastWords = [
    "¿La revancha? Mirá la foto de hoy. Esta vez estamos los cuatro.",
    "Tranquilo, lo tapé con el ruido de la freidora. Quedó justo a tempo.",
    "¡Eh! Pedí otra porción. Mejor de tres.",
    "Terminó bien. Ahora me quedo hasta que cierren.",
  ];
  const banter = [
    [
      "Encontré una foto del viaje viejo. ¿Se acuerdan de la invitación que quedó sin respuesta?",
      "Sí. Esta vez conté las cabezas antes de que arrancara el micro.",
      "Y yo lo vi subir. DODO, ¿qué tal tu primera revancha en Gesell?",
    ],
    [
      "¿Se acuerdan de cuando nos quedábamos en Larrap hasta que nos apagaban las luces?",
      "Tengo un audio de esa época. Hay uno cantando muy desafinado.",
      "Ese soy yo. Lizo, decime que no quedó en el tema.",
    ],
    [
      "Queda una sola papa. Propongo definirla por penales.",
      "Ni loco. Desde la final del buffet de Chicago que no suelta el joystick.",
      "Yo me la como mientras ustedes eligen equipo.",
    ],
    [
      "Llanos, te guardamos una silla por las dudas.",
      "Y trajimos una velita. Esta vez queremos conocer a la familia.",
      "Dale, contá. ¿Cómo terminó lo del cumple?",
    ],
  ];
  const replies = [
    [
      "Valió la pena pagar la ventanilla. Igual me dormí antes de salir de Liniers.",
      "En la lista del próximo viaje ya me anoté primero. Y esta vez también anoté al que trae el mate.",
    ],
    [
      "En la mezcla de Larrap se escucha a Llanos pidiendo papas. Lo dejé de fondo.",
      "El tema que grabamos en vivo termina con ustedes cantando. Esa parte no la toco.",
    ],
    [
      "¿Vieron el penal que piqué en Chicago? Bueno, con la última papa voy a hacer lo mismo.",
      "Les hago el relato de la última papa: ¡se la lleva Llanos sobre la hora!",
    ],
    [
      "Traje torta del cumple de mi hermana. ¿Ahora sí me creen?",
      "Mi hermana contestó el audio. Dice que la próxima invitemos a toda la familia.",
    ],
  ];
  const choice = careerStoryChoice(id);
  const lines = [
    ...banter[id],
    choice === undefined ? lastWords[id] : replies[id][choice],
  ];
  const order = [0, 1, 2, 3].filter((i) => i !== id).concat(id);
  view.innerHTML = `<div data-epilogue>
    <header><div><small>EPÍLOGO · DE VUELTA EN EL BARRIO</small><h1>El bajón</h1></div><button data-summary>Volver al resumen</button></header>
    <div class="mc-scene"><div class="mc-crew"></div></div>
    <div class="mc-talk"><div aria-live="polite"><b></b><p data-line></p></div><button data-next></button></div>
  </div>`;
  panel.scrollTop = 0;
  const scene = view.querySelector<HTMLElement>(".mc-scene")!;
  const art = venues[1].image.cloneNode() as HTMLImageElement;
  art.alt = "Los cuatro se reúnen en el Mc después de la final de Gesell";
  scene.prepend(art);
  const faces = crew.map((fighter, i) => {
    const card = document.createElement("button");
    card.dataset.speaker = "";
    card.style.setProperty("--tint", fighter.color);
    card.append(careerFace(i), fighter.name);
    card.onclick = () => speak(order.indexOf(i));
    scene.querySelector(".mc-crew")!.append(card);
    return card;
  });
  const next = view.querySelector<HTMLButtonElement>("[data-next]")!;
  view.querySelector<HTMLButtonElement>("[data-summary]")!.onclick = resume;
  function speak(turn: number) {
    const speaker = order[turn];
    faces.forEach((face, i) =>
      face.setAttribute("aria-current", String(i === speaker)),
    );
    const name = view.querySelector<HTMLElement>(".mc-talk b")!;
    name.textContent = `0${turn + 1} / 04 · ${crew[speaker].name}`;
    name.style.color = crew[speaker].color;
    view.querySelector("[data-line]")!.textContent = lines[turn];
    next.textContent = turn === 3 ? "Volver a leer" : "Siguiente";
    next.onclick = () => speak((turn + 1) % 4);
  }
  speak(0);
  next.focus({ preventScroll: true });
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
      '<h2>CARRERA &nbsp; / &nbsp; TEMPORADA LOCAL</h2><h1>La última noche</h1><p>Completá 2 fechas para desbloquear el primer disfraz y la final en Gesell para el segundo. No hace falta ganar.</p><div class="lineup"></div>';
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
  const log = journal(career.hero);
  const progress = Number(log[n] || 0);
  if (progress === 2 && s.answers.length > n) career.stats[1]++;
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
  const chapter = stories[id][n];
  if (n === 4) {
    choice.innerHTML = `<p data-ending>${careerFinales[id][Number(s.results[3] > 0)]}</p><div class="row"><button data-mc>Ir al Mc</button><button data-restart>Nueva temporada</button></div>`;
    choice.querySelector<HTMLButtonElement>("[data-mc]")!.onclick = () =>
      showEpilogue(view, id, render);
    const restart = choice.querySelector<HTMLButtonElement>("[data-restart]")!;
    const completed = log.split("2").length - 1;
    restart.parentElement!.insertAdjacentHTML(
      "beforebegin",
      `<p>Historia de ${hero.alias} · ${completed} de 4 misiones${completed === 4 ? " ★ " + ["La mesa de DODO ya tiene lugar para todos.", "El barrio se sabe tu tema de memoria.", "La bandera del Torito llegó al mar.", "Este año no faltaste a ninguna juntada."][id] : ""}</p>`,
    );
    restart.onclick = () => {
      restart.textContent = "Confirmar nueva temporada";
      restart.onclick = () => {
        seasons[id] = blankSeason();
        resetTrip(id);
        saveJournal(id, "0000");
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
    const sender = crew.find((person) => person !== hero && person !== rival)!;
    const replies = rewards[event].map(
      (v, i) =>
        `<button data-answer>${events[event][1 + i]}<small>+1 ${drills[v]} · ${chapter[2 + i][1]}</small></button>`,
    );
    choice.innerHTML = `<div class="group-chat">
      <h2>02 / Los Pibardos · 4 en línea</h2>
      <p><b>${rival.name}</b>${events[event][0]}</p>
      <p><b>${sender.name}</b>${chapter[1]}</p>
      </div><small>Tu respuesta define dónde empieza la misión opcional.</small>
      <div class="row">${replies.join("")}</div>`;
    choice.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach(
      (b, i) =>
        (b.onclick = () => {
          voiceChannel.play(id, "career", career.rival);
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
    if (progress === 2)
      choice.insertAdjacentHTML(
        "afterbegin",
        `<div class="group-chat"><p><b>Misión cumplida · +1 Técnica</b>${chapter[5]}</p></div>`,
      );
  }
  if (n < 4) {
    const task =
      progress === 1
        ? chapter[4]
        : s.answers[n] === 0
          ? chapter[2]
          : chapter[3];
    neighborhood(view, {
      mission:
        s.answers.length > n && progress < 2
          ? {
              title: chapter[0],
              message: chapter[1],
              place: task[0],
              action: task[1],
              progress,
              advance: () => {
                saveJournal(
                  id,
                  log.slice(0, n) + (progress + 1) + log.slice(n + 1),
                );
                render();
              },
            }
          : undefined,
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
