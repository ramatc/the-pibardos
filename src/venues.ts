import { queueArt } from "./stage.ts";
import { c, rect, text, ink, gold, paper } from "./stage.ts";
import { exchange } from "./roster.ts";
export const venues = [
  ["LARRAP", "DONDE EMPEZÓ TODO", "__LARRAP_PNG__"],
  ["EL MC", "EL BAJÓN SAGRADO", "__MC_PNG__"],
  ["FÁBRICA DHARMA", "TURNO NOCHE", "__DHARMA_PNG__"],
  ["ERROR 500", "VIERNES EN PRODUCCIÓN", "__ERROR_PNG__"],
  ["GESELL", "SIN CONTROL", "__GESELL_PNG__"],
].map(([name, subtitle, data]) => {
  const image = new Image();
  queueArt(image, data);
  return { name, subtitle, image };
});
export function venueStrip(selected: number) {
  rect(208, 7, 416, 78, ink);
  text("1–5  /  ESCENARIO", 222, 25, 11, paper, "left");
  text(venues[selected].name, 612, 26, 15, gold, "right");
  venues.forEach(({ image }, i) => {
    const x = 214 + 81 * i,
      color = i === selected ? gold : "#564968";
    rect(x, 33, 77, 48, color);
    if (image.naturalWidth) c.drawImage(image, x + 2, 35, 73, 44);
    rect(x, 33, 16, 16, color);
    text(String(i + 1), x + 8, 45, 12, i === selected ? ink : paper);
  });
}
export function faceoff(ids: number[], index: number, venue: number) {
  const [a, b] = ids;
  if (venue === 1)
    return [
      "El que pierde paga el bajón.",
      [
        "¿Con papas grandes?",
        "¿Y si pago con un beat?",
        "Dale. Ya pedí dos combos.",
        "¿Puede ser para llevar?",
      ][b],
    ];
  if (venue === 2)
    return [
      "¿Quién dejó el horno prendido?",
      b === 3 ? "No fui. Tenía un cumple." : "El pan se saca con guantes.",
    ];
  if (venue === 3) {
    if (ids.includes(0) && ids.includes(2))
      return ids.map((id) =>
        id === 0 ? "En mi máquina anda." : "Entonces peleamos en la tuya.",
      );
    return ["¿Quién subió esto un viernes?", "No mires el historial."];
  }
  if (venue === 4) {
    if (a !== b && ids.includes(0))
      return ids.map(
        (id) =>
          [
            "Al final vine, manga de giles.",
            "Te guardé un lugar en el tema.",
            "Hubieras venido, boludo.",
            "Estuvo bueno el viaje.",
          ][id],
      );
    return ["¿Una última y volvemos?", "Eso dijiste ayer."];
  }
  return exchange(ids, index);
}
const scaledStage = document.createElement("canvas");
scaledStage.width = 640;
scaledStage.height = 360;
let cachedVenue = -1;
export function arena(
  fallback: HTMLCanvasElement,
  t: number,
  venue: number,
  ids: number[],
  knockout = false,
) {
  const image = venues[venue].image;
  if (!image.naturalWidth) {
    c.drawImage(fallback, 0, 0);
    return;
  }
  if (cachedVenue !== venue) {
    const surface = scaledStage.getContext("2d")!;
    surface.imageSmoothingEnabled = c.imageSmoothingEnabled;
    surface.drawImage(image, 0, 0, 640, 360);
    cachedVenue = venue;
  }
  c.drawImage(scaledStage, 0, 0);
  switch (venue) {
    case 1:
      for (let i = 0; i < 12; i++) {
        const h = (Math.floor(t / 3) + i * 9) % 34;
        rect(
          257 + (i % 4) * 8 + Math.round(3 * Math.sin(h / 5 + i)),
          194 - h,
          4,
          3,
          "#fff5cf65",
        );
      }
      if (t % 240 < 7) rect(223, 108, 201, 48, "#ffc74935");
      if (knockout) {
        rect(241, 158, 158, 22, "#130e28");
        rect(241, 158, 158, 2, gold);
        text("¡K.O.! · 99 PAPAS GRANDES", 320, 174, 10, gold);
      } else if (t % 480 > 350) {
        rect(283, 164, 74, 15, ink);
        text(ids.includes(0) ? "DODO · 01" : "PEDIDO 404", 320, 175, 10, gold);
      }
      return;
    case 2:
      for (let i = 0; i < 8; i++) {
        const x = ((Math.floor(t / 2) + 88 * i) % 704) - 42;
        rect(x, 216, 34, 6, "#713322");
        rect(x + 2, 211, 30, 9, "#cf6a2a");
        rect(x + 5, 209, 24, 8, "#ffba50");
        for (let j = 0; j < 3; j++) rect(x + 9 + j * 7, 210, 3, 5, "#fff3a2");
      }
      for (const x of [10, 580])
        rect(x, 178, 50, 27, t % 19 < 9 ? "#ff902426" : "#ff902410");
      return;
    case 3:
      rect(245, 88, 150, 17, "#101126");
      text(
        ids.includes(0) && ids.includes(2)
          ? "CODE REVIEW"
          : ["BUILD FAILED", "TODO: FIX LATER", "RETRYING..."][
              Math.floor(t / 105) % 3
            ],
        320,
        100,
        11,
        "#68ffeb",
      );
      for (let i = 0; i < 12; i++)
        rect(
          i % 2 ? 608 : 25,
          145 + Math.floor(i / 2) * 9,
          5,
          2,
          (t + 13 * i) % 37 < 22 ? "#52fcdc" : "#ef415f",
        );
      if (t % 180 < 6) rect(216, 110 + (t % 6) * 6, 209, 3, "#42fff575");
      return;
    case 4:
      for (let i = 0; i < 38; i++)
        rect(
          (i * 83 + Math.floor(t / 5)) % 640,
          161 + ((i * 31) % 21),
          4 + (i % 10),
          1,
          Math.sin(i + t / 18) > 0 ? "#fff7c598" : "#ffd99944",
        );
      for (let i = 0; i < 3; i++) {
        const x = 660 - ((Math.floor(t / 3) + i * 31) % 780),
          y = 84 + i * 11 + Math.round(4 * Math.sin(t / 25 + i));
        rect(x, y, 3, 2, ink);
        for (const dx of [-4, 3])
          rect(x + dx, y + (t % 44 < 22 ? -2 : 1), 4, 1, ink);
      }
      return;
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 107 + Math.floor(t / 4)) % 640,
      y = 240 - ((i * 71 + Math.floor(t / 2)) % 174);
    rect(x, y, 2, 2, "#ffe5aa9a");
  }
  for (const x of [34, 604]) {
    c.fillStyle = "#ffc55617";
    c.beginPath();
    c.arc(x, 44, 24 + 3 * Math.sin(t * 0.157), 0, Math.PI * 2);
    c.fill();
  }
}
