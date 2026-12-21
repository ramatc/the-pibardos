import { c, ink, paper, gold, rect, text } from "./stage.ts";
import { draw, tones } from "./fighter.ts";
import { portrait } from "./larrap.ts";
import { sound } from "./audio.ts";
import { queueArt } from "./stage.ts";
import type { Match } from "./core.ts";

import { crew, panels } from "./roster.ts";
export const titles = [
  "EL ÚLTIMO DEPLOY",
  "925 · VOLVIÓ EL VIEJO LIZORZO",
  "PENTAKILL DE MATADEROS",
  "TURNO COMPLETO EN DHARMA",
];
export function stinger(id: number, t: number) {
  if (id >= 2) {
    if (t === 0)
      sound(id === 2 ? 130 : 420, id === 2 ? 370 : 720, 0.5, 0.06, "triangle");
    if ([30, 42, 54, 66, 78].includes(t))
      sound(
        id === 2 ? 160 : 220,
        t === 78 ? 35 : 82,
        t === 78 ? 0.7 : 0.16,
        0.13,
        "triangle",
      );
    return;
  }
  if (!t) sound(id ? 220 : 730, id ? 660 : 90, 0.45, 0.1, "triangle");
  if ([30, 42, 54, 66].includes(t))
    sound(id ? 160 : 420, id ? 38 : 140, 0.16, 0.11, id ? "sine" : "triangle");
  if (t === 78) sound(id ? 124 : 300, 32, 0.65, 0.2, id ? "sine" : "sawtooth");
}
const ninaSheet = new Image();
queueArt(ninaSheet, "__NINA_PNG__");
// Source rectangles end at the paw line. The airborne poses extend past the cell gutters.
const ninaFrames = [
  [60, 45, 412, 390],
  [535, 173, 452, 258],
  [1030, 65, 480, 370],
  [8, 607, 526, 248],
  [545, 624, 450, 312],
  [1094, 580, 396, 360],
];

function ninaPose(
  frame: number,
  x: number,
  y: number,
  dir: number,
  scale: number,
) {
  if (!ninaSheet.naturalWidth) return;
  const [sx, sy, w, h] = ninaFrames[frame];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  const width = Math.round(w * scale),
    height = Math.round(h * scale);
  c.drawImage(
    ninaSheet,
    sx,
    sy,
    w,
    h,
    -Math.round(width / 2),
    -height,
    width,
    height,
  );
  c.restore();
}

