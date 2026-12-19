import { queueArt } from "./stage.ts";
import { tones } from "./fighter.ts";
export const crew = [
  {
    name: "RAMA",
    alias: "DODO",
    lines: ["Una serie más", "y vamos a bajonear."],
    color: tones[0],
  },
  {
    name: "LIZORZO",
    alias: "EL DUEÑO DEL BEAT",
    lines: ["Vos tirá la primera.", "Yo pongo el beat."],
    color: tones[1],
  },
  {
    name: "GASTY",
    alias: "EL TORITO DE MATADEROS",
    lines: ["¡Chicago, papá!", "Hoy se juega de local."],
    color: "#6cea93",
  },
  {
    name: "LLANOS",
    alias: "CHICO BESTIA",
    lines: ["Hoy no puedo, tengo", "el cumple de mi hermana."],
    color: "#ff7878",
  },
];

export const panels = [new Image(), new Image()];
queueArt(panels[0], "__DUO_PNG__");
queueArt(panels[1], "__DUO2_PNG__");
const pairs: Record<string, string[][]> = {
  "01": [
    [
      "Pensar que nos hicimos amigos acá.",
      "Acá se arreglan las cosas rapeando.",
    ],
    ["¿Arranco DODO.exe?", "Dale, yo pongo el beat."],
  ],
  "02": [
    ["Si perdés, te cierro el pull request.", "Primero aprendé a programar."],
    ["¿Una más y vamos a bajonear?", "Una ranked y salimos."],
  ],
  "03": [
    ["¿No te vas a calentar nunca?", "No."],
    ["¿Hoy sí te quedás?", "Cumple de mi hermano."],
  ],
  "12": [
    ["Es un juego, hermano.", "No entendés, es ranked."],
    ["¿Te tiro un beat?", "Tocá una de Chicago."],
  ],
  "13": [
    ["Estamos para tomar algo, no para pelear.", "Y sí."],
    ["¿Te quedás al freestyle?", "Cumple de mi hermana."],
  ],
  "23": [
    ["¿Otra, Chico Bestia?", "Mañana laburo."],
    ["El Torito no se baja.", "Yo sí. Tengo un cumple."],
  ],
};
export function exchange(ids: number[], index: number) {
  const [a, b] = ids;
  if (a === b) return ["¿Otra vez vos?", "Mirá quién habla."];
  const variants = pairs[[Math.min(a, b), Math.max(a, b)].join("")];
  const lines = variants[index % variants.length];
  return a < b ? lines : [lines[1], lines[0]];
}
export const wins = [
  "¿Vamos a bajonear? Invita el que perdió.",
  "Te marqué el ritmo desde el primer round.",
  "¡Chicago, papá!",
  "¿Terminamos?",
];

// Row: speaker. Column: rival, including mirror matches.
export const taunts = [
  [
    "¿Quién pidió dos DODO?",
    "¿Se te rayó el disco, Lizo?",
    "¡Torito, esto no es ranked!",
    "¿Hoy cumple todo Naón?",
  ],
  [
    "DODO, entrás a destiempo.",
    "¿Vos sos el remix?",
    "Torito, te falta ritmo.",
    "¿Te canto el feliz cumple?",
  ],
  [
    "¡DODO, bajá de la tribuna!",
    "¡Tocá una de Chicago!",
    "¿Dos toritos de local?",
    "¡Atajá esta, Chico Bestia!",
  ],
  [
    "DODO, ¿falta mucho?",
    "Lizo, poné el último tema.",
    "Torito, hoy te atajo todo.",
    "¿Vos vas al otro cumple?",
  ],
];
