import { queueArt, loadOptionalArt } from "./stage.ts";
import { c } from "./stage.ts";

function outfitArt(url: string, alt: string) {
  const image = new Image();
  image.alt = alt;
  queueArt(image, url, true);
  return image;
}
const portraitSets = ["__PORTRAITS_PNG__", "__PORTRAITS2_PNG__"].map((url) =>
  outfitArt(url, "Retratos de skins"),
);
const costumes = [
  [
    "BARAKA",
    "__COSTUME0_PNG__",
    "RAGNAR",
    "__COSTUME4_PNG__",
    "DODO NEÓN",
    "__COSTUME8_PNG__",
    "__NIGHTPORTRAIT_PNG__",
  ],
  [
    "LUFFY",
    "__COSTUME1_PNG__",
    "EZREAL",
    "__COSTUME5_PNG__",
    "925 LIVE",
    "__COSTUME9_PNG__",
    "__LIVEPORTRAIT_PNG__",
  ],
  [
    "GOKU",
    "__COSTUME2_PNG__",
    "EZIO AUDITORE",
    "__COSTUME6_PNG__",
    "EL TORITO",
    "__COSTUME10_PNG__",
    "__TORITOPORTRAIT_PNG__",
  ],
  [
    "COURTOIS",
    "__COSTUME3_PNG__",
    "CHICO BESTIA",
    "__COSTUME7_PNG__",
    "CUMPLEAÑERO",
    "__COSTUME11_PNG__",
    "__PARTYPORTRAIT_PNG__",
  ],
].map(([first, url, second, next, third, sheet, portrait], id) => {
  const key = "pibardos.skin.v1." + id;
  let selected = 0;
  try {
    const saved = localStorage.getItem(key);
    // Both early versions stored the first costume (1 or 2).
    selected =
      saved === "4" && third
        ? 3
        : saved === "3"
          ? 2
          : saved === "1" || saved === "2"
            ? 1
            : 0;
  } catch {}
  const variants = [
    null,
    {
      name: first,
      image: outfitArt(url, "Disfraz: " + first),
      portraits: portraitSets[0],
    },
    {
      name: second,
      image: outfitArt(next, "Disfraz: " + second),
      portraits: portraitSets[1],
    },
  ];
  if (third)
    variants.push({
      name: third,
      image: outfitArt(sheet, "Disfraz: " + third),
      portraits: outfitArt(portrait, "Retrato: " + third),
    });
  return { key, selected, variants };
});
const wardrobe = costumes.map((_, id) => {
  const key = "pibardos.wardrobe.v1." + id;
  const state = { key, wins: 0, dates: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (
      Number.isSafeInteger(saved?.wins) &&
      saved.wins >= 0 &&
      Number.isSafeInteger(saved.dates) &&
      saved.dates >= 0 &&
      saved.dates <= 4
    ) {
      state.wins = saved.wins;
      state.dates = saved.dates;
    }
  } catch {}
  return state;
});
const milestones = [
  { wins: 3, dates: 2 },
  { wins: 8, dates: 4 },
  { wins: 12, dates: null },
];
export function skinCount(id: number) {
  return costumes[id].variants.length - 1;
}
export function unlockedSkins(id: number) {
  const stats = wardrobe[id];
  return milestones.filter(
    (goal, i) =>
      i < skinCount(id) &&
      (stats.wins >= goal.wins ||
        (goal.dates !== null && stats.dates >= goal.dates)),
  ).length;
}
export function wardrobeDetails(id: number) {
  const { wins, dates } = wardrobe[id];
  const count = unlockedSkins(id);
  return {
    wins,
    dates,
    outfits: costumes[id].variants.map((variant, i) => ({
      name: variant?.name ?? "ORIGINAL",
      equipped: (variant?.name ?? "ORIGINAL") === skinLabel(id),
      requirement: i > count ? milestones[i - 1] : null,
    })),
  };
}
export function skinGoal(id: number) {
  const count = unlockedSkins(id),
    goal = milestones[count];
  if (!goal || count >= skinCount(id)) return null;
  const stats = wardrobe[id];
  return {
    name: costumes[id].variants[count + 1]!.name,
    wins: stats.wins + "/" + goal.wins,
    dates: goal.dates ? stats.dates + "/" + goal.dates : null,
  };
}
export function earnSkinProgress(id: number, won: boolean, dates = 0) {
  const stats = wardrobe[id],
    previous = unlockedSkins(id);
  if (!won && dates <= stats.dates) return "";
  if (won) stats.wins++;
  stats.dates = Math.max(stats.dates, dates);
  try {
    localStorage.setItem(
      stats.key,
      JSON.stringify({ wins: stats.wins, dates: stats.dates }),
    );
  } catch {}
  const level = unlockedSkins(id);
  return level > previous ? costumes[id].variants[level]!.name : "";
}
export function restoreSkinProgress(id: number, dates: number) {
  earnSkinProgress(id, false, dates);
  if (costumes[id].selected > unlockedSkins(id)) costumes[id].selected = 0;
}
function selectedOutfit(id: number) {
  const skin = costumes[id];
  return skin.selected <= unlockedSkins(id)
    ? skin.variants[skin.selected]
    : null;
}
export function skinLabel(id: number) {
  return selectedOutfit(id)?.name ?? "ORIGINAL";
}
export function toggleSkin(id: number, step = 1) {
  const skin = costumes[id];
  const available = unlockedSkins(id) + 1;
  if (available === 1) return;
  skin.selected = (skin.selected + step + available) % available;
  loadSavedSkins();
  try {
    localStorage.setItem(skin.key, ["0", "2", "3", "4"][skin.selected]);
  } catch {}
}
export function costumeSheet(id: number) {
  const image = selectedOutfit(id)?.image;
  return image?.naturalWidth ? image : null;
}
export function loadingCostume(id: number) {
  return selectedOutfit(id)?.image.complete === false;
}
export function onCostumeReady(id: number, paint: () => void) {
  const image = selectedOutfit(id)?.image;
  if (image && !image.complete)
    image.addEventListener("load", paint, { once: true });
}
export function skinPortrait(
  id: number,
  x: number,
  y: number,
  size: number,
  ctx = c,
) {
  const portraits = selectedOutfit(id)?.portraits;
  if (!portraits?.naturalWidth) return false;
  const grid = portraitSets.includes(portraits) ? 2 : 1;
  const w = portraits.naturalWidth / grid,
    h = portraits.naturalHeight / grid;
  ctx.drawImage(
    portraits,
    (id % grid) * w,
    (grid === 1 ? 0 : id >> 1) * h,
    w,
    h,
    x,
    y,
    size,
    size,
  );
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
  const portraits = selectedOutfit(id)?.portraits;
  if (portraits && !portraits.complete)
    portraits.addEventListener("load", paint, { once: true });
}

