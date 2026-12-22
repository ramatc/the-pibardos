import { petPortrait } from "./mascots.ts";
import { venues } from "./venues.ts";

export function friesPortrait() {
  const pair = document.createElement("div");
  pair.className = "fries-pair";
  for (const id of [1, 2]) {
    const cat = petPortrait(id);
    cat.setAttribute("aria-label", id === 1 ? "Chiqui" : "Biggie");
    pair.append(cat);
  }
  pair.insertAdjacentHTML(
    "beforeend",
    `<svg viewBox="0 0 36 42" aria-label="Papas">
    <path fill="#ffca44" stroke="#8d431c" d="M6 23L2 7L7 6L10 16L9 2H14L15 15L17 5H21V16L24 1L29 2L27 16L31 8L35 10L30 25Z"/>
    <path fill="#ef394b" stroke="#50182b" stroke-width="2" d="M2 17Q18 25 34 17L30 40H6Z"/>
    <path fill="#ffdf54" d="M18 22L20 27H26L21 31L23 36L18 33L13 36L15 31L10 27H16Z"/>
  </svg>`,
  );
  return pair;
}

export function friesChallenge(
  available: boolean,
  collected: boolean,
  victory: () => void,
) {
  const root = document.createElement("section");
  root.className = "boss fries";
  if (!available) {
    root.innerHTML =
      "<b>DESAFÍO · ???</b> Ganá con Lizorzo en el Mc para conseguir a Chiqui y abrir el desafío.";
    return root;
  }
  root.innerHTML = `<div class="mega-arena"><div class="mega-stats"></div></div>
    <div class="mega-console"><small>EL MC / REFLEJOS</small><h2>¡Salvá las papas!</h2>
    <div role="status"></div><div class="fries-time"></div>
    <div class="mega-actions">
      <button type="button" class="primary" data-start>Jugar</button>
      <button type="button" data-side="left" hidden>← Izquierda</button>
      <button type="button" data-side="right" hidden>Derecha →</button>
    </div></div>`;
  const scene = venues[1].image.cloneNode() as HTMLImageElement;
  scene.alt = "";
  root.querySelector(".mega-arena")!.prepend(scene, friesPortrait());
  const score = root.querySelector(".mega-stats")!;
  const status = root.querySelector("[role=status]")!;
  const bar = root.querySelector(".fries-time")!;
  const start = root.querySelector<HTMLButtonElement>("[data-start]")!;
  const sides = root.querySelectorAll<HTMLButtonElement>("[data-side]");
  let saved = 0,
    stolen = 0;
  function update() {
    score.textContent = "A SALVO " + saved + "/5 · ROBADAS " + stolen + "/3";
  }
  update();
  status.textContent =
    "Mové las papas al lado contrario del gato que se acerca. Usá ← y → o los botones. " +
    (collected ? "★ #14 conseguida" : "Salvá 5 antes de que se lleven 3.");
  function turn() {
    if (!root.isConnected) return;
    delete root.dataset.slide;
    const left = Math.random() < 0.5;
    root.dataset.cat = left ? "chiqui" : "biggie";
    status.textContent = left
      ? "¡Chiqui por la izquierda!"
      : "¡Biggie por la derecha!";
    const clock = document.createElement("i");
    clock.style.animationDuration = 1700 - 180 * saved + "ms";
    clock.onanimationend = () => {
      if (clock.isConnected) answer();
    };
    bar.replaceChildren(clock);
  }
  function answer(side?: string) {
    const cat = root.dataset.cat;
    if (!cat) return;
    delete root.dataset.cat;
    bar.replaceChildren();
    const safe = cat === "chiqui" ? "right" : "left";
    if (side === safe) {
      saved++;
      status.textContent = "¡A salvo!";
    } else {
      stolen++;
      status.textContent = "¡Se llevaron una porción!";
    }
    root.dataset.slide = side ?? (cat === "chiqui" ? "left" : "right");
    update();
    if (saved < 5 && stolen < 3) {
      window.setTimeout(turn, 560);
      return;
    }
    start.hidden = false;
    sides.forEach((btn) => (btn.hidden = true));
    start.focus({ preventScroll: true });
    if (stolen === 3) {
      status.textContent = "Chiqui y Biggie se quedaron con el pedido.";
      start.textContent = "Reintentar";
      return;
    }
    status.textContent = collected
      ? "¡A salvo! · #14 ya está en tu álbum."
      : "¡A salvo! · Figurita épica #14 desbloqueada.";
    start.textContent = "Revancha";
    if (!collected) {
      collected = true;
      victory();
    }
  }
  start.onclick = () => {
    start.hidden = true;
    sides.forEach((btn) => (btn.hidden = false));
    sides[0].focus({ preventScroll: true });
    saved = stolen = 0;
    update();
    turn();
  };
  sides.forEach((btn) => (btn.onclick = () => answer(btn.dataset.side)));
  root.onkeydown = (e) => {
    if (!start.hidden || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) answer(e.key === "ArrowLeft" ? "left" : "right");
  };
  return root;
}
