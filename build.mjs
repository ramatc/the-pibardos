import { stripTypeScriptTypes } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const bundle = [
  "core",
  "bot",
  "cup",
  "stage",
  "skins",
  "fighter",
  "roster",
  "audio",
  "venues",
  "larrap",
  "finish",
  "album",
  "club",
  "season",
  "barrio",
  "career",
  "pads",
  "mascots",
  "polish",
  "main",
]
  .map((file) =>
    stripTypeScriptTypes(read("src/" + file + ".ts"))
      .replace(/^import[^;]+;/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n");
const embedded = bundle.replace(
  /__(COSTUME[0-3]|DUO|DUO2|RAMA|LIZORZO|GASTY|LLANOS|LARRAP|MC|DHARMA|ERROR|GESELL|BARRIO)_PNG__/g,
  (_, name) =>
    readFileSync("art/" + name.toLowerCase() + ".png").toString("base64"),
);
new Function(bundle);
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  read("shell.html").replace(
    "/*GAME*/",
    () => '"use strict";(()=>{' + embedded + "})();",
  ),
);
