import { c, rect, line, ink, paper, gold, text } from "./stage.ts";
import { attacks, type Fighter } from "./core.ts";
export const tones = ["#bb87ff", "#51dcff"];
export function draw(p: Fighter, i: number, t: number) {
  const color = tones[i],
    dark = i ? "#186797" : "#6743ac",
    skin = i ? "#efad79" : "#db895e",
    shade = i ? "#b9664f" : "#93464a";
  const x = Math.round(p.x),
    y = 311 - Math.round(p.y);
  c.save();
  c.translate(x, 311);
  c.scale(p.face, 1);
  for (let j = -5; j < 6; j++)
    rect(-37 + Math.abs(j) * 3, j, 74 - 6 * Math.abs(j), 1, "#150e27ad");
  c.translate(0, y - 311);
  const walk = p.pose === "walk" ? Math.sin(t * 0.28) * 13 : 0;
  const hurt = p.pose === "hurt",
    guard = p.holding,
    wind = p.pose === "wind",
    dash = p.pose === "dash",
    hit = p.pose === "active",
    k = p.action;
  const lean = hurt ? -12 : dash ? 17 : wind ? -9 : hit ? 11 : guard ? -5 : 2;
  const drop = p.low
    ? 35
    : p.pose === "rise"
      ? 41
      : dash
        ? 19
        : Math.round(Math.sin(t / 9) * 2 + Math.abs(walk) / 3);
  if (p.pose === "down") {
    c.translate(-48, 0);
    c.rotate(Math.PI / 2);
  }
  function limb(
    a: number,
    b: number,
    d: number,
    e: number,
    w: number,
    main: string,
    shadow: string,
    light: string,
  ) {
    line(a, b, d, e, w + 4, ink);
    line(a, b, d, e, w, shadow);
    line(a + 2, b - 1, d + 2, e - 1, w - 4, main);
    line(a + 3, b - 3, d + 3, e - 3, 3, light);
  }
  const hip = -58 + drop,
    top = -100 + drop - i * 5;
  for (const f of [-1, 1]) {
    const ankle = f * (24 + walk + (dash ? 10 : 0)),
      foot = p.y ? (f === 1 ? -26 : -12) : -5;
    const knee = f * 16 + 8 + (p.low ? f * 13 : 0);
    const thigh = f === 1 ? "#40405b" : "#302b45";
    limb(
      f * 7,
      hip,
      knee,
      (hip + foot) / 2 - 4,
      15,
      thigh,
      "#211e35",
      "#56506a",
    );
    limb(
      knee,
      (hip + foot) / 2 - 4,
      ankle,
      foot - 6,
      13,
      thigh,
      "#1d1b30",
      "#46455e",
    );
    rect(ankle - 9, foot - 8, 21, 11, ink);
    rect(ankle - 8, foot - 7, 15, 6, "#575470");
    rect(ankle - 8, foot - 2, 24, 6, ink);
    rect(ankle - 8, foot, 23, 3, paper);
    rect(ankle, foot - 5, 7, 3, color);
    if (!i) {
      rect(f * 12 - 8, hip + 5, 15, 12, ink);
      rect(f * 12 - 7, hip + 6, 13, 4, "#636176");
    } else rect(knee - 6, (hip + foot) / 2, 10, 3, "#b0959a");
  }
  function arm(front: boolean) {
    const sign = front ? -1 : 1,
      ax = lean + sign * 13,
      ay = top + 9;
    const strike =
      hit && (k === "f" || k === "air" ? !front : k === "t" || front);
    let hx = lean + (front ? 13 : 31),
      hy = top + (front ? 1 : 10);
    if (strike && k) {
      hx = 16 + attacks[k].reach;
      hy = -attacks[k].height;
    } else if (guard) {
      hx = lean + (front ? 14 : 22);
      hy = top - 10;
    } else if (wind && front) {
      hx = -22;
      hy = top + 20;
    } else if (hurt || dash) {
      hx = sign * 28;
      hy = top + 30;
    }
    const ex = strike ? (ax + hx) / 2 : ax + (front ? -2 : 6),
      ey = strike ? (ay + hy) / 2 + 4 : ay + 23;
    const thick = i ? 10 : 12;
    limb(
      ax,
      ay,
      ex,
      ey,
      thick,
      i ? "#353145" : skin,
      i ? ink : shade,
      i ? "#57556b" : "#ffb373",
    );
    limb(
      ex,
      ey,
      hx,
      hy,
      thick - 1,
      i ? "#413c54" : skin,
      i ? ink : shade,
      i ? "#66617a" : "#ffb373",
    );
    if (front && !i)
      line(ex + 1, ey - 3, (ex + hx) / 2, (ey + hy) / 2, 5, "#543440");
    rect(hx - 8, hy - 8, 16, 16, ink);
    rect(hx - 6, hy - 6, 12, 11, shade);
    rect(hx - 5, hy - 6, 10, 7, skin);
    rect(hx - 4, hy - 6, 8, 2, "#ffd199");
    rect(hx - 6, hy + 3, 11, 4, color);
  }
  arm(false);
  limb(
    0,
    hip - 4,
    lean,
    top + 12,
    28,
    i ? "#dbd5ca" : "#282438",
    ink,
    i ? paper : "#41394b",
  );
  if (i) {
    line(lean - 14, top + 4, -10, hip, 12, ink);
    line(lean + 13, top + 4, 13, hip, 8, "#242034");
    line(lean - 8, top + 10, -5, hip - 6, 2, "#77718b");
  }
  rect(-14, hip - 2, 30, 4, dark);
  rect(5, hip - 2, 7, 4, color);
  rect(lean - 6, top - 7, 15, 15, shade);
  line(lean - 9, top + 3, lean + 4, top + 16, 2, paper);
  line(lean + 4, top + 16, lean + 10, top + 5, 2, "#cfbcbc");
  const fx = lean + 5,
    fy = top - 25;
  rect(fx - 13, fy + 1, 25, 24, ink);
  rect(fx - 9, fy + 19, 20, 10, ink);
  rect(fx - 9, fy + 5, 20, 17, shade);
  rect(fx - 3, fy + 6, 14, 17, skin);
  rect(fx + 9, fy + 14, 5, 4, skin);
  rect(fx + 1, fy + 21, 9, 5, i ? skin : ink);
  rect(fx - 12, fy + 12, 5, 7, skin);
  rect(fx - 11, fy + 17, 3, 3, paper);
  rect(fx - 12, fy - 2, 23, 9, ink);
  rect(fx - 11, fy + 6, 8, 7, "#342234");
  rect(fx - 9, fy - 3, 18, 2, color);
  if (i) {
    for (let j = 0; j < 5; j++) {
      rect(fx - 14 + j * 5, fy - 6 + (j % 2) * 3, 9, 11, ink);
      rect(fx - 13 + j * 5, fy - 6 + (j % 2) * 3, 6, 2, "#5d4554");
    }
    rect(fx + 6, fy + 4, 7, 5, ink);
    rect(fx + 11, fy + 16, 2, 2, paper);
  } else {
    rect(fx - 4, fy + 19, 6, 6, ink);
    rect(fx - 2, fy + 22, 12, 5, ink);
    rect(fx + 2, fy + 19, 9, 2, ink);
  }
  rect(fx + 3, fy + 10, 9, 3, ink);
  rect(fx + 6, fy + 13, 4, 2, hurt ? ink : paper);
  rect(fx + 3, fy + 9, 2, 3, i ? ink : paper);
  arm(true);
  c.restore();
  if (p.flash && p.hp) {
    const bx = x + Math.max(-22, Math.min(22, p.face * 15)),
      by = y - (p.low ? 40 : 76);
    for (let j = 0; j < 10; j++) {
      const angle = j * 0.628,
        r = 12 + (12 - p.flash) * 2;
      line(
        bx + Math.cos(angle) * r * 0.6,
        by + Math.sin(angle) * r * 0.6,
        bx + Math.cos(angle) * r,
        by + Math.sin(angle) * r,
        p.flash > 7 ? 3 : 1,
        p.note === "BLOQUEO" ? tones[i] : j % 2 ? gold : paper,
      );
    }
    if (p.note) {
      const mid = Math.min(595, Math.max(45, x));
      rect(mid - 41, by - 49, 82, 17, ink);
      text(p.note, mid, by - 36, 12, gold);
    }
  }
}