// Each atlas is 1254 square. Coordinates are measured on the complete dressed poses.
type CostumeFrame = [number, number, number, number, number, number];
const costumeFrames: CostumeFrame[][] = [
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
const costumeMasks: Partial<Record<number, Path2D>> = {
  4: new Path2D("M0 410H330V649L268 814H0Z"),
  5: new Path2D("M335 425H668V575L617 624V820H260V697L335 608Z"),
  6: new Path2D("M610 649L672 550H911V682L992 720V820H610Z"),
  7: new Path2D("M904 419H1254V716H1000L904 670Z"),
  8: new Path2D("M0 814H254V976L272 1254H0Z"),
};

const secondFrames: CostumeFrame[] = [
  [0, 0, 310, 422, 152, 410],
  [325, 0, 610, 422, 463, 410],
  [640, 0, 890, 330, 766, 300],
  [940, 110, 1220, 422, 1080, 410],
  [0, 425, 311, 824, 132, 804],
  [245, 425, 664, 824, 435, 804],
  [594, 538, 982, 824, 744, 804],
  [900, 425, 1254, 716, 1052, 700],
  [0, 835, 270, 1254, 135, 1228],
  [280, 835, 565, 1254, 437, 1228],
  [555, 835, 900, 1254, 743, 1228],
  [875, 835, 1254, 1254, 1044, 1228],
];
const secondMasks: Partial<Record<number, Path2D>> = {
  4: new Path2D("M0 425H311V625L246 744L255 775V824H0Z"),
  5: new Path2D("M311 425H664V565L594 640V824H255V775L246 744L311 625Z"),
  6: new Path2D("M594 640L674 538H900V685L982 714V824H594Z"),
  7: new Path2D("M900 425H1254V716H1000L900 684Z"),
  9: new Path2D("M280 835H565V1140L533 1190L540 1254H280Z"),
  10: new Path2D("M570 835H900V1100L851 1254H555V1140L570 1120Z"),
  11: new Path2D("M910 835H1254V1254H875V1110L910 1060Z"),
};
// Include the tilted party hat without moving Llanos's foot anchors.
const partyFrames: CostumeFrame[] = costumeFrames[3].slice();
partyFrames[0] = [20, 15, 302, 430, 155, 414];
partyFrames[1] = [350, 10, 595, 430, 470, 414];
partyFrames[9] = [280, 851, 555, 1246, 435, 1230];
partyFrames[10] = [585, 860, 904, 1246, 751, 1230];

export function outfitFrame(id: number, pose: number) {
  if (id === 3 && costumes[id].selected === 3) return partyFrames[pose];
  return costumes[id].selected === 2
    ? secondFrames[pose]
    : costumeFrames[id][pose];
}
export function outfitMask(id: number, pose: number) {
  return costumes[id].selected === 2 ? secondMasks[pose] : costumeMasks[pose];
}
export function loadSavedSkins() {
  costumes.forEach((_, id) => {
    const outfit = selectedOutfit(id);
    if (outfit) {
      loadOptionalArt(outfit.image);
      loadOptionalArt(outfit.portraits);
    }
  });
}
