import { c, queueArt, rect, text, paper, gold } from "./stage.ts";
// Nina's portrait and her quiet spot beside the arena share a palette.
const ninaCoat: Record<string, string> = {
  "#": "#201725",
  d: "#362533",
  m: "#5c3b3b",
  r: "#946457",
  s: "#c59474",
  f: "#edc89e",
  c: "#ffe4bb",
  w: "#fff5da",
  p: "#ce887e",
  b: "#5887bb",
  i: "#95dffc",
  W: "#ffffff",
};
const ninaSitting = [
  "....##.............##....",
  "...#dd#...........#dd#...",
  "...#dmd#.........#dmd#...",
  "...#drmd#.......#dmrd#...",
  "...#dprmd#######dmrpd#...",
  "...#dmrrsffcccffsrrmd#...",
  "...#dmssffsrrrsffssmd#...",
  "...#rsffsrmmdmmrsffsr#...",
  "..#sfssrmdddddddmrssfs#..",
  "..#ssrmdddd###ddddmrss#..",
  "..#srm#Wib#d#d#biW#mrs#..",
  "..#frm#bi##d#d##ib#mrf#..",
  "..#fsmd###ddddd###dmsf#..",
  "...#fsrmdddmmmdddmrsf#...",
  "...#cfsmddd###dddmsfc#...",
  "....#wfsrmdd#ddmrsfw#....",
  ".....#wcfsmdddmsfcw#.....",
  ".....#wwccfsssfcwww#.....",
  "....#cwwwwwwwwwwwccf#....",
  "....#fcwwwwwwwwwwccs#....",
  "...#sfcwwwwwwwwwccfsr#...",
  "...#sfcfcwwwwwwcfcfsr#...",
  "...#rfcfsfccccfsfcfsr#...",
  "..#mrsffsffffffsffsrm#...",
  "..#dmrrssrfsfsrssrrmd#...",
  "..#ddmmrmrsrsrmrmmdd#....",
  "...###ddmdm#mdmdd###.....",
  ".....#ddddd#ddddd#.......",
  "......#####.#####........",
];
const ninaResting = [
  "....##......##..............",
  "....#d#....#d#..............",
  "...#mmd####md#..######......",
  "..#crrsffssrm###wccccf##....",
  ".#wfsrmrrrmrsfcwwwwwccff#...",
  ".#wcsmmdddmmfcwwwwwwccffs#..",
  "#wwfr###d###sccwwwcccffss#..",
  "#cwfsmdd#ddmfcwccfffssrrm#..",
  "#fcwfsrmdmmrfffsrrrmmdddd##.",
  ".#ssrmmr##mmrrmddddddddmmd#.",
  "..#################...#####.",
];
function ninaPixels(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  x: number,
  y: number,
) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ".") continue;
      ctx.fillStyle = ninaCoat[row[i]];
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  });
}
export function ninaTribute() {
  const tribute = document.createElement("aside");
  tribute.className = "nina";
  tribute.innerHTML = `<canvas width="45" height="36" role="img" aria-label="Nina, de ojos azules, pelaje crema y patitas oscuras"></canvas>
    <div><strong>Nina</strong><p>Gracias por acompañarme durante 18 años.<br>Siempre conmigo.</p><time datetime="2024-02-29">29 de febrero de 2024</time></div>`;
  const ctx = tribute.querySelector("canvas")!.getContext("2d")!;
  ctx.fillStyle = "#251629";
  ctx.fillRect(9, 31, 28, 2);
  ninaPixels(ctx, ninaSitting, 10, 3);
  return tribute;
}
export function ninaAtRingside(t: number) {
  c.save();
  c.translate(140, 255);
  c.scale(1.5, 1.5);
  rect(-2, -2, 32, 3, "#23162aac");
  ninaPixels(c, ninaResting, 0, -11);
  c.restore();
  if (t < 240) {
    rect(142, 221, 38, 13, "#100f20de");
    text("NINA", 161, 231, 9, paper);
  }
}

