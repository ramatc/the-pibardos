import { attacks, duel, kits, specials, step, styles } from "./core.ts";
import { c, gold, ink, paper, rect, screen, text } from "./stage.ts";
import { crew, panels } from "./roster.ts";
import { draw, fighterStatus } from "./fighter.ts";
import { portrait } from "./larrap.ts";
import { titles } from "./finish.ts";
import { mappedLabels, prefs, realMedals } from "./club.ts";
import { skinLabel, wardrobeDetails } from "./skins.ts";

const bios = [
  {
    role: "Potencia",
    personality: "Impulsivo",
    difficulty: "Media",
    story: "Del gimnasio al deploy. Directo, explosivo y sin plan B.",
    strength: "Castigo de cerca",
    weakness: "Entrar contra proyectiles",
    passive: "Furia · Recibir daño potencia tus golpes por un rato.",
  },
  {
    role: "Control",
    personality: "Creativo",
    difficulty: "Alta",
    story: "Produce sus beats y marca el tempo. Calmo hasta el drop.",
    strength: "Control a distancia",
    weakness: "Presión cuerpo a cuerpo",
    passive: "Guardia · Bloqueá en serie y potenciá tu respuesta.",
  },
  {
    role: "Presión",
    personality: "Competitivo",
    difficulty: "Baja",
    story: "Hincha de Chicago. Compite hasta en el último picado.",
    strength: "Velocidad y rachas",
    weakness: "Perder la iniciativa",
    passive: "Racha · Encadená impactos para aumentar el daño.",
  },
  {
    role: "Contraataque",
    personality: "Sereno",
    difficulty: "Alta",
    story: "Sale de Dharma con paciencia. Se va al cumple de la hermana.",
    strength: "Castigar errores",
    weakness: "Perseguir al rival",
    passive: "Ni me inmuto · Un bloqueo justo potencia la contra.",
  },
];

