import { queueArt } from "./stage.ts";
import { c, rect, text, ink, gold, paper } from "./stage.ts";
import { exchange } from "./roster.ts";
export const venues = [
  ["LARRAP", "DONDE EMPEZÓ TODO", "__LARRAP_PNG__"],
  ["EL MC", "EL BAJÓN SAGRADO", "__MC_PNG__"],
  ["FÁBRICA DHARMA", "TURNO NOCHE", "__DHARMA_PNG__"],
  ["ERROR 500", "VIERNES EN PRODUCCIÓN", "__ERROR_PNG__"],
  ["GESELL", "SIN CONTROL", "__GESELL_PNG__"],
  ["ANDÉN DE LINIERS", "ÚLTIMO TREN", "__LINIERS_PNG__"],
  ["POTRERO DE MATADEROS", "HASTA QUE APAGUEN LA LUZ", "__POTRERO_PNG__"],
  ["TERRAZA DE NAÓN", "SE ARMÓ ARRIBA", "__NAON_PNG__"],
  ["PIZZERÍA DE GUARDIA", "ÚLTIMA PORCIÓN", "__PIZZERIA_PNG__"],
  ["GYM ATENEO", "LA ÚLTIMA SERIE", "__ATENEO_PNG__"],
].map(([name, subtitle, data]) => {
  const image = new Image();
  queueArt(image, data);
  return { name, subtitle, image };
});
const venueKeys = "1234567890";
const venueStripX = 214;
const venueStripY = 33;
const venueStripHeight = 48;
const venueCardStep = Math.floor(405 / venues.length);

export function venueFromKey(code: string) {
  if (!/^Digit[0-9]$/.test(code)) return;
  const index = venueKeys.indexOf(code.slice(-1));
  return index < venues.length ? index : undefined;
}

export function venueAtPoint(x: number, y: number) {
  if (y < venueStripY || y >= venueStripY + venueStripHeight) return;
  const index = Math.floor((x - venueStripX) / venueCardStep);
  return index >= 0 && index < venues.length ? index : undefined;
}