const petSheet = new Image();
queueArt(petSheet, "__PETS_PNG__");
type PetPose = "sit" | "walk" | "run" | "stretch" | "sleep" | "cheer";
type PetFrame = [number, number, number, number];
// Each row has a portrait, a moving pose and a sleeping pose.
const petFrames: PetFrame[][] = [
  [
    [0, 10, 400, 340],
    [400, 48, 455, 273],
    [860, 110, 394, 230],
  ],
  [
    [0, 380, 350, 400],
    [370, 388, 470, 370],
    [855, 470, 385, 284],
  ],
  [
    [0, 790, 330, 450],
    [334, 790, 510, 460],
    [850, 925, 400, 303],
  ],
];
export function petPortrait(id: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 480;
  canvas.className = "pet-portrait";
  const [sx, sy, w, h] = petFrames[id][0];
  const paint = () =>
    canvas
      .getContext("2d")!
      .drawImage(petSheet, sx, sy, w, h, (canvas.width - w) / 2, 460 - h, w, h);
  if (petSheet.naturalWidth) paint();
  else petSheet.addEventListener("load", paint, { once: true });
  return canvas;
}

function drawSpectator(
  id: number,
  pose: PetPose,
  t: number,
  center: number,
  ground: number,
) {
  const moving = pose === "walk" || pose === "run";
  const stride = Math.abs(Math.sin(t / (pose === "run" ? 3 : 6)));
  const frame =
    pose === "sleep" ? 2 : pose === "sit" || pose === "cheer" ? 0 : 1;
  const [sx, sy, w, h] = petFrames[id][frame];
  const scale = id === 0 ? 0.13 : 0.092;
  const width = Math.round(w * scale);
  const height = Math.round(h * scale + (moving ? stride * 2 : 0));
  const lift = moving ? Math.round(stride * (pose === "run" ? 5 : 2)) : 0;
  c.drawImage(
    petSheet,
    sx,
    sy,
    w,
    h,
    center - Math.round(width / 2),
    ground - height - lift,
    width,
    height,
  );
}

function mascot(
  id: number,
  x: number,
  y: number,
  t: number,
  pose: PetPose,
  cheer: number,
) {
  const dog = id === 0,
    center = x + (dog ? 20 : 11);
  rect(x - 5, y - 3, dog ? 50 : 30, 5, "#140b2199");
  const lift = cheer ? Math.round(9 * Math.abs(Math.sin(cheer / 9))) : 0;
  drawSpectator(id, pose, t, center, y - lift);
  if (cheer) {
    const top = y - 55 - lift;
    rect(center - 6, top, 5, 4, "#ff6785");
    rect(center + 1, top, 5, 4, "#ff6785");
    for (let i = 0; i < 3; i++)
      rect(center - 6 + i * 2, top + 3 + i * 2, 12 - 4 * i, 2, "#ff6785");
  } else if (t < 240) {
    rect(center - 19, y - 59, 38, 13, "#100f20de");
    text(
      ["NANO", "CHIQUI", "BIGGIE"][id],
      center,
      y - 49,
      9,
      dog ? gold : paper,
    );
  } else if (pose === "sleep") text("Zz", center + 8, y - 36, 9, paper);
}

export function spectators(t: number, venue: number, lizo: boolean, cheer = 0) {
  if (!petSheet.naturalWidth || (!lizo && venue !== 0 && venue !== 4)) return;
  for (let id = 0; id < 3; id++) {
    const dog = id === 0;
    const phase = (t + id * 163) % 720;
    const pose: PetPose =
      !t && !cheer
        ? "sit"
        : cheer
          ? "cheer"
          : phase < 110 || phase >= 610
            ? "walk"
            : phase < 210
              ? dog
                ? "run"
                : "stretch"
              : phase >= 420 && phase < 610
                ? "sleep"
                : "sit";
    const distance = Math.min(1, phase / 110, (720 - phase) / 110);
    const sprint =
      dog && phase >= 110 && phase < 210
        ? Math.sin(((phase - 110) * Math.PI) / 100) * 26
        : 0;
    const x = dog
      ? 32 + Math.round(19 * distance + sprint)
      : (id === 1 ? 529 : 585) + Math.round(5 * distance);
    mascot(id, x, 256, t + cheer, pose, cheer);
  }
}
