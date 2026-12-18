import { stripTypeScriptTypes } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const bundle = ["core", "stage", "fighter", "main"]
  .map((file) =>
    stripTypeScriptTypes(read("src/" + file + ".ts"))
      .replace(/^import[^;]+;/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n");
new Function(bundle);
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  read("shell.html").replace(
    "/*GAME*/",
    () => '"use strict";(()=>{' + bundle + "})();",
  ),
);
