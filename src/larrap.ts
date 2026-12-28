import { c, rect, text, ink, paper, gold } from "./stage.ts";
import { tones } from "./fighter.ts";
import { skinPortrait } from "./skins.ts";
import { styles, specials, type Match } from "./core.ts";
import { crew, panels, wins } from "./roster.ts";
import { venues, faceoff } from "./venues.ts";
export function portrait(
  img: HTMLImageElement,
  i: number,
  x: number,
  y: number,
  size: number,
) {
  if (skinPortrait(panels.indexOf(img) * 2 + i, x, y, size)) return;
  if (img.naturalWidth)
    c.drawImage(img, 20, i ? 508 : 4, 450, 432, x, y, size, size);
}
import type { createCup } from "./cup.ts";
export function versus(
  ids: number[],
  t: number,
  index: number,
  venue: number,
  intro?: ReturnType<typeof createCup>["preview"],
) {
  rect(0, 0, 640, 360, "#100d20bb");
  if (intro) {
    rect(0, 0, 640, 58, ink);
    rect(0, 56, 640, 2, gold);
    text("PIBARDOLIMPIADAS", 18, 25, 13, gold, "left");
    text(venues[venue].name, 18, 43, 11, paper, "left");
    text(intro.title, 320, 28, 24, gold);
    text(intro.stakes, 320, 47, 11, paper);
    text(intro.progress, 622, 34, 13, paper, "right");
  } else {
    text(venues[venue].name, 320, 36, 25, gold);
    text(venues[venue].subtitle, 320, 53, 12);
  }
  for (let i = 0; i < 2; i++) {
    const x = 160 + 320 * i + (i ? 1 : -1) * Math.max(0, t - 222) * 8;
    rect(x - 99, 66, 198, 198, tones[ids[i]]);
    portrait(panels[ids[i] >> 1], ids[i] % 2, x - 96, 69, 192);
    if (intro) {
      const badge = intro.badges[i];
      const left = i ? x + 27 : x - 96;
      rect(left, 69, 69, 20, ink);
      rect(left, 69, 69, 2, tones[ids[i]]);
      text(badge, left + 35, 84, 12, paper);
    }
    rect(x - 102, 242, 204, 31, ink);
    text(crew[ids[i]].name, x, 265, 24, tones[ids[i]]);
    rect(x - 145, 285, 290, 26, ink);
    text(faceoff(ids, index, venue)[i], x, 302, 12, paper);
  }
  if (intro) {
    rect(277, 120, 86, 100, ink);
    rect(277, 120, 86, 3, gold);
    rect(277, 217, 86, 3, gold);
    text("★", 320, 149, 21, gold);
    text("VS", 320, 188, 44, paper);
    text("AL MEJOR DE " + intro.bestOf, 320, 207, 10, gold);
  } else text("VS", 320, 186, 48, gold);
  text("ENTER  ›  SALTAR", 320, 342, 12);
}
function podiumPortrait(id: number, x: number, won: boolean, frame: number) {
  const settle = 1 - Math.pow(1 - Math.min(1, frame / 30), 3);
  const beat = frame / 9;
  const lift = won
    ? [
        Math.abs(Math.sin(beat / 2)) * 4,
        Math.sin(beat) * 3,
        Math.abs(Math.sin(beat)) * 3,
        Math.sin(beat / 2) * 4,
      ][id]
    : 0;
  const size = Math.round(won ? 104 + 30 * settle : 130 - 18 * settle);
  const left = x - Math.floor(size / 2);
  const top = Math.round(220 - size - lift);
  c.save();
  if (won) {
    rect(left - 3, top - 3, size + 6, size + 6, gold);
    for (const dir of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const t = (frame + j * 36) % 108;
        const px = x + dir * (81 + Math.round(5 * Math.sin(t / 10)));
        const py = 204 - t;
        text(["✦", "♪", "★", "⚡"][id], px, py, 14, j % 2 ? tones[id] : gold);
      }
    }
  } else {
    c.globalAlpha = 1 - settle * 0.46;
    rect(left - 2, top - 2, size + 4, size + 4, "#807993");
  }
  portrait(panels[id >> 1], id % 2, left, top, size);
  c.restore();
}
export function summary(
  m: Match,
  picks: number[],
  index: number,
  frame: number,
) {
  const win = m.champion,
    ids = m.p.map((p) => p.kind);
  rect(0, 0, 640, 360, "#100d20ea");
  const side = crew[ids[win]].name + " · J" + (win + 1);
  text("VICTORIA DE " + side, 320, 37, 26, tones[ids[win]]);
  text("“" + wins[ids[win]] + "”", 320, 59, 13);
  for (let i = 0; i < 2; i++) {
    const x = i ? 469 : 41;
    podiumPortrait(ids[i], x + 65, i === win, frame);
    text(
      (i ? "P" : "E") + " · " + styles[picks[i]].name,
      x + 65,
      242,
      13,
      tones[ids[i]],
    );
  }
  const labels = ["ROUNDS", "DAÑO", "COMBO MÁX.", "ESPECIALES"];
  for (let j = 0; j < 4; j++) {
    const y = 110 + j * 31;
    rect(202, y - 18, 236, 26, ink);
    text(labels[j], 320, y, 12);
    m.stats.forEach((s, i) =>
      text(
        String([m.wins[i], s.damage, s.best, s.specials][j]),
        i ? 410 : 230,
        y,
        16,
        tones[ids[i]],
      ),
    );
  }
  text("TIEMPO DE PELEA · " + Math.ceil(m.elapsed / 60) + " s", 320, 243, 12);
  text(
    "GASTY  ›  ¿Otra, Chico Bestia? ¡Hoy juega el Torito!",
    320,
    265,
    12,
    "#6cea93",
  );
  text(
    "LLANOS  ›  No puedo. Tengo el cumple de mi " +
      (index % 2 ? "hermana." : "hermano."),
    320,
    281,
    12,
    "#ff7878",
  );
  rect(211, 292, 218, 30, gold);
  text("ENTER  ›  REVANCHA", 320, 313, 17, ink);
  text("C · LUCHADORES    E / P · ESTILO", 320, 339, 11);
}
export function effects(m: Match, reduceFlash: boolean, reduceMotion: boolean) {
  for (const wave of m.waves) {
    if (!wave) continue;
    const { x, dir } = wave;
    if (wave.kind === "push") {
      for (let j = 0; j < 7; j++)
        rect(x - dir * (j % 3) * 6, 228 + j * 8, 12, 6, "#58f599");
      continue;
    }
    for (let k = 0; k < 4; k++) {
      c.strokeStyle = k ? tones[1] : paper;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(x - dir * k * 6, 249, 8, 21 - k * 3, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
  m.p.forEach((p) => {
    const col = tones[p.kind];
    const name =
      p.action && p.action in specials
        ? specials[p.action as keyof typeof specials]
        : "";
    const mid = Math.min(568, Math.max(72, p.x));
    if (name) {
      const yy = Math.max(80, 151 - p.y);
      rect(mid - 64, yy - 14, 128, 19, ink);
      text(name, mid, yy, 12, col);
      if (p.pose === "active" && !reduceFlash && !reduceMotion) {
        const cx = p.x + p.face * 48;
        if (p.action === "sound") {
          rect(cx - 3, 222, 6, 22, ink);
          rect(cx - 6, 214, 12, 10, paper);
        }
        for (let n = 0; n < 8; n++) {
          const h = Math.sin(n * 13 + p.age) * 24;
          rect(cx + p.face * n * 5, 230 + h, 4, 6, col);
        }
        if (p.action === "shift")
          for (let n = 0; n < 26; n++)
            rect(cx + Math.cos(n) * n, 220 + Math.sin(4 * n) * n, 4, 4, paper);
        if (p.action === "flash") rect(cx - 2, 182, 4, 96, col);
        if (p.action === "bass") {
          c.strokeStyle = col;
          c.lineWidth = 4;
          c.beginPath();
          c.ellipse(p.x, 302, 62 + p.age * 3, 14, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
    if (p.buff && !reduceFlash && !reduceMotion)
      for (let n = 0; n < 15; n++)
        rect(
          p.x + Math.sin(n * 5) * 36,
          310 - p.y - ((n * 41 + m.frame * 2) % 123),
          3,
          5,
          col,
        );
  });
}
export function statusBars(m: Match) {
  m.p.forEach((p, i) => {
    const col = tones[p.kind];
    const x = i ? 365 : 18;
    const label =
      p.kind === 2
        ? "RACHA " + p.charge + "/3"
        : p.kind === 3
          ? p.buff
            ? "CONTRA +20%"
            : "NI ME INMUTO"
          : p.buff
            ? p.kind
              ? "CONTRA +20%"
              : "ME SAQUÉ +15%"
            : p.kind
              ? "GUARDIA " + p.charge + "/2"
              : p.rest
                ? "EN CALMA"
                : "FURIA " + p.charge + "/300";
    rect(x, 53, 257, 17, ink);
    text(label, x + 6, 65, 10, p.buff ? gold : col, "left");
    text(
      (i ? "P" : "E") +
        " · " +
        (p.cool ? (p.cool / 60).toFixed(1) + " s" : "LISTO"),
      x + 250,
      65,
      10,
      p.cool ? paper : col,
      "right",
    );
  });
}
