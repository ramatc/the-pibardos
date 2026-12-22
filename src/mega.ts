import { venues } from "./venues.ts";

const megaArt = "__MEGA_PNG__";
export function megaPortrait() {
  const img = new Image();
  img.src = megaArt;
  img.alt = "Mega Hamburguesa";
  img.className = "mega-boss";
  return img;
}

// Each encounter lives only as long as its Hall panel.
export function megaChallenge(
  available: boolean,
  collected: boolean,
  victory: () => void,
) {
  const root = document.createElement("section");
  root.className = "boss mega";
  if (!available) {
    root.innerHTML =
      "<b>JEFE BONUS · ???</b> Completá una pelea en el Mc para revelar al jefe.";
    return root;
  }
  root.innerHTML = `<div class="mega-arena"><div class="mega-stats"></div></div>
    <div class="mega-console"><small>EL MC / JEFE BONUS</small><h2>Mega Hamburguesa</h2>
    <div role="status"></div><div class="mega-pattern"></div><div class="mega-actions"></div></div>`;
  const arena = root.querySelector<HTMLElement>(".mega-arena")!;
  const scene = venues[1].image.cloneNode() as HTMLImageElement;
  scene.alt = "";
  arena.prepend(scene, megaPortrait());
  const stats = root.querySelector<HTMLElement>(".mega-stats")!;
  const prompt = root.querySelector<HTMLElement>("[role=status]")!;
  const pattern = root.querySelector<HTMLElement>(".mega-pattern")!;
  const controls = root.querySelector<HTMLElement>(".mega-actions")!;
  const names = ["Golpe", "Guardia", "Patada"];
  let phase = 1,
    lives = 3,
    cursor = 0;
  let combo: number[] = [];
  function button(label: string, run: () => void) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.onclick = run;
    controls.append(btn);
    return btn;
  }
  function health() {
    stats.textContent =
      "J1 " +
      "♥".repeat(lives) +
      "♡".repeat(3 - lives) +
      "  /  JEFE " +
      "▰".repeat(4 - phase) +
      "▱".repeat(phase - 1);
  }
  function menu(label: string, message: string) {
    prompt.textContent = message;
    pattern.replaceChildren();
    controls.replaceChildren();
    button(label, () => {
      phase = 1;
      lives = 3;
      reveal("Memorizá el combo.");
    }).className = "primary";
  }
  function reveal(message: string) {
    health();
    root.dataset.state = "read";
    cursor = 0;
    combo = Array.from(
      { length: phase + 2 },
      () => 1 + Math.floor(Math.random() * 3),
    );
    prompt.textContent =
      message + " Serie " + phase + "/3 · De izquierda a derecha.";
    pattern.replaceChildren();
    for (const n of combo) {
      const step = document.createElement("b");
      step.className = "mega-step";
      step.textContent = String(n);
      step.dataset.n = String(n);
      pattern.append(step);
    }
    controls.replaceChildren();
    button("Responder", () => {
      root.dataset.state = "play";
      prompt.textContent =
        "Repetí la serie con los botones o las teclas 1, 2 y 3.";
      pattern.textContent = "◇ ".repeat(combo.length);
      controls.replaceChildren();
      names.forEach((name, i) => {
        const btn = button(i + 1 + " · " + name, () => move(i + 1));
        btn.dataset.move = String(i + 1);
        btn.dataset.n = String(i + 1);
      });
      controls.querySelector("button")!.focus({ preventScroll: true });
    }).focus({ preventScroll: true });
  }
  function move(n: number) {
    if (root.dataset.state !== "play") return;
    if (n !== combo[cursor]) {
      lives--;
      if (lives) return reveal("¡Te pegó! Nueva secuencia.");
      root.dataset.state = "lost";
      health();
      menu("Reintentar", "K.O. · La Mega se quedó con el último golpe.");
    } else {
      cursor++;
      pattern.textContent =
        "◆ ".repeat(cursor) + "◇ ".repeat(combo.length - cursor);
      if (cursor < combo.length) return;
      phase++;
      if (phase <= 3) return reveal("¡Impacto! Memorizá el próximo combo.");
      root.dataset.state = "won";
      health();
      menu(
        "Revancha",
        collected
          ? "¡Victoria! · #12 ya está en tu álbum."
          : "¡Victoria! · Figurita legendaria #12 desbloqueada.",
      );
      if (!collected) {
        collected = true;
        victory();
      }
    }
    controls.querySelector("button")!.focus({ preventScroll: true });
  }
  root.onkeydown = (e) => {
    if (!e.repeat && ["1", "2", "3"].includes(e.key)) move(Number(e.key));
  };
  health();
  menu(
    "Desafiar",
    "Memorizá y repetí tres combos. Cada error cuesta una vida. " +
      (collected ? "★ #12 conseguida" : "Premio: figurita legendaria."),
  );
  return root;
}
