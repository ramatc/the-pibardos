import { c, rect, line, ink, paper, gold, text } from "./stage.ts";
import type { Fighter } from "./core.ts";
export const tones = ["#bb87ff", "#51dcff", "#6cea93", "#ff7878"];
const sheets = [
  "__RAMA_PNG__",
  "__LIZORZO_PNG__",
  "__GASTY_PNG__",
  "__LLANOS_PNG__",
].map((data) => {
  const sheet = new Image();
  sheet.src = "data:image/png;base64," + data;
  return sheet;
});
// Source bounds, horizontal pivot and ground line. The sheets have uneven gutters.
type Frame = [number, number, number, number, number, number];
const frames: Frame[][] = [
  [
    [24, 31, 294, 415, 152, 407],
    [351, 18, 593, 414, 464, 406],
    [674, 11, 870, 307, 770, 296],
    [964, 145, 1198, 416, 1076, 408],
    [9, 441, 311, 811, 132, 801],
    [271, 469, 662, 810, 441, 799],
    [624, 562, 972, 811, 758, 800],
    [924, 441, 1254, 710, 1049, 700],
    [12, 842, 260, 1236, 132, 1224],
    [300, 862, 555, 1236, 443, 1224],
    [567, 893, 894, 1234, 746, 1224],
    [895, 861, 1245, 1234, 1050, 1224],
  ],
  [
    [43, 24, 313, 412, 174, 403],
    [367, 13, 599, 413, 480, 403],
    [655, 0, 863, 302, 754, 293],
    [960, 126, 1184, 414, 1068, 402],
    [21, 426, 320, 810, 149, 796],
    [288, 458, 665, 814, 458, 796],
    [623, 556, 995, 813, 755, 796],
    [933, 425, 1251, 703, 1048, 694],
    [40, 829, 268, 1233, 148, 1217],
    [282, 853, 577, 1233, 451, 1217],
    [589, 861, 892, 1233, 741, 1217],
    [892, 846, 1245, 1235, 1045, 1217],
  ],
  [
    [10, 25, 270, 416, 137, 404],
    [346, 9, 563, 416, 455, 404],
    [669, 8, 873, 310, 768, 299],
    [955, 132, 1187, 414, 1071, 403],
    [4, 426, 297, 813, 123, 801],
    [268, 458, 641, 813, 425, 800],
    [617, 538, 970, 814, 734, 801],
    [925, 426, 1254, 697, 1049, 684],
    [11, 844, 232, 1245, 118, 1231],
    [282, 851, 538, 1245, 406, 1231],
    [570, 876, 892, 1239, 730, 1222],
    [878, 875, 1254, 1246, 1037, 1230],
  ],
  [
    [24, 40, 294, 424, 155, 414],
    [361, 28, 589, 425, 470, 414],
    [670, 9, 864, 321, 765, 308],
    [984, 144, 1210, 426, 1096, 414],
    [10, 438, 309, 814, 134, 800],
    [290, 475, 636, 813, 449, 797],
    [618, 561, 976, 815, 745, 800],
    [935, 438, 1254, 701, 1068, 690],
    [19, 845, 264, 1245, 142, 1230],
    [311, 857, 554, 1245, 435, 1230],
    [588, 879, 908, 1240, 751, 1222],
    [907, 865, 1249, 1246, 1070, 1230],
  ],
];
function frameFor(p: Fighter, t: number) {
  switch (p.pose) {
    case "active":
      if (p.action === "tilt" || p.action === "rush" || p.action === "rhythm")
        return Math.floor(p.age / 4) % 2 ? 4 : 5;
      if (p.action === "push" || p.action === "sound" || p.action === "bass")
        return 11;
      return p.action === "low"
        ? 6
        : p.action === "air"
          ? 7
          : p.action === "t"
            ? 11
            : p.action === "f"
              ? 4
              : 5;
    case "hurt":
    case "down":
      return 9;
    case "dash":
      return 10;
    case "jump":
      return 2;
    case "block":
      return p.low ? 3 : 8;
    case "crouch":
    case "rise":
      return 3;
    case "walk":
      return p.holding ? 8 : Math.floor(t / 7) % 2;
    case "wind":
      if (p.action === "gank") return 10;
      if (p.action === "evade") return 10;
      if (p.action === "upper") return 3;
      return p.y ? 2 : p.low ? 3 : 8;
    case "recover":
      return p.y ? 2 : p.low ? 3 : 0;
    default:
      return 0;
  }
}
export function draw(p: Fighter, _side: number, t: number) {
  const x = Math.round(p.x),
    y = 311 - Math.round(p.y);
  const sheet = sheets[p.kind];
  if (!sheet.naturalWidth) {
    text(sheet.complete ? "ERROR DE CARGA" : "CARGANDO", x, 245, 11);
    return;
  }
  const pose = frameFor(p, t);
  const [left, top, right, bottom, pivot, floor] = frames[p.kind][pose];
  const w = right - left,
    h = bottom - top;
  const bob = p.pose === "idle" ? Math.sin(t / 9) * 2 : 0;
  const sy = [0.35, 0.36, 0.322, 0.38][p.kind] + bob / h;
  let sx = [0.31, 0.312, 0.31, 0.3][p.kind];
  if (p.pose === "active") {
    const reach = {
      f: 48,
      g: 56,
      h: 62,
      low: 52,
      air: 50,
      t: 40,
      evade: 56,
      upper: 58,
      rush: 53,
      sound: 58,
      rhythm: 55,
      bass: 63,
      gank: 57,
      tilt: 54,
      push: 56,
      shift: 63,
      flash: 56,
      tap: 66,
      u: 73,
    }[p.action!];
    sx = reach / (right - pivot - 6);
  }
  c.save();
  c.translate(x, 311);
  c.scale(p.face, 1);
  for (let j = -5; j < 6; j++)
    rect(-37 + Math.abs(j) * 3, j, 74 - 6 * Math.abs(j), 1, "#150e27ad");
  c.translate(0, y - 311);
  if (p.action === "upper" && p.pose === "active") c.translate(0, -16);
  if (p.action === "evade" && p.pose === "wind") {
    c.globalAlpha = 0.52;
    c.translate(-14, 0);
  }
  if (p.pose === "down") {
    c.translate(52, -31);
    c.rotate(-Math.PI / 2);
  }
  if (p.pose === "wind") c.translate(-4, 2);
  if (p.pose === "walk" && !p.holding)
    c.translate(0, -Math.abs(Math.sin(t * 0.45)) * 3);
  if (pose === 7) c.translate(0, 23);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.translate(Math.round((left - pivot) * sx), Math.round((top - floor) * sy));
  c.scale(sx, sy);
  // The adjacent kicks overlap their rectangular cells. Clip only the empty corners.
  if (pose === 5 || pose === 6 || pose === 7) {
    const path =
      pose === 5
        ? [
            [0, 0],
            [w, 0],
            [w, 118],
            [w - 56, 132],
            [w - 56, h],
            [0, h],
            [0, 170],
            [79, 103],
            [79, 0],
          ]
        : pose === 6
          ? [
              [0, 80],
              [46, 80],
              [46, 0],
              [205, 0],
              [205, 143],
              [w, 143],
              [w, h],
              [0, h],
            ]
          : [
              [0, 0],
              [w, 0],
              [w, h],
              [29, h],
              [29, 232],
              [0, 210],
            ];
    c.beginPath();
    for (const [u, v] of path) c.lineTo(u, v);
    c.closePath();
    c.clip();
  }
  if (p.mirror) {
    c.shadowColor = gold;
    c.shadowBlur = 5;
    c.filter = "brightness(1.12) contrast(1.05)";
  }
  c.drawImage(sheet, left, top, w, h, 0, 0, w, h);
  if (p.mirror) {
    // Change the trouser palette below the waist, not the face or arms.
    c.beginPath();
    c.rect(
      0,
      h * (pose === 2 || pose === 3 || pose === 6 || pose === 7 ? 0.74 : 0.64),
      w,
      h * 0.36,
    );
    c.clip();
    c.shadowBlur = 0;
    c.filter = "sepia(1) saturate(3.5) brightness(1.45)";
    c.drawImage(sheet, left, top, w, h, 0, 0, w, h);
  }
  c.restore();

  if (p.flash && p.hp) {
    const bx = x + Math.max(-22, Math.min(22, p.face * 15)),
      by = y - (p.low ? 40 : 92);
    for (let j = 0; j < 10; j++) {
      const angle = j * 0.628,
        r = 12 + (12 - p.flash) * 2;
      line(
        bx + Math.cos(angle) * r * 0.6,
        by + Math.sin(angle) * r * 0.6,
        bx + Math.cos(angle) * r,
        by + Math.sin(angle) * r,
        p.flash > 7 ? 3 : 1,
        p.note === "BLOQUEO" ? tones[p.kind] : j % 2 ? gold : paper,
      );
    }
    if (p.note) {
      const mid = Math.min(595, Math.max(45, x));
      rect(mid - 41, by - 49, 82, 17, ink);
      text(p.note, mid, by - 36, 12, gold);
    }
  }
}
