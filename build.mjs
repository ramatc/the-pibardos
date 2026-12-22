import { voicePack } from "./voice-pack.mjs";
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, mkdirSync, copyFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const editions = JSON.parse(read("docs/pibardolimpiadas.json")).ediciones;
if (
  !Array.isArray(editions) ||
  !editions.length ||
  new Set(editions.map((e) => e.id)).size !== editions.length
)
  throw Error("Expected unique cup editions");
for (const e of editions) {
  if (
    !e.id ||
    !e.disciplinas.length ||
    new Set(e.disciplinas.map((d) => d.disciplina)).size !==
      e.disciplinas.length ||
    e.disciplinas.some(
      (d) =>
        !d.disciplina ||
        ![null, "Rama", "Lizorzo", "Gasty", "Llanos"].includes(d.ganador),
    )
  )
    throw Error("Invalid cup edition: " + e.id);
}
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
  "mega",
  "bug",
  "fries",
  "club",
  "voices",
  "season",
  "penalties",
  "minigames",
  "barrio",
  "career",
  "pads",
  "mascots",
  "polish",
  "front",
  "profile",
  "main",
]
  .map((file) =>
    stripTypeScriptTypes(read("src/" + file + ".ts"))
      .replace(/^import[^;]+;/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n")
  .replace('"__REAL_EDITIONS__"', () =>
    JSON.stringify(JSON.stringify(editions)).replaceAll("<", "\\u003c"),
  );

new Function(bundle);
const template = read("shell.html").replace(
  "/*GAME*/",
  () => '"use strict";(()=>{' + bundle + "})();",
);
mkdirSync("dist/web/art", { recursive: true });
for (const web of [true, false]) {
  const html = template.replace(/__([A-Z0-9]+)_PNG__/g, (_, name) => {
    const path = "art/" + name.toLowerCase() + ".png";
    if (!web)
      return "data:image/png;base64," + readFileSync(path).toString("base64");
    copyFileSync(path, "dist/web/" + path);
    return path;
  });
  writeFileSync(
    web ? "dist/web/index.html" : "dist/index.html",
    html.replace("__VOICE_BANK__", () => voicePack(web)),
  );
}
