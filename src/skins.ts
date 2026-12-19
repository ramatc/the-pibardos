import { queueArt, loadOptionalArt } from "./stage.ts";
import { c } from "./stage.ts";

const costumes = [
  "__COSTUME0_PNG__",
  "__COSTUME1_PNG__",
  "__COSTUME2_PNG__",
  "__COSTUME3_PNG__",
].map((data, id) => {
  const name = ["BARAKA", "LUFFY", "GOKU", "COURTOIS"][id];
  const image = new Image();
  image.alt = "Disfraz: " + name;
  queueArt(image, data, true);
  const key = "pibardos.skin.v1." + id;
  let active = false;
  try {
    active = ["1", "2"].includes(localStorage.getItem(key) || "");
  } catch {}
  return { image, name, key, active };
});

export function skinLabel(id: number) {
  return costumes[id].active ? costumes[id].name : "ORIGINAL";
}
export function toggleSkin(id: number) {
  const skin = costumes[id];
  skin.active = !skin.active;
  if (skin.active) loadSavedSkins();
  try {
    localStorage.setItem(skin.key, skin.active ? "2" : "0");
  } catch {}
}
export function costumeSheet(id: number) {
  const skin = costumes[id];
  return skin?.active && skin.image.naturalWidth ? skin.image : null;
}
export function loadingCostume(id: number) {
  return costumes[id].active && !costumes[id].image.complete;
}
const portraits = new Image();
portraits.alt = "Retratos de skins";
queueArt(portraits, "__PORTRAITS_PNG__", true);
export function skinPortrait(
  id: number,
  x: number,
  y: number,
  size: number,
  ctx = c,
) {
  if (!costumes[id]?.active || !portraits.naturalWidth) return false;
  const w = portraits.naturalWidth / 2,
    h = portraits.naturalHeight / 2;
  ctx.drawImage(portraits, (id % 2) * w, (id >> 1) * h, w, h, x, y, size, size);
  return true;
}

export function panelPortrait(
  pic: HTMLCanvasElement,
  id: number,
  original: HTMLImageElement,
) {
  const ctx = pic.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const paint = () => {
    if (!skinPortrait(id, 0, 0, pic.width, ctx) && original.naturalWidth)
      ctx.drawImage(
        original,
        20,
        id % 2 ? 508 : 4,
        450,
        432,
        0,
        0,
        pic.width,
        pic.height,
      );
  };
  paint();
  if (!original.complete)
    original.addEventListener("load", paint, { once: true });
  if (costumes[id].active && !portraits.complete)
    portraits.addEventListener("load", paint, { once: true });
}

// Each atlas is 1254 square. Coordinates are measured on the complete dressed poses.
type CostumeFrame = [number, number, number, number, number, number];
export const costumeFrames: CostumeFrame[][] = [
  [
    [14, 30, 305, 422, 152, 412],
    [344, 14, 600, 422, 464, 412],
    [665, 5, 880, 317, 770, 302],
    [962, 145, 1210, 422, 1076, 412],
    [5, 439, 316, 817, 132, 805],
    [267, 470, 662, 817, 441, 805],
    [620, 559, 976, 817, 758, 805],
    [910, 442, 1254, 715, 1049, 704],
    [9, 848, 267, 1245, 132, 1230],
    [300, 862, 557, 1245, 443, 1230],
    [565, 890, 898, 1245, 746, 1230],
    [893, 858, 1251, 1245, 1050, 1230],
  ],
  [
    [33, 5, 316, 411, 174, 400],
    [355, 0, 602, 411, 480, 400],
    [645, 0, 866, 309, 754, 293],
    [943, 115, 1194, 411, 1068, 400],
    [12, 415, 324, 811, 149, 796],
    [284, 444, 665, 811, 458, 796],
    [612, 540, 997, 811, 755, 796],
    [920, 423, 1254, 710, 1048, 695],
    [31, 818, 266, 1233, 148, 1217],
    [257, 848, 574, 1233, 451, 1217],
    [577, 850, 892, 1233, 741, 1217],
    [887, 828, 1252, 1233, 1045, 1217],
  ],
  [
    [7, 23, 275, 419, 137, 404],
    [340, 11, 569, 419, 455, 404],
    [663, 5, 877, 309, 768, 299],
    [951, 126, 1201, 419, 1071, 404],
    [1, 431, 301, 817, 123, 801],
    [261, 461, 642, 817, 425, 801],
    [610, 539, 978, 817, 734, 801],
    [916, 430, 1254, 717, 1049, 695],
    [10, 842, 231, 1245, 118, 1230],
    [278, 849, 541, 1245, 416, 1230],
    [565, 880, 886, 1245, 729, 1225],
    [874, 872, 1254, 1245, 1037, 1230],
  ],
  [
    [20, 35, 302, 430, 155, 414],
    [350, 21, 595, 430, 470, 414],
    [664, 1, 868, 320, 765, 308],
    [978, 142, 1209, 430, 1096, 414],
    [8, 435, 315, 815, 134, 800],
    [289, 471, 646, 815, 445, 800],
    [607, 550, 980, 815, 745, 800],
    [925, 436, 1254, 708, 1068, 690],
    [20, 844, 265, 1246, 142, 1230],
    [310, 851, 555, 1246, 435, 1230],
    [585, 876, 904, 1246, 751, 1230],
    [910, 860, 1254, 1246, 1070, 1230],
  ],
];
// Separate neighboring limbs where the punch, sweep and flying kick share gutters.
export const costumeMasks: Partial<Record<number, Path2D>> = {
  4: new Path2D("M0 410H330V649L268 814H0Z"),
  5: new Path2D("M335 425H668V575L617 624V820H260V697L335 608Z"),
  6: new Path2D("M610 649L672 550H911V682L992 720V820H610Z"),
  7: new Path2D("M904 419H1254V716H1000L904 670Z"),
  8: new Path2D("M0 814H254V976L272 1254H0Z"),
};

export function loadSavedSkins() {
  for (const skin of costumes)
    if (skin.active) {
      loadOptionalArt(skin.image);
      loadOptionalArt(portraits);
    }
}
