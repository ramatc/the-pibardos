import {
  readFileSync,
  existsSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
} from "node:fs";

export function voicePack(web) {
  const bank = {},
    published = new Set();
  const output = "dist/web/voices";
  for (const name of ["rama", "lizorzo", "gasty", "llanos", "announcer"]) {
    const lines = JSON.parse(readFileSync("voices/" + name + ".json", "utf8"));
    bank[name] = {};
    for (const [cue, variants] of Object.entries(lines)) {
      if (!Array.isArray(variants))
        throw Error("Invalid voice list: " + name + "/" + cue);
      for (const variant of variants) {
        if (variant?.approved !== true) continue;
        const { file, text, opponent } = variant;
        if (
          typeof file !== "string" ||
          !file.startsWith(name + "-") ||
          !/^[a-z0-9-]+\.(mp3|wav)$/.test(file) ||
          typeof text !== "string" ||
          !text.trim() ||
          (opponent !== undefined &&
            !["rama", "lizorzo", "gasty", "llanos"].includes(opponent))
        )
          throw Error("Invalid approved voice: " + name + "/" + cue);
        const path = "voices/" + file;
        let src = "";
        if (existsSync(path)) {
          const bytes = readFileSync(path);
          if (web) {
            mkdirSync(output, { recursive: true });
            writeFileSync("dist/web/" + path, bytes);
            published.add(file);
            src = path;
          } else {
            src =
              "data:audio/" +
              (file.endsWith(".wav") ? "wav" : "mpeg") +
              ";base64," +
              bytes.toString("base64");
          }
        } else if (web) console.warn("Missing voice, subtitles only: " + path);
        (bank[name][cue] ??= []).push({ text, src, opponent });
      }
    }
  }
  if (
    web &&
    existsSync(output) &&
    readdirSync(output).some((file) => !published.has(file))
  )
    throw Error(
      "Stale files in dist/web/voices. Rebuild in a clean output folder before publishing.",
    );
  return JSON.stringify(bank).replaceAll("<", "\\u003c");
}
