import { c, rect, text, ink, paper, gold } from "./stage.ts";
import { tones } from "./fighter.ts";
import { styles, specials, type Match } from "./core.ts";
const plaza = new Image();
plaza.src = "data:image/png;base64,__LARRAP_PNG__";
import { crew, panels, exchange, wins } from "./roster.ts";
export function arena(fallback: HTMLCanvasElement, t: number) {
  c.drawImage(plaza.naturalWidth ? plaza : fallback, 0, 0, 640, 360);
  if (!plaza.naturalWidth) return;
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
export function portrait(
  img: HTMLImageElement,
  i: number,
  x: number,
  y: number,
  size: number,
) {
  if (img.naturalWidth)
    c.drawImage(img, 20, i ? 508 : 4, 450, 432, x, y, size, size);
}
export function versus(ids: number[], t: number, index: number) {
  rect(0, 0, 640, 360, "#100d20bb");
  text("LARRAP", 320, 36, 25, gold);
  text("DONDE EMPEZÓ TODO", 320, 53, 12);
  for (let i = 0; i < 2; i++) {
    const x = 160 + 320 * i + (i ? 1 : -1) * Math.max(0, t - 222) * 8;
    rect(x - 99, 66, 198, 198, tones[ids[i]]);
    portrait(panels[ids[i] >> 1], ids[i] % 2, x - 96, 69, 192);
    rect(x - 102, 242, 204, 31, ink);
    text(crew[ids[i]].name, x, 265, 24, tones[ids[i]]);
    rect(x - 145, 285, 290, 26, ink);
    text(exchange(ids, index)[i], x, 302, 12, paper);
  }
  text("VS", 320, 186, 48, gold);
  text("ENTER  ›  SALTAR", 320, 342, 12);
}
export function summary(m: Match, picks: number[], index: number) {
  const win = m.champion,
    ids = m.p.map((p) => p.kind);
  rect(0, 0, 640, 360, "#100d20ea");
  const side = crew[ids[win]].name + " · J" + (win + 1);
  text("VICTORIA DE " + side, 320, 37, 26, tones[ids[win]]);
  text("“" + wins[ids[win]] + "”", 320, 59, 13);
  for (let i = 0; i < 2; i++) {
    const x = i ? 455 : 55;
    portrait(panels[ids[i] >> 1], ids[i] % 2, x, 90, 130);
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
export function effects(m: Match) {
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
  m.p.forEach((p, i) => {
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
      if (p.pose === "active") {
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
    if (p.buff)
      for (let n = 0; n < 15; n++)
        rect(
          p.x + Math.sin(n * 5) * 36,
          310 - p.y - ((n * 41 + m.frame * 2) % 123),
          3,
          5,
          col,
        );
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
