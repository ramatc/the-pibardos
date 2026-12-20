import { queueArt, loadOptionalArt } from "./stage.ts";
import { c, rect, line, ink, paper, gold, text } from "./stage.ts";
import { attacks, type Fighter } from "./core.ts";
import { prefs } from "./club.ts";
import {
  costumeSheet,
  outfitFrame,
  outfitMask,
  loadingCostume,
  onCostumeReady,
} from "./skins.ts";
export const tones = ["#bb87ff", "#51dcff", "#6cea93", "#ff7878"];
const sheets = [
  "__RAMA_PNG__",
  "__LIZORZO_PNG__",
  "__GASTY_PNG__",
  "__LLANOS_PNG__",
].map((data) => {
  const sheet = new Image();
  queueArt(sheet, data, true);
  return sheet;
});
export function fighterStatus(ids: number[]) {
  let loading = false;
  for (const id of ids) {
    const sheet = sheets[id];
    loadOptionalArt(sheet);
    if (loadingCostume(id)) loading = true;
    else if (!costumeSheet(id)) {
      if (!sheet.complete) loading = true;
      else if (!sheet.naturalWidth) return "Error de carga";
    }
  }
  return loading ? "Cargando" : "";
}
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
export function penaltySprite(id: number, canvas: HTMLCanvasElement) {
  const base = sheets[id];
  loadOptionalArt(base);
  const paint = () => {
    const outfit = costumeSheet(id);
    const source = outfit ?? base;
    if (!source.naturalWidth) return;
    const [left, top, right, bottom] = outfit
      ? outfitFrame(id, 0)
      : frames[id][0];
    const w = right - left,
      h = bottom - top;
    const ctx = canvas.getContext("2d")!;
    const width = Math.round((canvas.height * w) / h);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      source,
      left,
      top,
      w,
      h,
      (canvas.width - width) / 2,
      0,
      width,
      canvas.height,
    );
  };
  paint();
  if (!base.complete) base.addEventListener("load", paint, { once: true });
  onCostumeReady(id, paint);
}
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
// Keep the pivot on the floor; all pose interpolation follows simulation time.
function animateStance(p: Fighter, t: number) {
  const tint = tones[p.kind];
  const move = p.action && attacks[p.action];
  // Presentation only: change the silhouette around the planted foot, never reach or timing.
  const weight = [1.15, 0.9, 0.83, 1.04][p.kind];
  const beat = t / [8, 5.5, 10, 6.5][p.kind] + p.id * Math.PI;
  let lean = 0,
    compress = 0;
  switch (p.pose) {
    case "idle":
      lean = Math.sin(beat) * [0.026, 0.04, 0.018, 0.034][p.kind];
      compress = (1 + Math.cos(beat * 2)) * 0.012;
      break;
    case "walk": {
      const stride = Math.sin((t * Math.PI) / 7);
      lean = p.holding ? -0.025 : 0.04 + stride * 0.035;
      compress = 0.035 * (1 - Math.abs(stride));
      break;
    }
    case "jump":
      lean = Math.max(-0.07, Math.min(0.07, p.vy * 0.006));
      compress = -Math.abs(lean) * 0.65;
      break;
    case "dash": {
      const dir = p.dir * p.face;
      const burst = Math.sin((Math.PI * (p.dash + 1)) / 10);
      lean = dir * 0.1 * burst;
      compress = 0.09 * burst;
      for (let i = 0; i < 5; i++) {
        const x = -dir * (20 + i * 4),
          y = -13 - i * 13;
        line(x, y, x - dir * burst * (i % 2 ? 48 : 27), y + 3, 2, tint);
      }
      break;
    }
    case "wind":
      if (move) {
        const load = Math.min(1, (p.age + 1) / move.start);
        const anticipation = load * (2 - load);
        lean = -anticipation * weight * (p.action === "h" ? 0.115 : 0.058);
        compress = anticipation * weight * 0.075;
      }
      break;
    case "active":
    case "recover":
      if (move) {
        const elapsed = p.age - move.start;
        const returnTime = Math.min(
          1,
          Math.max(0, (elapsed - move.live + 1) / (8 * weight)),
        );
        const extension = 1 - returnTime * returnTime * (3 - 2 * returnTime);
        lean =
          extension *
          weight *
          (p.action === "t" ? 0.095 : p.action === "h" ? 0.06 : 0.032);
        compress = -extension * 0.025;
        if (
          extension &&
          p.action &&
          ["f", "g", "h", "air", "low", "upper", "t"].includes(p.action)
        ) {
          const swing = Math.min(1, (elapsed + 1) / (move.live + 2));
          const level = p.action === "air" ? -43 : -move.height;
          c.save();
          c.globalAlpha *= extension * 0.86;
          for (let i = 0; i < 9; i++) {
            const angle = swing * 1.65 - 1.45 + i * 0.12;
            const radius = move.reach + 19;
            const dy = p.action === "upper" ? -39 : 21;
            line(
              radius * Math.cos(angle),
              level + dy * Math.sin(angle),
              radius * Math.cos(angle + 0.13),
              level + dy * Math.sin(angle + 0.13),
              1 + Math.floor(i / 3),
              i > 6 ? paper : tint,
            );
          }
          c.restore();
        }
      }
      break;
    case "hurt":
    case "block": {
      const brace = p.pose === "block";
      const reaction = Math.min(1, p.lock / 10);
      const recoil = p.flash / 12;
      lean =
        -(brace ? 0.04 : 0.105) * reaction -
        (recoil * recoil * (brace ? 0.018 : 0.065)) / weight;
      compress = brace ? 0.075 * reaction : -lean * 0.52;
      break;
    }
    case "rise":
      compress = p.lock * 0.035;
      lean = p.lock * 0.013;
      break;
  }
  c.transform(1 + compress * 0.35, 0, -lean, 1 - compress, 0, 0);
}
export function draw(p: Fighter, _side: number, t: number) {
  const x = Math.round(p.x),
    y = 311 - Math.round(p.y);
  const outfit = costumeSheet(p.kind);
  const sheet = outfit ?? sheets[p.kind];
  if (!sheet.naturalWidth) {
    text(sheet.complete ? "ERROR DE CARGA" : "CARGANDO", x, 245, 11);
    return;
  }
  const pose = frameFor(p, t);
  const [left, top, right, bottom, pivot, floor] = outfit
    ? outfitFrame(p.kind, pose)
    : frames[p.kind][pose];
  const w = right - left,
    h = bottom - top;
  const bob = !prefs.motion && p.pose === "idle" ? Math.sin(t / 9) * 2 : 0;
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
  for (let j = -5; j < 6; j++) {
    const half = 37 - Math.abs(j) * 3 - Math.min(13, Math.round(p.y / 8));
    rect(-half, j, half * 2, 1, "#150e27ad");
  }
  c.translate(0, y - 311);
  if (!prefs.motion) animateStance(p, t);
  if (p.action === "upper" && p.pose === "active") c.translate(0, -16);
  if (p.action === "evade" && p.pose === "wind") {
    c.globalAlpha = 0.52;
    c.translate(-14, 0);
  }
  if (p.pose === "down") {
    const fall = prefs.motion ? 1 : Math.min(1, Math.max(0, (36 - p.lock) / 9));
    c.translate(52 * fall, -31 * fall - 15 * Math.sin(fall * Math.PI));
    c.rotate((-Math.PI / 2) * fall);
    if (!prefs.motion && p.lock <= 27 && p.lock > 18) {
      const age = 27 - p.lock;
      for (const dir of [-1, 1])
        for (let i = 0; i < 4; i++)
          rect(
            -28 + i * 2 + Math.sin((age / 9) * Math.PI) * i * 3,
            -60 + dir * (30 + age * (3 + i)),
            3,
            9 - age,
            "#d5b6a685",
          );
    }
  }
  if (p.pose === "wind") c.translate(-4, 2);
  if (!prefs.motion && p.pose === "walk" && !p.holding)
    c.translate(0, -Math.abs(Math.sin(t * 0.45)) * 3);
  if (pose === 7) c.translate(0, 23);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.translate(Math.round((left - pivot) * sx), Math.round((top - floor) * sy));
  c.scale(sx, sy);
  // The adjacent kicks overlap their rectangular cells. Clip only the empty corners.
  if (outfit) {
    const mask = outfitMask(p.kind, pose);
    if (mask) {
      c.translate(-left, -top);
      c.clip(mask);
      c.translate(left, top);
    }
  } else if (pose === 5 || pose === 6 || pose === 7) {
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

  // Regular hits already have a contact effect and a HUD label.
  if (p.flash && p.hp && !prefs.motion && p.note === "ESQUIVE") {
    const bx = x + p.face * 15,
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
        j % 2 ? gold : paper,
      );
    }
    const mid = Math.min(595, Math.max(45, x));
    rect(mid - 41, by - 49, 82, 17, ink);
    text(p.note, mid, by - 36, 12, gold);
  }
}
