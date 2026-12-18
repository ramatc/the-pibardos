import { c, ink, paper, gold, rect, text } from "./stage.ts";
import { draw, tones } from "./fighter.ts";
import { portrait } from "./larrap.ts";
import { sound } from "./audio.ts";
import type { Match } from "./core.ts";

export const titles = ["EL ÚLTIMO DEPLOY", "925 · VOLVIÓ EL VIEJO LIZORZO"];
export function stinger(id: number, t: number) {
  if (!t) sound(id ? 220 : 730, id ? 660 : 90, 0.45, 0.1, "triangle");
  if ([30, 42, 54, 66].includes(t))
    sound(id ? 160 : 420, id ? 38 : 140, 0.16, 0.11, id ? "sine" : "triangle");
  if (t === 78) sound(id ? 124 : 300, 32, 0.65, 0.2, id ? "sine" : "sawtooth");
}
export function finisher(m: Match, img: HTMLImageElement) {
  if (!m.cinema) return;
  const { id, t } = m.cinema,
    col = tones[id],
    rival = 1 - id;
  const hit = t >= 78;
  rect(0, 0, 640, 360, id ? "#041432ef" : "#24083bef");
  if (id) {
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
      "deploy()",
      "FATAL",
      "// TODO",
    ];
    for (let j = 0; j < 42; j++) {
      const x = ((j * 149 + Math.floor(t / 5) * 7) % 740) - 50;
      text(code[j % 8], x, 50 + ((j * 43 + t * 2) % 246), 12, "#d797ff65");
    }
  }
  if (t < 30) {
    const x = id ? 347 : -2;
    portrait(img, id, x, 37, 286);
    const mid = id ? 170 : 465;
    text(id ? "925" : "404", mid, 187, 92, col);
    text(id ? "Bueno, una sola pelea." : "Me saqué.", mid, 226, 18, paper);
  } else {
    const a = m.p[id],
      b = m.p[rival],
      dir = id ? -1 : 1;
    const pulse = (t - 30) % 12;
    const punch = pulse < 7 || hit;
    const offset = hit ? Math.min(130, (t - 78) * 6) : pulse < 4 ? 10 : 0;
    const target = 320 + dir * (34 + offset);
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
      id,
      t,
    );
    const r = hit ? 12 + (t - 78) * 8 : 8 + pulse * 4;
    if (id) {
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = j ? col : paper;
        c.lineWidth = 4 - j;
        c.beginPath();
        c.arc(320, 220, r + j * 13, 0, Math.PI * 2);
        c.stroke();
      }
    } else {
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
      rect(164, 79, 312, 51, ink);
      text(
        id ? "BASS DROP" : "BUILD FAILED",
        320,
        115,
        34,
        id ? col : "#ff8e9c",
      );
    } else
      text(
        id
          ? "♪  9  ·  2  ·  5  ♪"
          : "DEPLOYING... " + Math.floor((t - 30) * 2) + "%",
        320,
        108,
        19,
        col,
      );
  }
  rect(0, 0, 640, 42, ink);
  rect(0, 40, 640, 2, col);
  text(titles[id], 320, 29, 22, paper);
  rect(0, 318, 640, 42, ink);
  rect(0, 318, 640 * (1 - t / 120), 3, col);
  text(
    id ? "LIZORZO   /   EL PACIFISTA" : "RAMA   /   EL DESQUICIADO",
    320,
    345,
    13,
    gold,
  );
}
