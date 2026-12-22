export type Album = {
  cards: number;
  winners: number;
  meals: number;
  torito?: true;
  pets?: number;
  mega?: true;
  bug?: true;
  fries?: true;
};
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
  [
    "EL TORITO DE MATADEROS",
    "El Torito quiere un combo doble sin ceder un round.",
    "Ganá 2–0 con Gasty en el Mc.",
    1,
  ],
  [
    "NANO, EL QUINTO PIBARDO",
    "En Larrap, Lizo no puede ceder ni un round.",
    "Ganá 2–0 con Lizorzo en Larrap.",
    0,
  ],
  [
    "CHIQUI",
    "Alguien sigue el aroma de las papas cuando canta Lizo.",
    "Ganá con Lizorzo en el Mc.",
    1,
  ],
  [
    "BIGGIE",
    "Un último tema de Lizo frente al mar.",
    "Ganá con Lizorzo en Gesell.",
    4,
  ],
  [
    "MEGA HAMBURGUESA",
    "Hay un pedido pendiente en el Salón de la Fama.",
    "Vencé al jefe del Mc en tres series.",
    1,
  ],
  [
    "BUG DE PRODUCCIÓN",
    "Un error espera en el Salón de la Fama.",
    "Aplicá tres parches contra el jefe de Error 500.",
    3,
  ],
  [
    "¡SALVÁ LAS PAPAS!",
    "Dos bigotes sospechosos rondan el pedido.",
    "Salvá cinco porciones en el Salón de la Fama.",
    1,
  ],
] as const;

export const chiquiIndex = 9;
export const friesIndex = 13;
export const codeReviewIndex = 4;
export const bugIndex = 12;
export const megaIndex = 11;
export const stickerInfo = [
  ["Épica", "Momentos históricos", "Esta vez DODO salió en la foto de Gesell."],
  ["Rara", "Escenarios", "Ya conocen el pedido de los cuatro de memoria."],
  ["Épica", "Los Pibardos", "El último acorde todavía retumba en Larrap."],
  ["Épica", "Los Pibardos", "Llanos cerró el turno con el marcador en cero."],
  [
    "Rara",
    "Logros secretos",
    "Dos revisores. Ninguno aprueba los cambios del otro.",
  ],
  [
    "Común",
    "Momentos históricos",
    "Una noche en Larrap y una amistad que sigue.",
  ],
  ["Legendaria", "Los Pibardos", "Cuatro campeones y una sola mesa en el Mc."],
  [
    "Épica",
    "Los Pibardos",
    "Dos rounds, dos medallones y la tribuna de Chicago de pie.",
  ],
  [
    "Épica",
    "Mascotas",
    "Nano se sabe el estribillo. Entra justo después del segundo round.",
  ],
  [
    "Común",
    "Mascotas",
    "Chiqui encontró el mejor lugar del Mc: la caja vacía de las papas.",
  ],
  [
    "Rara",
    "Mascotas",
    "Biggie se durmió con el ruido del mar y los aplausos de la final.",
  ],
  [
    "Legendaria",
    "Jefes bonus",
    "Pidieron un combo grande. Nadie avisó que venía con guantes.",
  ],
  [
    "Legendaria",
    "Jefes bonus",
    "En mi máquina funcionaba. Ahora también en producción.",
  ],
  [
    "Épica",
    "Desafíos",
    "Chiqui hizo de campana. Biggie ya tenía la pata en la bolsa.",
  ],
] as const;

// The original seven bits are also read by earlier builds.
const firstPetCard = 8;
export function ownsSticker(album: Album, index: number) {
  if (index === friesIndex) return album.fries === true;
  if (index === bugIndex) return album.bug === true;
  if (index === megaIndex) return album.mega === true;
  if (index >= firstPetCard)
    return !!((album.pets ?? 0) & (1 << (index - firstPetCard)));
  return index === 7 ? album.torito === true : !!(album.cards & (1 << index));
}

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
    human && stage === 1 && winner === 2 && sweep,
    human && winner === 1 && stage === 0 && sweep,
    human && winner === 1 && stage === 1,
    human && winner === 1 && stage === 4,
  ];
  const fresh = stickers.filter((_, i) => earned[i] && !ownsSticker(album, i));
  earned.forEach((yes, i) => {
    if (!yes) return;
    if (i >= firstPetCard)
      album.pets = (album.pets ?? 0) | (1 << (i - firstPetCard));
    else if (i === 7) album.torito = true;
    else album.cards |= 1 << i;
  });
  return fresh;
}