export function venueStrip(selected: number) {
  rect(208, 7, 416, 78, ink);
  text("1–9, 0  /  ESCENARIO", 222, 25, 11, paper, "left");
  text(venues[selected].name, 612, 26, 15, gold, "right");
  venues.forEach(({ image }, i) => {
    const x = venueStripX + venueCardStep * i,
      color = i === selected ? gold : "#564968";
    const width = venueCardStep - 4;
    rect(x, venueStripY, width, venueStripHeight, color);
    rect(x + 1, venueStripY + 1, width - 2, venueStripHeight - 2, ink);
    if (image.naturalWidth) {
      const thumbnailWidth = width - 4;
      const thumbnailHeight = Math.round(thumbnailWidth * image.naturalHeight / image.naturalWidth);
      c.drawImage(image, x + 2, venueStripY + 3, thumbnailWidth, thumbnailHeight);
    }
    text(venueKeys[i], x + width / 2, venueStripY + 41, 12, i === selected ? gold : paper);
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
function beachFlyover(t: number) {
  const x = 320 + Math.round(55 * Math.sin(t / 42));
  const y = 181 + Math.round(3 * Math.sin(t / 16));
  // Tow line and a twin-stripe crop duster above the round card.
  rect(x + 82, y, 26, 1, ink);
  rect(x + 105, y - 8, 4, 10, "#db4133");
  rect(x + 105, y - 2, 32, 6, ink);
  rect(x + 106, y - 2, 30, 4, gold);
  rect(x + 118, y - 6, 10, 4, ink);
  rect(x + 120, y - 5, 6, 3, "#87eafb");
  rect(x + 115, y + 1, 12, 3, "#db4133");
  rect(x + 112, y + 4, 10, 2, ink);
  const blade = 3 + Math.round(4 * Math.abs(Math.sin(t / 3)));
  rect(x + 138, y - blade, 2, blade * 2, paper);
  rect(x - 84, y - 10, 168, 21, ink);
  rect(x - 82, y - 8, 164, 17, "#fff3c6");
  for (const edge of [-80, 76]) rect(x + edge, y - 8, 4, 17, "#f65343");
  text("¡UNA MÁS Y VOLVEMOS!", x, y + 5, 12, ink);
}

function larrapEncore(t: number, lizorzo: boolean) {
  rect(201, 169, 238, 24, ink);
  rect(201, 191, 238, 2, "#ff568b");
  for (let i = 0; i < 8; i++) {
    const levels = 3 + Math.round(2 * Math.sin(t / 6 + i * 1.3));
    for (let j = 0; j < levels; j++) {
      const color = j === 4 ? "#ff568b" : j === 3 ? gold : "#6ef1d8";
      for (const side of [-1, 1])
        rect(318 + side * (66 + i * 7), 186 - j * 3, 5, 2, color);
    }
  }
  text(lizorzo ? "¡OTRA, LIZORZO!" : "¡OTRA, OTRA!", 320, 185, 13, paper);
}

const scaledStage = document.createElement("canvas");
scaledStage.width = 640;
scaledStage.height = 360;
let cachedVenue = -1;
let moonlitBeach: HTMLCanvasElement | undefined;
function gesellNight(t: number) {
  if (!moonlitBeach) {
    moonlitBeach = document.createElement("canvas");
    moonlitBeach.width = 640;
    moonlitBeach.height = 360;
    const sky = moonlitBeach.getContext("2d")!;
    sky.drawImage(scaledStage, 0, 0);
    // Tint the original illustration once, before actors and effects.
    const light = sky.createLinearGradient(0, 50, 0, 360);
    light.addColorStop(0, "#091142");
    light.addColorStop(0.32, "#484aa2");
    light.addColorStop(0.41, "#2568a1");
    light.addColorStop(0.64, "#685995");
    light.addColorStop(1, "#9873a6");
    sky.globalCompositeOperation = "multiply";
    sky.fillStyle = light;
    sky.fillRect(0, 0, 640, 360);
    sky.globalCompositeOperation = "source-over";
    sky.fillStyle = "#07185472";
    sky.fillRect(0, 0, 640, 360);
    for (let i = 0; i < 85; i++) {
      const x = (i * 89) % 640,
        y = 70 + ((i * 37) % 75);
      if (y > 110 && (x < 248 || x > 500)) continue;
      sky.fillStyle = i % 4 ? "#c7dfffaa" : "#ffffff";
      sky.fillRect(x, y, i % 4 ? 1 : 2, 1);
    }
    const glow = (x: number, y: number, r: number, color: string) => {
      const halo = sky.createRadialGradient(x, y, 0, x, y, r);
      halo.addColorStop(0, color);
      halo.addColorStop(1, "transparent");
      sky.fillStyle = halo;
      sky.fillRect(x - r, y - r, r * 2, r * 2);
    };
    glow(456, 151, 49, "#83ceffeb");
    sky.fillStyle = "#fffde2";
    for (let j = -13; j <= 8; j++) {
      const w = Math.round(Math.sqrt(182 - j * j));
      sky.fillRect(456 - w, 151 + j, 2 * w, 1);
    }
    for (const [x, y] of [
      [107, 172],
      [115, 175],
      [134, 169],
      [150, 172],
      [164, 175],
      [180, 178],
      [192, 174],
      [201, 171],
      [213, 175],
      [223, 176],
      [232, 173],
      [241, 171],
    ]) {
      glow(x, y, 13, "#ff9225");
      sky.fillStyle = "#fff3a8";
      sky.fillRect(x - 2, y - 2, 4, 4);
    }
    glow(546, 143, 23, "#ffa546b0");
    sky.fillStyle = "#ffcf82";
    sky.fillRect(541, 138, 12, 9);
  }
  c.drawImage(moonlitBeach, 0, 0);
  for (let i = 0; i < 16; i++) {
    const x = 456 + Math.round(Math.sin(i * 13 + t / 25) * (7 + i));
    rect(x - 5, 160 + i * 2, 5 + ((i * 7) % 13), 1, "#bcefffaa");
  }
}

export const variantNames = [
  "BAJO LA LLUVIA",
  "MADRUGADA",
  "TURNO MADRUGADA",
  "CAÍDA DE PRODUCCIÓN",
  "NOCHE EN GESELL",
  "SERVICIO NOCTURNO",
  "LUZ DE CANCHA",
  "VENTANAS ENCENDIDAS",
  "HORNO ENCENDIDO",
  "CIERRE DE TURNO",
];

const lateStage = document.createElement("canvas");
lateStage.width = 640;
lateStage.height = 360;
let lateVenue = -1;

function lateLighting(venue: number) {
  if (lateVenue === venue) return;
  const bg = lateStage.getContext("2d")!;
  bg.save();
  bg.drawImage(scaledStage, 0, 0);
  bg.globalCompositeOperation = "multiply";
  bg.fillStyle = ["#6783d5", "#8273aa", "#4d7499", "#642442"][venue] ?? "#7485a7";
  bg.fillRect(0, 0, 640, 360);
  bg.globalCompositeOperation = "source-over";
  bg.fillStyle = ["#082e6466", "#23115350", "#07244155", "#32061755"][venue] ?? "#13243f50";
  bg.fillRect(0, 0, 640, 360);
  const restore = (x: number, y: number, w: number, h: number) =>
    bg.drawImage(scaledStage, x, y, w, h, x, y, w, h);
  const glow = (x: number, y: number, w: number, h: number, color: string) => {
    bg.save();
    bg.translate(x, y);
    bg.scale(w, h);
    bg.globalCompositeOperation = "screen";
    const halo = bg.createRadialGradient(0, 0, 0, 0, 0, 1);
    halo.addColorStop(0, color);
    halo.addColorStop(1, "transparent");
    bg.fillStyle = halo;
    bg.fillRect(-1, -1, 2, 2);
    bg.restore();
  };
  if (venue === 0) {
    for (const x of [38, 602]) {
      glow(x, 112, 90, 120, "#51dfffab");
      glow(x, 300, 115, 45, "#31adfc80");
    }
    glow(320, 116, 160, 65, "#c16cff88");
    for (let i = 0; i < 85; i++) {
      bg.fillStyle = i % 3 ? "#9defff4a" : "#e4baff4a";
      bg.fillRect((i * 151) % 640, 258 + ((i * 23) % 84), 6 + (i % 19), 1);
    }
  } else if (venue === 1) {
    restore(222, 108, 201, 48);
    glow(320, 132, 200, 72, "#ff366849");
    glow(320, 290, 102, 53, "#ff435166");
    for (const x of [81, 320, 558]) {
      glow(x, 99, 46, 35, "#ffa441bd");
      glow(x, 307, 49, 57, "#ff813550");
    }
    glow(23, 148, 82, 75, "#397cf69a");
    bg.fillStyle = "#fffedb";
    for (let i = 0; i < 22; i++)
      bg.fillRect(4 + ((i * 17) % 76), 117 + ((i * 13) % 38), 1, 1);
  } else if (venue === 2) {
    for (const x of [34, 606]) {
      glow(x, 197, 94, 95, "#ff5300e8");
      glow(x, 197, 43, 35, "#ffca41");
      glow(x, 302, 75, 60, "#ff713890");
      glow(x, 106, 155, 54, "#51bffb88");
    }
    for (const x of [142, 450]) glow(x, 116, 66, 67, "#ffcc6688");
    glow(320, 146, 172, 74, "#ffb15d45");
    // The factory clock reads 04:00.
    bg.fillStyle = "#d1ad7a";
    bg.beginPath();
    bg.arc(499, 121, 20, 0, 2 * Math.PI);
    bg.fill();
    bg.fillStyle = "#301e2d";
    for (let j = 0; j < 12; j++)
      bg.fillRect(
        Math.round(498 + 17 * Math.sin((j * Math.PI) / 6)),
        Math.round(120 + 17 * Math.cos((j * Math.PI) / 6)),
        2,
        2,
      );
    bg.fillRect(498, 108, 2, 14);
    for (let i = 0; i < 10; i++)
      bg.fillRect(499 + i, 121 + Math.floor(i / 2), 2, 2);
  } else if (venue === 3) {
    restore(217, 89, 205, 65);
    for (const x of [113, 526]) {
      bg.fillStyle = "#ff525a";
      bg.fillRect(x - 32, 94, 64, 4);
      glow(x, 98, 110, 57, "#ff1735ed");
      glow(x, 294, 102, 44, "#ff103f91");
    }
    for (const x of [25, 608]) glow(x, 170, 40, 120, "#ff134a75");
  } else if (venue === 6) {
    restore(0, 0, 49, 35);
    restore(590, 0, 50, 35);
    for (const x of [25, 614]) {
      glow(x, 25, 85, 100, "#ffcf8e85");
      glow(x, 284, 148, 62, "#efcf8c62");
    }
  } else if (venue === 7) {
    glow(320, 139, 240, 100, "#9661bf44");
    for (const [x, y] of [[28, 190], [186, 215], [312, 205], [617, 148]])
      glow(x, y, 32, 27, "#ffc78872");
  } else if (venue === 8) {
    glow(280, 224, 153, 69, "#ffc5757a");
    glow(280, 299, 155, 48, "#efb78154");
  } else if (venue === 9) {
    for (const x of [134, 320, 506]) {
      glow(x, 121, 124, 109, "#bce7ff4f");
      glow(x, 286, 106, 59, "#a4ceec46");
    }
  }
  bg.restore();
  lateVenue = venue;
}

function downpour(t: number) {
  for (let i = 0; i < 130; i++) {
    const y = (i * 53 + t * (4 + (i % 3))) % 345;
    const x = (i * 137 + 640 - Math.floor(y / 4)) % 640;
    for (let j = 0; j < 2 + (i % 3); j++)
      rect(x - j, y + 4 * j, 1, 4, i % 3 ? "#abefff65" : "#c2dcff38");
  }
  for (let i = 0; i < 26; i++) {
    const age = (i * 13 + t) % 24;
    if (age > 10) continue;
    const x = (i * 173) % 640,
      y = 264 + ((i * 31) % 71);
    rect(x - age, y, 2 * age + 1, 1, "#92dcff96");
    for (const d of [-1, 1])
      rect(
        x + d * Math.floor(age / 2),
        y - Math.round(Math.sin(age * 0.31) * 3),
        2,
        1,
        paper,
      );
  }
}

function liniersTrain(remaining: number) {
  const head = 670 - (108 - remaining) * 10;
  for (let car = 0; car < 3; car++) {
    const x = head + 108 * car;
    rect(x + 2, 214, 101, 40, "#172636");
    rect(x + 5, 217, 98, 29, "#526e87");
    rect(x + 3, 243, 100, 4, "#348d9b");
    for (let i = 0; i < 5; i++) {
      const w = x + 10 + 17 * i;
      rect(w, 222, 13, 12, "#222e48");
      rect(w + 1, 223, 11, 2, "#b0ded7");
    }
    for (const wheel of [21, 87]) rect(x + wheel, 251, 10, 5, "#141b29");
  }
  rect(head + 3, 237, 4, 3, "#fff1b8");
  // Platform pillars stay in front of the passing train.
  for (const x of [0, 608])
    c.drawImage(scaledStage, x, 212, 32, 46, x, 212, 32, 46);
}

export function arena(
  fallback: HTMLCanvasElement,
  t: number,
  venue: number,
  ids: number[],
  knockout = false,
  round = 1,
  roundBreak = 0,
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
  if (venue === 5) {
    c.drawImage(scaledStage, 0, 0);
    if (roundBreak) liniersTrain(roundBreak);
    if (t) {
      for (let i = 0; i < 42; i++) {
        const y = (i * 53 + Math.floor(t * (3 + (i % 3)))) % 346;
        const x = (i * 173 + 640 - Math.floor(y / 4)) % 640;
        rect(x, y, 1, 4, "#a0d4fb40");
      }
    }
    return;
  }
  const late = round > 1;
  if (!late) c.drawImage(scaledStage, 0, 0);
  else if (venue === 4) gesellNight(t);
  else {
    lateLighting(venue);
    c.drawImage(lateStage, 0, 0);
    if (venue === 0) downpour(t);
  }
  switch (venue) {
    case 6:
    case 7:
    case 8:
    case 9:
      return;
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
      if (!late && t % 240 < 7) rect(223, 108, 201, 48, "#ffc74935");
      if (knockout) {
        rect(241, 158, 158, 22, "#130e28");
        rect(241, 158, 158, 2, gold);
        text("¡K.O.! · 99 PAPAS GRANDES", 320, 174, 10, gold);
      } else if (late) {
        rect(250, 162, 140, 18, ink);
        text("03:17  /  ABIERTO 24 H", 320, 175, 10, gold);
      } else if (t % 480 > 350) {
        rect(283, 164, 74, 15, ink);
        text(ids.includes(0) ? "DODO · 01" : "PEDIDO 404", 320, 175, 10, gold);
      }
      return;
    case 2:
      if (late) {
        for (const x of [24, 614])
          for (let i = 0; i < 14; i++) {
            const rise = (Math.floor(t / 2) + i * 7) % 86;
            rect(
              x + Math.round(Math.sin(rise / 11) * 7) - 4,
              175 - rise,
              7 + (i % 7),
              5,
              "#e6fcff36",
            );
          }
      }
      for (let i = 0; i < 8; i++) {
        const x = ((Math.floor(t / 2) + 88 * i) % 704) - 42;
        if (knockout) {
          rect(x, 216, 34, 6, "#25192a");
          rect(x + 2, 211, 30, 9, "#422330");
          rect(x + 5, 209, 24, 8, "#24192b");
          for (let j = 0; j < 3; j++) {
            rect(x + 9 + j * 7, 210, 3, 5, "#df6537");
            const rise = (Math.floor(t / 2) + i * 5 + j * 9) % 27;
            rect(
              x + 14 + Math.round(4 * Math.sin(rise / 4)),
              204 - rise,
              4 + Math.floor(rise / 6),
              4,
              "#dfd4ce88",
            );
          }
          continue;
        }
        rect(x, 216, 34, 6, "#713322");
        rect(x + 2, 211, 30, 9, "#cf6a2a");
        rect(x + 5, 209, 24, 8, "#ffba50");
        for (let j = 0; j < 3; j++) rect(x + 9 + j * 7, 210, 3, 5, "#fff3a2");
      }
      if (knockout) {
        rect(235, 68, 170, 23, ink);
        for (const x of [239, 393]) {
          rect(x, 72, 8, 15, "#ff762d");
          rect(x + 2, 74, 4, 6, ink);
          rect(x + 2, 82, 4, 3, ink);
        }
        text("¡SE QUEMÓ EL PAN!", 320, 84, 13, gold);
      }
      for (const x of [10, 580])
        rect(x, 178, 50, 27, t % 19 < 9 ? "#ff902426" : "#ff902410");
      return;
    case 3:
      if (knockout) {
        rect(233, 69, 174, 23, "#ff5269");
        rect(235, 71, 170, 19, "#230f22");
        rect(235, 71, 41, 19, "#ff5269");
        text("404", 255, 85, 13, ink);
        text("HP NOT FOUND", 341, 85, 13, paper);
        for (const x of [25, 608]) {
          for (let i = 0; i < 6; i++) {
            rect(x - 2, 143 + i * 9, 9, 6, "#ff284733");
            rect(x, 145 + i * 9, 5, 2, "#ff5269");
          }
        }
        return;
      }
      if (late) {
        rect(224, 89, 192, 17, "#37091a");
        text("PRODUCCIÓN FUERA DE LÍNEA", 320, 101, 11, "#ff8790");
        for (const x of [25, 608])
          for (let i = 0; i < 6; i++) rect(x, 145 + i * 9, 6, 3, "#ff4249");
        for (let i = 0; i < 4; i++)
          rect(
            225,
            109 + ((i * 13 + Math.floor(t / 4)) % 38),
            188,
            1,
            "#ff52694d",
          );
        return;
      }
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
      if (knockout) beachFlyover(t);
      return;
  }
  if (knockout) larrapEncore(t, ids.includes(1));
  if (late) return;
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
