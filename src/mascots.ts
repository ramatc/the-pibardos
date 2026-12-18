import { c, ink, rect, text, paper, gold } from "./stage.ts";
const dachshund = [
  "..............####....",
  ".............#bbba#...",
  "............#dbbbba#..",
  "............#dbd#baa##",
  "............#dbdbbaaa#",
  "............#dddbb###.",
  ".############ddbr#....",
  "#abbbbbbbbbbbbbr#.....",
  "#bbbbbbbbbbbbbar#.....",
  "#bbdddddddddbba#......",
  ".#bd#########bd#......",
  ".#aa#.......#aa#......",
  ".####.......####......",
];
const kitten = [
  "..#.....#...",
  ".#g#...#g#..",
  ".#gg###gg#..",
  ".#ggggggg#..",
  "#gg#wgw#gg#.",
  "#ggwwpwwgg#.",
  ".#wwwwwww#..",
  "..#gwwwg#...",
  "..#ggwwgg#..",
  ".#gggwwgg#..",
  ".#gggwwggg#.",
  ".#ggwwwwgg#.",
  "..########..",
];
const fur: Record<string, string> = {
  "#": ink,
  b: "#ad5128",
  d: "#642e22",
  a: "#f79b43",
  r: "#f53d54",
  g: "#85889f",
  w: paper,
  p: "#fd828b",
};
function mascot(id: number, x: number, y: number, t: number) {
  const dog = id === 0,
    frame = dog ? dachshund : kitten;
  const flick = Math.sin(t / (dog ? 5 : 16) + id);
  c.save();
  c.translate(x, y);
  rect(-5, -3, dog ? 50 : 30, 5, "#140b2199");
  if (id === 2) {
    c.translate(22, 0);
    c.scale(-1, 1);
  }
  for (let k = 0; k < 6; k++) {
    const px = dog ? 2 - 2 * k : 17 + k * 2,
      py = dog
        ? -11 - k * (1 + flick)
        : -5 - Math.pow(k / 2, 2) * (1.5 + flick);
    rect(px, py - 1, 5, 6, ink);
    rect(px, py, 4, 3, dog ? fur.b : fur.g);
  }
  frame.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      let color = fur[row[i]];
      if (!color) continue;
      if (id === 2 && row[i] === "g")
        color = j > 7 && i < 5 ? paper : "#515972";
      rect(i * 2, (j - frame.length) * 2, 2, 2, color);
    }
  });
  c.restore();
  if (t < 240) {
    const center = x + (dog ? 20 : 11);
    rect(center - 19, y - 43, 38, 13, "#100f20de");
    text(
      ["NANO", "CHIQUI", "BIGGIE"][id],
      center,
      y - 33,
      9,
      dog ? gold : paper,
    );
  }
}
export function spectators(t: number, venue: number, lizo: boolean) {
  if (!lizo && venue !== 0 && venue !== 4) return;
  mascot(0, 32 + Math.min(19, Math.floor(t / 5)), 256, t);
  mascot(1, 543, 256, t);
  mascot(2, 585, 256, t);
}
