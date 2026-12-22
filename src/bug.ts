import { venues } from "./venues.ts";

export function bugPortrait() {
  const image = new Image();
  image.className = "mega-boss";
  image.src = "__BUG_PNG__";
  image.alt = "Bug de Producción";
  return image;
}

export function bugChallenge(
  available: boolean,
  collected: boolean,
  victory: () => void,
) {
  const root = document.createElement("section");
  root.className = "boss bug";
  if (!available) {
    root.innerHTML =
      "<b>JEFE BONUS · ???</b> Desbloqueá Code Review: completá Rama contra Gasty en Error 500 con victoria humana.";
    return root;
  }
  root.innerHTML = `<div class="mega-arena"><div class="mega-stats"></div></div>
    <div class="mega-console"><small>ERROR 500 / JEFE BONUS</small>
    <h2>Bug de Producción</h2><div role="status"></div>
    <div class="patch-track" hidden><i class="patch-target"></i></div>
    <div class="mega-actions"><button type="button" class="primary">Desafiar</button></div></div>`;
  const scene = venues[3].image.cloneNode() as HTMLImageElement;
  scene.alt = "";
  root.querySelector(".mega-arena")!.prepend(scene, bugPortrait());
  const stats = root.querySelector(".mega-stats")!;
  const prompt = root.querySelector("[role=status]")!;
  const track = root.querySelector<HTMLElement>(".patch-track")!;
  const zone = root.querySelector<HTMLElement>(".patch-target")!;
  const button = root.querySelector("button")!;
  const phases = [
    { left: 40, width: 30, ms: 1500 },
    { left: 18, width: 24, ms: 1200 },
    { left: 67, width: 20, ms: 1000 },
  ];
  let hits = 0,
    lives = 3;
  prompt.textContent =
    "Aplicá tres parches cuando la línea blanca cruce la zona celeste. " +
    (collected ? "★ #13 conseguida" : "Tenés tres vidas.");
  function health() {
    stats.textContent =
      "J1 " +
      "♥".repeat(lives) +
      "♡".repeat(3 - lives) +
      " / PARCHES " +
      hits +
      "/3";
  }
  health();
  function startSweep() {
    const phase = phases[hits];
    zone.style.left = phase.left + "%";
    zone.style.width = phase.width + "%";
    const marker = document.createElement("i");
    marker.className = "patch-marker";
    marker.style.animationDuration = phase.ms + "ms";
    track.replaceChildren(zone, marker);
  }
  button.onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  button.onclick = () => {
    if (track.hidden) {
      hits = 0;
      lives = 3;
      root.dataset.state = "play";
      button.textContent = "Aplicar parche";
      prompt.textContent = "Tocá el botón o pulsá Enter en la zona celeste.";
      track.hidden = false;
      health();
      startSweep();
      return;
    }
    // Judge the displayed position, including on the return sweep.
    const marker = track
      .querySelector(".patch-marker")!
      .getBoundingClientRect();
    const center = marker.left + marker.width / 2;
    const target = zone.getBoundingClientRect();
    if (!target.width) return;
    if (center >= target.left && center <= target.right) {
      hits++;
      prompt.textContent = "¡Parche aplicado! El bug se acelera.";
    } else {
      lives--;
      prompt.textContent = "Falló el parche. Perdiste una vida.";
    }
    health();
    if (lives && hits < phases.length) {
      startSweep();
      return;
    }
    track.hidden = true;
    root.dataset.state = lives ? "won" : "lost";
    button.textContent = lives ? "Revancha" : "Reintentar";
    if (!lives) {
      prompt.textContent = "K.O. · El servidor sigue caído.";
      return;
    }
    prompt.textContent = collected
      ? "¡Servidor en línea! · #13 ya está en tu álbum."
      : "¡Servidor en línea! · Figurita legendaria #13 desbloqueada.";
    if (!collected) {
      collected = true;
      victory();
    }
  };
  return root;
}
