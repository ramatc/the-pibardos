export type Album = { cards: number; winners: number; meals: number };
export const stickers = [
  [
    "AHORA SÍ FUI A GESELL",
    "DODO tiene un viaje pendiente.",
    "Ganá con Rama en Gesell.",
    4,
  ],
  [
    "EL BAJÓN ES SAGRADO",
    "Volvé al Mc. Muchas veces.",
    "Completá diez partidas en el Mc.",
    1,
  ],
  [
    "VOLVIÓ EL VIEJO LIZO",
    "El último golpe tiene que sonar a 925.",
    "Ganá con el ultimate de Lizorzo.",
    0,
  ],
  [
    "EMPLEADO DEL MES",
    "Turno perfecto para Llanos.",
    "Ganá 2–0 con Llanos en Dharma.",
    2,
  ],
  [
    "CODE REVIEW",
    "DODO y el Torito tienen un error que resolver.",
    "Rama contra Gasty en Error 500.",
    3,
  ],
  [
    "DONDE EMPEZÓ TODO",
    "Dos amigos vuelven al primer escenario.",
    "Rama contra Lizorzo en Larrap.",
    0,
  ],
  [
    "LOS PIBARDOS",
    "A todos les toca levantar la copa.",
    "Ganá con los cuatro luchadores.",
    4,
  ],
] as const;

export function collectCards(
  album: Album,
  stage: number,
  winner: number,
  opponent: number,
  sweep: boolean,
  ultimate: boolean,
  human: boolean,
) {
  if (stage === 1) album.meals = Math.min(10, album.meals + 1);
  if (human) album.winners |= 1 << winner;
  const pair = (1 << winner) | (1 << opponent);
  const earned = [
    human && stage === 4 && winner === 0,
    album.meals === 10,
    human && winner === 1 && ultimate,
    human && stage === 2 && winner === 3 && sweep,
    human && stage === 3 && pair === 5,
    stage === 0 && pair === 3,
    album.winners === 15,
  ];
  const fresh = stickers.filter(
    (_, i) => earned[i] && !(album.cards & (1 << i)),
  );
  earned.forEach((yes, i) => {
    if (yes) album.cards |= 1 << i;
  });
  return fresh;
}
