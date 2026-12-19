export const screen = document.querySelector("canvas")!;
export let c = screen.getContext("2d")!;
export const ink = "#100f20",
  paper = "#fff4d6",
  gold = "#ffca43";
export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function text(
  s: string,
  x: number,
  y: number,
  size: number,
  color = paper,
  align: CanvasTextAlign = "center",
) {
  c.font = "900 " + size + "px Consolas, monospace";
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(s, x, y);
}
export function line(
  x: number,
  y: number,
  u: number,
  v: number,
  w: number,
  col: string,
) {
  const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
  for (let i = 0; i <= n; i += 1)
    rect(
      x + ((u - x) * i) / n - w / 2,
      y + ((v - y) * i) / n - w / 2,
      w,
      w,
      col,
    );
}
export function backdrop() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const target = c;
  c = canvas.getContext("2d")!;
  let seed = 492;
  const rnd = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const sky = c.createLinearGradient(0, 0, 0, 235);
  ["#231e49", "#664182", "#e16b81", "#ff9965", "#ffd075"].forEach((k, i) =>
    sky.addColorStop(i / 4, k),
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, 640, 260);
  for (let i = 0; i < 90; i++) rect(rnd(640), rnd(91), 1, 1, "#ffe9c577");
  for (let y = -42; y <= 42; y += 2) {
    let x = Math.floor(Math.sqrt(1764 - y * y));
    if (y < 12 || y % 8 !== 0) rect(472 - x, 131 + y, 2 * x, 2, "#ffe79b");
  }
  for (let j = 0; j < 38; j++) {
    let x = rnd(710) - 60,
      y = 50 + rnd(116);
    for (let i = 0; i < 8; i++)
      rect(x + rnd(60), y + rnd(8), 10 + rnd(64), 1 + rnd(3), "#ffb8874a");
  }
  for (let layer = 0; layer < 3; layer++) {
    const col = ["#a75570", "#603959", "#332744"][layer];
    for (let x = -8; x < 640;) {
      const w = 16 + rnd(24 + layer * 8),
        y = 173 + layer * 27 - rnd(60) - Math.floor(Math.abs(x - 320) / 9);
      rect(x, y, w, 260 - y, col);
      rect(x, y, w, 2, "#ffad7566");
      rect(x + 3, y - 6, w / 2, 6, col);
      if (rnd(2)) {
        rect(x + 8, y - 18, 10, 12, col);
        rect(x + 7, y - 17, 12, 2, col);
        rect(x + 3, y - 27, 1, 24, col);
      }
      for (let j = y + 6; j < 245; j += 8)
        for (let i = x + 4; i < x + w - 4; i += 7)
          rect(
            i,
            j,
            4,
            4,
            rnd(6) ? "#241d3b40" : rnd(2) ? "#ffa461" : "#ffda85",
          );
      x += w + 2;
    }
  }
  for (let side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(640, 0);
      c.scale(-1, 1);
    }
    rect(0, 82, 54, 175, "#211b33");
    rect(0, 80, 58, 4, ink);
    for (let y = 96; y < 239; y += 35) {
      rect(4, y, 42, 24, ink);
      rect(7, y + 2, 16, 18, "#a65657");
      rect(26, y + 2, 17, 18, "#f89a55");
      for (let j = 0; j < 3; j++) rect(0, y + 12 + 4 * j, 54, 2, ink);
    }
    rect(77, 47, 7, 210, ink);
    rect(78, 48, 2, 200, "#774052");
    for (let y of [59, 75]) {
      rect(59, y, 46, 4, ink);
      for (let i = 63; i < 104; i += 12) rect(i, y - 5, 4, 7, ink);
    }
    for (let z = 0; z < 3; z++)
      for (let x = 0; x < 260; x++) {
        let t = x / 260;
        rect(
          x + 66,
          57 + z * 9 + Math.sin(t * Math.PI) * 26 - 80 * t,
          2,
          1.6,
          ink,
        );
      }
    c.restore();
  }
  // Chain link fence and tiled parapet
  for (let i = -80; i < 650; i += 16) {
    line(i, 191, i + 63, 254, 1, "#20183099");
    line(i + 63, 191, i, 254, 1, "#20183099");
  }
  rect(0, 189, 640, 4, "#211b34");
  rect(0, 189, 640, 1, "#ec8a6e");
  for (let x = 0; x < 650; x += 80) rect(x, 188, 4, 70, "#24192f");
  rect(0, 248, 640, 38, "#2c2238");
  rect(0, 247, 640, 3, "#c47066");
  rect(0, 250, 640, 4, ink);
  for (let i = 0; i < 140; i++)
    rect(rnd(640), 255 + rnd(28), rnd(16), 2, "#49304b");
  for (let side of [0, 1]) {
    const x = side ? 576 : 12;
    rect(x, 216, 52, 69, ink);
    rect(x + 3, 219, 46, 63, "#383044");
    for (let y of [234, 264])
      for (let r of [14, 11, 8, 4]) {
        c.fillStyle = r === 11 ? "#554159" : r === 4 ? "#a35e63" : ink;
        c.beginPath();
        c.arc(x + 26, y, r, 0, 7);
        c.fill();
      }
  }
  rect(0, 283, 640, 77, "#56405a");
  for (let i = 0; i < 1500; i++)
    rect(
      rnd(640),
      284 + rnd(75),
      rnd(20),
      rnd(3),
      rnd(2) ? "#ffb47e20" : "#170f282e",
    );
  for (let y of [283, 296, 316, 345]) {
    rect(0, y, 640, 2, "#271f37");
    rect(0, y + 2, 640, 1, "#ac6863");
  }
  for (let x = -80; x < 720; x += 80)
    line(x, 284, x + (x - 320) * 0.5, 360, 2, "#31243e");
  for (let i = 0; i < 640; i += 22) rect(i, 328, 15, 3, "#f5aa5f");
  rect(0, 346, 640, 14, "#161327");
  c = target;
  return canvas;
}
const letters: Record<string, string> = {
  P: "11110/11001/11001/11110/11000/11000/11000",
  I: "11/11/11/11/11/11/11",
  B: "11110/11001/11001/11110/11001/11001/11110",
  A: "01110/11001/11001/11111/11001/11001/11001",
  R: "11110/11001/11001/11110/11100/11010/11001",
  D: "11110/11001/11001/11001/11001/11001/11110",
  O: "01110/11001/11001/11001/11001/11001/01110",
  S: "01111/11000/11000/01110/00011/00011/11110",
};
export function logo() {
  c.save();
  c.translate(320, 107);
  c.transform(1, -0.047, -0.17, 1, 0, 0);
  for (let pass = 0; pass < 3; pass++) {
    let x = -132;
    for (const k of "PIBARDOS") {
      const rows = letters[k].split("/");
      rows.forEach((r, j) =>
        [...r].forEach((v, i) => {
          if (v === "1") {
            const pad = [4, 2, 0][pass];
            rect(
              x + 6 * i - pad,
              7 * j - pad + [4, 3, 0][pass],
              6 + pad * 2,
              7 + pad * 2,
              [ink, "#bd4239", paper][pass],
            );
          }
        }),
      );
      x += 6 * (rows[0].length + 1);
    }
  }
  rect(-28, -22, 54, 19, ink);
  text("THE", 0, -7, 16, gold);
  rect(-73, 52, 146, 24, ink);
  rect(-69, 50, 138, 22, gold);
  text("FIGHT CLUB", 0, 67, 20, ink);
  c.restore();
}

const pendingArt = new Map<HTMLImageElement, string>();
export function queueArt(
  image: HTMLImageElement,
  url: string,
  optional = false,
) {
  if (url.startsWith("data:")) image.src = url;
  else if (optional) image.dataset.source = url;
  else pendingArt.set(image, url);
}
export function loadSelectionArt() {
  for (const [image, url] of pendingArt) image.src = url;
  pendingArt.clear();
}
export function loadOptionalArt(image: HTMLImageElement) {
  if (image.dataset.source) {
    image.src = image.dataset.source;
    delete image.dataset.source;
  }
}
