import { c, ink, rect, text, paper, gold } from "./stage.ts";
import { sound } from "./audio.ts";
import { crew } from "./roster.ts";
import type { Match } from "./core.ts";
import { prefs } from "./club.ts";

const impacts = [0, 1].map(() => ({
  age: 60,
  label: "",
  health: 0,
  x: 0,
  y: 0,
  blocked: false,
  kind: 0,
  chain: 0,
  damage: 0,
  total: 0,
  direction: 1,
}));
let zoom = 1,
  focus = 320;
export function resetShow() {
  zoom = 1;
  focus = 320;
  for (const hit of impacts) {
    hit.age = 60;
    hit.total = hit.damage = hit.chain = 0;
  }
}
export function updateShow(m: Match) {
  for (const hit of impacts) hit.age++;
  const [a, b] = m.p;
  const close = Math.max(0, 1 - Math.abs(a.x - b.x) / 280);
  zoom += (1 + 0.075 * close - zoom) * 0.085;
  focus += ((a.x + b.x) / 2 - focus) * 0.08;
}
export function camera() {
  if (prefs.motion) return;
  c.translate(focus, 278);
  c.scale(zoom, zoom);
  c.translate(-focus, -278);
}
export function finalDamage(attacker: number) {
  return impacts[1 - attacker].damage;
}
export function showImpact(m: Match, before: number[]) {
  m.p.forEach((p, i) => {
    const damage = before[i] - p.hp;
    const blocked = p.pose === "block" && p.flash === 12;
    if (!blocked && damage <= 0) return;
    const attacker = m.p[1 - i],
      kind = attacker.kind;
    const tag = blocked
      ? "BLOQUEO"
      : p.note === "CONTRA" || p.note === "CASTIGO" || p.note === "AGARRE"
        ? p.note
        : attacker.action === "h"
          ? "FUERTE"
          : attacker.action === "g"
            ? "MEDIO"
            : attacker.action === "f"
              ? "RÁPIDO"
              : "IMPACTO";
    const total = p.chain > 1 ? impacts[i].total + damage : damage;
    Object.assign(impacts[i], {
      direction: p.face,
      damage,
      total,
      age: 0,
      health: before[i],
      label: blocked ? tag : tag + " · " + damage,
      kind,
      chain: blocked ? 0 : p.chain,
      blocked,
      x: p.x + 14 * p.face,
      y: 311 - p.y - (p.low ? 40 : 88),
    });
    if (blocked) {
      sound(910, 460, 0.09, 0.07, "triangle");
      sound(1380, 1050, 0.065, 0.024);
    } else {
      const weight = Math.min(1, damage / 120);
      if (tag === "CASTIGO" || tag === "CONTRA")
        sound(tag === "CASTIGO" ? 740 : 540, 185, 0.13, 0.047, "square");
      else if (p.chain > 1)
        sound(
          220 * Math.pow(2, Math.min(5, p.chain - 1) / 4),
          660,
          0.09,
          0.038,
          "triangle",
        );
      sound(
        230 - 85 * weight,
        40,
        0.1 + weight * 0.18,
        0.088 + 0.063 * weight,
        "triangle",
      );
      sound(1000 - 500 * weight, 105, 0.045 + 0.04 * weight, 0.038, "sawtooth");
      if (weight > 0.8) sound(88, 30, 0.32, 0.095);
    }
  });
}
export function healthTrail(i: number, x: number, hp: number) {
  const hit = impacts[i];
  if (hit.age >= 30 || hit.health <= hp) return;
  const width =
    0.257 * (hp + (hit.health - hp) * Math.min(1, (30 - hit.age) / 18));
  rect(x + (i ? 257 - width : 0), 28, width, 12, "#ff9971");
}
export function impactBadges() {
  impacts.forEach((hit, i) => {
    if (hit.age > (hit.chain > 1 ? 60 : 38)) return;
    const mid = (hit.blocked ? i === 0 : i === 1) ? 88 : 552,
      color = hit.blocked ? "#7eeaff" : crew[hit.kind].color;
    rect(mid - 70, 79, 140, 22, ink);
    rect(mid - 70, 79, 4, 22, color);
    text(hit.label, mid, 95, 13, color);
    if (hit.chain > 1) {
      const pop = prefs.motion ? 0 : Math.max(0, 6 - hit.age);
      rect(mid - 61, 106, 126, 27, "#ff476c");
      rect(mid - 64, 103, 126, 27, gold);
      text(hit.chain + "×", mid - 37, 124, 21 + pop, ink);
      text("COMBO", mid + 19, 122, 15, ink);
      rect(mid - 64, 130, 126, 18, ink);
      text(hit.total + " DAÑO", mid, 144, 12, paper);
    }
  });
}
export function streaks(m: Match) {
  if (prefs.motion || prefs.flashes) return;
  for (const p of m.p) {
    if (!p.dash && !(p.pose === "active" && p.action === "h")) continue;
    for (let n = 0; n < 5; n++)
      rect(
        p.x - p.face * (24 + n * 7),
        201 + n * 13 - p.y,
        -p.face * (18 + ((n * 13 + m.frame) % 24)),
        3,
        crew[p.kind].color + "99",
      );
  }
}
export function sparks() {
  if (prefs.motion || prefs.flashes) return;
  for (const { age, kind, x, y, blocked, damage, direction } of impacts) {
    if (age >= 16) continue;
    c.save();
    c.globalAlpha = Math.min(1, (16 - age) / 7);
    if (blocked) {
      c.translate(x, y);
      c.scale(direction, 1);
      for (let band = 0; band < 2; band++) {
        c.beginPath();
        c.ellipse(
          -6,
          0,
          17 + age * 0.6 + band * 6,
          38 + age * 0.55,
          0,
          -1.27,
          1.27,
        );
        c.strokeStyle = band ? "#70eaff" : paper;
        c.lineWidth = band ? 2 : 4;
        c.stroke();
      }
      for (const sign of [-1, 1])
        rect(20 + age, sign * (10 + age * 1.7), 9 - age * 0.4, 3, "#8befff");
    } else {
      const weight = Math.min(1, damage / 120);
      const tint = crew[kind].color;
      if (age < 9) {
        c.save();
        c.translate(x, y);
        c.scale(direction, 1);
        c.rotate(-0.25);
        for (let ray = 0; ray < 8; ray++) {
          c.rotate(Math.PI / 4);
          const radius = (ray % 2 ? 18 : 32) * (0.55 + weight) * (1 - age / 11);
          c.fillStyle = ray % 2 ? gold : tint;
          c.beginPath();
          c.moveTo(0, -5);
          c.lineTo(radius, 0);
          c.lineTo(0, 5);
          c.fill();
        }
        rect(-5, -5, 10, 10, paper);
        c.restore();
      }
      for (let k = 0; k < 6 + Math.round(8 * weight); k++) {
        const angle = k * 2.4,
          distance = 10 + (age + 1) * (2 + (k % 5)) * (0.6 + weight * 0.55);
        c.save();
        c.translate(
          x + Math.cos(angle) * distance,
          y + Math.sin(angle) * distance * 0.8,
        );
        if (k % 4 === 0)
          text(["×", "♪", "★", "◆"][kind], 0, 4, 13, crew[kind].color);
        else {
          c.rotate(angle);
          rect(0, -2, 7 + (k % 3) * 4, 3, k % 2 ? paper : crew[kind].color);
        }
        c.restore();
      }
    }
    c.restore();
  }
}
export function curtain(frames: number, color: string) {
  if (prefs.motion || frames <= 0) return;
  for (let j = 0; j < 12; j++) {
    const width = Math.max(0, Math.min(640, frames * 54 - j * 13));
    const x = j % 2 ? 640 - width : 0;
    rect(x, j * 30, width, 30, ink);
    if (width) rect(j % 2 ? x : x + width - 6, j * 30, 6, 30, color);
  }
}
export function roundCard(title: string, frames: number) {
  const ko = title.startsWith("K.O.");
  c.save();
  c.translate(320, 122);
  if (!prefs.motion) {
    const scale = 1 + (0.24 * Math.max(0, frames - 66)) / 9;
    c.scale(scale, scale);
  }
  c.transform(1, 0, -0.14, 1, 0, 0);
  const tint = ko ? "#ff785e" : gold;
  rect(-133, -26, 266, 55, ink);
  rect(-133, -26, 266, 3, tint);
  rect(-133, 26, 266, 3, tint);
  for (let i = 0; i < 3; i++)
    for (const dir of [-1, 1]) rect(dir * (140 + i * 10) - 3, -25, 6, 52, tint);
  text(title, 0, 14, ko ? 36 : 32, tint);
  c.restore();
}