function ninaAssist(t: number, dir: number) {
  const jump = Math.max(0, Math.min(1, (t - 58) / 40));
  const rise = Math.sin(Math.PI * jump);
  const x = 320 + dir * (-122 + 157 * jump + 22 * rise);
  const frame =
    t < 43
      ? 0
      : t < 58
        ? 1
        : t < 69
          ? 2
          : t < 85
            ? 3
            : t < 98
              ? 4
              : t < 108
                ? 5
                : 0;
  const y = 315 - 52 * rise;
  const shadow = Math.round(33 - 18 * rise);
  rect(Math.round(x) - shadow, 311, 2 * shadow, 5, "#10081599");
  // One light for every year together, following the path of the leap.
  for (let j = 0; j < 18; j++) {
    const u = j / 18;
    if (u > jump || t < 58) break;
    const arc = Math.sin(Math.PI * u);
    const px = Math.round(320 + dir * (-122 + 157 * u + 22 * arc));
    const py = Math.round(290 - 52 * arc + 6 * Math.sin(j * 4 + t / 7));
    const size = j % 3 === 0 ? 3 : 1;
    c.save();
    c.globalAlpha = Math.max(0, 1 - (t - 78 - u * 18) / 22);
    rect(px - size, py, size * 2 + 1, 1, gold);
    rect(px, py - size, 1, size * 2 + 1, paper);
    c.restore();
  }
  ninaPose(frame, x, y, dir, 0.175);
  if (t >= 78 && t < 92) {
    const age = t - 78;
    c.save();
    c.translate(320 + dir * (23 + age * 6), 241 - age * 2);
    c.scale(dir, 1);
    c.globalAlpha = 1 - age / 14;
    for (let i = -1; i <= 1; i++) {
      for (let j = 0; j < 11; j++)
        rect(j * 3, i * 6 - Math.round((j * j) / 6), 4, 2, i ? gold : paper);
    }
    c.restore();
  }
}
export function finisher(m: Match, still: boolean, damage: number) {
  if (!m.cinema) return;
  const { id: side, t } = m.cinema,
    id = m.p[side].kind,
    col = tones[id],
    rival = 1 - side;
  const hit = t >= 78;
  if (still) {
    rect(0, 0, 640, 360, ink);
    rect(32, 59, 242, 242, col);
    portrait(panels[id >> 1], id % 2, 35, 62, 236);
    if (id === 0) {
      ninaPose(0, 246, 300, 1, 0.31);
      text("RAMA + NINA", 452, 132, 25, col);
    } else text(crew[id].name, 452, 132, 34, col);
    text(crew[id].alias, 452, 160, 15, paper);
    text("DEFINITIVA", 452, 220, 16, gold);
    text(damage + " DAÑO", 452, 259, 25, paper);
    text(titles[id], 320, 337, 22, paper);
    return;
  }
  rect(0, 0, 640, 360, ["#24083b", "#041432", "#03261d", "#311415"][id]);
  if (id === 2) {
    for (let j = 0; j < 10; j++) {
      rect(j * 72, 42, 34, 277, "#09130f");
      rect(j * 72, 265 + Math.sin(j + t * 0.24) * 9, 34, 46, "#185635");
    }
    for (let n = 0; n < 58; n++)
      rect(
        (n * 31 + t * 2) % 640,
        42 + ((n * 59 + t * 3) % 270),
        5,
        9,
        n % 2 ? col : paper,
      );
  } else if (id === 3) {
    for (const y of [130, 284]) {
      rect(0, y, 640, 21, "#090714");
      for (let j = 0; j < 11; j++) {
        const x = ((j * 66 + t * 3) % 720) - 50;
        rect(x, y - 13, 39, 13, "#ba6230");
        rect(x + 4, y - 17, 31, 12, "#ffbf62");
        for (let k = 0; k < 3; k++) rect(x + 7 + 10 * k, y - 16, 4, 6, paper);
        rect(x, y + 6, 44, 4, "#633740");
      }
    }
  } else if (id === 1) {
    for (let j = 0; j < 6; j++) {
      const x = 64 + 104 * j;
      c.fillStyle = "#6ce3ff20";
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x - 90 + Math.sin(t / 20 + j) * 70, 360);
      c.lineTo(x + 24 + Math.sin(t / 20 + j) * 70, 360);
      c.fill();
    }
    for (let j = 0; j < 80; j++) {
      const h =
        5 + Math.abs(Math.sin(j * 0.5 + t / 6) * Math.cos(j * 0.11)) * 65;
      rect(8 * j, 304 - h, 5, h, "#2bb9ff77");
    }
  } else {
    const code = [
      "git push",
      "if (!ok) throw",
      "0x404",
      "npm run build",
      "exit(1)",
      "DODO",
      "FATAL",
      "// TODO",
    ];
    for (let j = 0; j < 42; j++) {
      const x = ((j * 149 + Math.floor(t / 5) * 7) % 740) - 50;
      text(code[j % 8], x, 50 + ((j * 43 + t * 2) % 246), 12, "#d797ff65");
    }
  }
  if (t < 30) {
    const slide = Math.max(0, 10 - t) ** 2;
    const x = id ? 347 + slide : -2 - slide;
    for (let j = 0; j < 14; j++) {
      const shift = (t * 14 + j * 51) % 860;
      rect(
        id ? shift - 180 : 640 - shift,
        54 + j * 19,
        110 + (j % 4) * 25,
        2,
        col + "50",
      );
    }
    portrait(panels[id >> 1], id % 2, x, 37, 286);
    if (id === 0) ninaPose(0, 299, 318, 1, 0.34);
    const mid = id ? 170 : 465;
    rect(mid - 113, 61, 226, 24, ink);
    text(crew[id].alias, mid, 79, 15, col);
    text(["404", "925", "×5", "18:00"][id], mid, 187, id === 3 ? 72 : 92, col);
    text(
      [
        "RAMA + NINA",
        "Bueno, una sola pelea.",
        "¡Chicago, papá!",
        "Terminé el turno.",
      ][id],
      mid,
      226,
      18,
      paper,
    );
  } else {
    const a = m.p[side],
      b = m.p[rival],
      dir = side ? -1 : 1;
    const pulse = (t - 30) % 12;
    if (hit && t < 100) {
      const age = t - 78;
      c.save();
      c.translate(320, 224);
      c.scale(dir, 1);
      c.globalAlpha = (1 - age / 22) * 0.68;
      for (let j = 0; j < 12; j++) {
        const y = (j - 6) * 14;
        rect(
          age * 9 - 130 + ((j * 53) % 81),
          y,
          100 + ((j * 37) % 160),
          2 + (j % 3),
          j % 3 ? col : paper,
        );
      }
      c.restore();
    }
    const punch = pulse < 7 || hit;
    const offset = hit ? Math.min(130, (t - 78) * 6) : pulse < 4 ? 10 : 0;
    const target = 320 + dir * (34 + offset);
    c.save();
    const punchZoom = hit
      ? Math.max(0, 1 - (t - 78) / 22) * 0.16
      : 0.045 * Math.max(0, 1 - pulse / 6);
    c.translate(320, 224);
    c.scale(1 + punchZoom, 1 + punchZoom);
    c.translate(-320, -224);
    draw(
      {
        ...b,
        x: target,
        y: hit ? Math.max(0, 42 - (t - 94) ** 2 / 6) : 0,
        face: -dir,
        pose: t > 106 ? "down" : "hurt",
        action: null,
        flash: 0,
      },
      rival,
      t,
    );
    draw(
      {
        ...a,
        x: 320 - dir * (punch ? 29 : 46),
        y: 0,
        face: dir,
        pose: t > 99 ? "idle" : punch ? "active" : "wind",
        action: t > 99 ? null : pulse < 4 ? "g" : "h",
        flash: 0,
      },
      side,
      t,
    );
    c.restore();
    const r = hit ? 12 + (t - 78) * 8 : 8 + pulse * 4;
    if (id === 3) {
      for (let j = 0; j < 52; j++)
        rect(
          target + Math.cos(j * 4) * r * 0.52,
          210 + Math.sin(j * 1.2) * r * 0.38,
          4 + (j % 7),
          5,
          "#fff4d6cc",
        );
    } else if (id === 1) {
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = j ? col : paper;
        c.lineWidth = 4 - j;
        c.beginPath();
        c.arc(320, 220, r + j * 13, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (id !== 0 || t < 58) {
      for (let j = 0; j < 38; j++) {
        const angle = j * 2.4;
        rect(
          320 + Math.cos(angle) * r * ((j % 3) + 1),
          220 + Math.sin(angle) * r,
          6 + (j % 18),
          (j % 5) + 2,
          j % 3 ? col : paper,
        );
      }
    }
    if (hit) {
      for (let j = 0; j < 24; j++) {
        const angle = (j * Math.PI) / 12;
        c.save();
        c.translate(320, 204);
        c.rotate(angle);
        rect(
          154 + (t - 78) * 3 + (j % 3) * 17,
          -2,
          135,
          3,
          j % 2 ? col : paper,
        );
        c.restore();
      }
      rect(205, 52, 132, 22, col);
      text("IMPACTO FINAL", 271, 68, 13, ink);
      rect(337, 52, 98, 22, gold);
      text(damage + " DAÑO", 386, 68, 13, ink);
      rect(164, 79, 312, 51, ink);
      text(
        ["SIEMPRE JUNTOS", "BASS DROP", "PENTAKILL", "FIN DE TURNO"][id],
        320,
        115,
        id ? 34 : 28,
        id ? col : gold,
      );
    } else
      text(
        id === 2
          ? "GOLPE " + (1 + Math.floor((t - 30) / 12)) + " / 5"
          : id === 3
            ? "CAMBIO DE TURNO"
            : id
              ? "♪  9  ·  2  ·  5  ♪"
              : "DEPLOYING... " + Math.floor((t - 30) * 2) + "%",
        320,
        108,
        19,
        col,
      );
    if (id === 0) ninaAssist(t, dir);
  }
  rect(0, 0, 640, 42, ink);
  rect(0, 40, 640, 2, col);
  text(titles[id], 320, 29, 22, paper);
  rect(0, 318, 640, 42, ink);
  rect(0, 318, 640 * (1 - t / 120), 3, col);
  text(crew[id].name + "   /   " + crew[id].alias, 320, 345, 13, gold);
}