export function createProfile() {
  let hero = -1,
    moveIndex = -1;
  let inputSlot = 0;
  let preview: ReturnType<typeof duel> | undefined;
  let info: ReturnType<typeof wardrobeDetails>,
    medals: string[],
    controls: string[],
    style: number;
  function open(id: number, lineup: number[], picks: number[]) {
    hero = id;
    moveIndex = -1;
    const slot = Math.max(0, lineup.indexOf(id));
    inputSlot = slot;
    style = picks[slot];
    controls = mappedLabels(slot);
    info = wardrobeDetails(id);
    medals = realMedals(id);
    preview = duel([style, 0], true, [hero, (hero + 1) % crew.length]);
    screen.dataset.profile = String(id);
    announce();
  }
  function close() {
    hero = -1;
    preview = undefined;
    delete screen.dataset.profile;
  }
  function announce() {
    const bio = bios[hero],
      names = kits[hero].map((k) => specials[k]);
    screen.setAttribute(
      "aria-label",
      [
        "Ficha",
        crew[hero].name,
        crew[hero].alias,
        bio.role,
        "Personalidad: " + bio.personality,
        "Dificultad " + bio.difficulty,
        bio.story,
        "Fortaleza: " + bio.strength,
        "Debilidad: " + bio.weakness,
        bio.passive,
        ...names,
        titles[hero],
        "Medallas reales: " + (medals.join(", ") || "Sin medallas"),
        info.wins + " victorias virtuales",
        info.dates + " fechas en Carrera",
        ...info.outfits.map(
          (o) =>
            o.name +
            (o.requirement
              ? " bloqueada"
              : o.equipped
                ? " equipada"
                : " disponible"),
        ),
        moveIndex < 0
          ? "Espacio: probar especiales"
          : "Vista previa: " + names[moveIndex],
        "Flechas: cambiar · Esc: volver",
      ].join(" · "),
    );
  }
  function demo(index = (moveIndex + 1) % kits[hero].length) {
    moveIndex = index;
    preview = duel([style, 0], true, [hero, (hero + 1) % crew.length]);
    announce();
  }
  function tick() {
    if (!preview || moveIndex < 0 || fighterStatus([hero])) return;
    const p = preview.p[0];
    if (preview.elapsed && !p.action) return;
    if (prefs.motion && p.pose === "active") return;
    step(preview, [preview.elapsed ? "" : ["e", "de", "se"][moveIndex], ""]);
  }
  function paint(time: number) {
    if (!preview) return;
    const { name, alias, color } = crew[hero],
      bio = bios[hero];
    const left = (s: string, x: number, y: number, size = 11, tone = paper) =>
      text(s, x, y, size, tone, "left");
    rect(0, 0, 640, 360, "#100d20ef");
    rect(10, 10, 184, 298, "#231c38");
    rect(10, 10, 184, 4, color);
    portrait(panels[hero >> 1], hero % 2, 18, 21, 66);
    left("FICHA  0" + (hero + 1), 91, 36, 11, color);
    left(name, 91, 59, 19);
    left(skinLabel(hero), 91, 77, 10, gold);
    text(alias, 102, 105, 12, color);
    rect(20, 114, 164, 154, ink);
    rect(20, 114, 164, 154, color + "19");
    rect(30, 256, 144, 2, color);
    const loading = fighterStatus([hero]);
    if (loading) text(loading, 102, 193, 12);
    else {
      c.save();
      c.beginPath();
      c.rect(20, 114, 164, 154);
      c.clip();
      c.translate(95, 255);
      c.scale(0.94, 0.94);
      c.translate(-preview.p[0].x, -311);
      draw(preview.p[0], 0, prefs.motion ? 0 : time);
      c.restore();
    }
    rect(20, 274, 164, 26, color);
    text(
      "▶ VER ESPECIAL  " + (moveIndex < 0 ? "" : moveIndex + 1 + "/3"),
      102,
      292,
      12,
      ink,
    );
    left(bio.role.toUpperCase(), 208, 30, 19, color);
    rect(358, 13, 102, 22, color + "26");
    text(bio.personality.toUpperCase(), 409, 28, 11, color);
    text(
      "DIFICULTAD · " + bio.difficulty.toUpperCase(),
      624,
      29,
      11,
      gold,
      "right",
    );
    left(bio.story, 208, 51);
    left("+ " + bio.strength, 208, 70, 11, "#80efbc");
    left("− " + bio.weakness, 410, 70, 11, "#ff9ba5");
    left(bio.passive, 208, 90, 11, color);
    rect(204, 101, 426, 112, "#241c39");
    left("MOVIMIENTO", 212, 116, 10, gold);
    left("TECLA J" + (inputSlot + 1), 387, 116, 10, gold);
    const columns = [496, 550, 603];
    ["DAÑO", "INICIO", "RECUP."].forEach((s, i) =>
      text(s, columns[i], 116, 10, gold),
    );
    const rows = [
      ...kits[hero].map((key, i) => ({
        name: specials[key],
        input: ["", "→ + ", "↓ + "][i] + controls[5],
        data: attacks[key],
      })),
      { name: titles[hero], input: controls[6], data: attacks.u },
      {
        name: "FUERTE · " + styles[style].name,
        input: controls[2],
        data: styles[style].heavy,
      },
    ];
    rows.forEach((row, i) => {
      const y = 134 + i * 18,
        tone = i === 3 ? gold : i === moveIndex ? color : paper;
      if (i === moveIndex) rect(204, y - 13, 426, 17, color + "22");
      left(row.name, 212, y, row.name.length > 24 ? 10 : 11, tone);
      left(row.input, 387, y, 11, tone);
      const a = row.data;
      [a.damage, a.start, a.total - a.start - a.live].forEach((v, j) =>
        text(String(v) + (j ? " f" : ""), columns[j], y, 11, tone),
      );
    });
    left(
      "DAÑO BASE POR IMPACTO   /   f = CUADROS   /   → = ADELANTE",
      208,
      227,
      10,
      "#c9bedb",
    );
    left("MEDALLAS REALES", 208, 248, 11, gold);
    left("VICTORIAS / MEJOR CARRERA", 423, 248, 11, gold);
    const awardList = medals.join(" · ");
    left(
      awardList.length > 29
        ? medals.length + " · Ver Salón de la Fama"
        : awardList || "Sin medallas",
      208,
      265,
    );
    left(info.wins + " victorias · " + info.dates + " fechas", 423, 265);
    info.outfits.forEach(({ name, equipped, requirement }, i) => {
      const width = Math.floor(429 / info.outfits.length),
        x = 205 + i * width,
        center = x + Math.floor((width - 4) / 2);
      rect(x, 274, width - 4, 34, equipped ? color : "#362948");
      text(name, center, 288, 11, equipped ? ink : paper);
      text(
        requirement
          ? requirement.dates === null
            ? requirement.wins + " victorias"
            : requirement.wins + " vict. o " + requirement.dates + " fechas"
          : equipped
            ? "EQUIPADA"
            : "DISPONIBLE",
        center,
        302,
        width < 140 ? 9 : 10,
        equipped ? ink : gold,
      );
    });
    rect(10, 317, 148, 34, gold);
    text("‹ VOLVER  Esc / B", 84, 339, 12, ink);
    text("ESPACIO / A · ESPECIAL", 273, 339, 12, paper);
    rect(390, 317, 114, 34, "#372c54");
    rect(510, 317, 120, 34, "#372c54");
    text("← ANTERIOR", 447, 339, 12);
    text("SIGUIENTE →", 570, 339, 12);
  }
  return {
    open,
    close,
    tick,
    paint,
    demo,
    get id() {
      return hero;
    },
  };
}
