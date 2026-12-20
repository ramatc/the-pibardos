import { penaltySprite } from "./fighter.ts";
import { crew, panels } from "./roster.ts";
import { panelPortrait } from "./skins.ts";

const penaltyPitch = `<svg viewBox="0 0 300 100" role="img" aria-label="Arco frente a la tribuna de Chicago" shape-rendering="crispEdges">
  <defs>
    <pattern id="bleachers" width="24" height="12" patternUnits="userSpaceOnUse">
      <path fill="#192238" d="M0 0h24v12H0z"/>
      <path fill="#00a378" d="M1 1h4v4H1zM15 7h5v4h-5z"/>
      <path fill="#748292" d="M9 3h2v2H9zM22 0h2v3h-2zM4 8h3v3H4z"/>
    </pattern>
    <pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6V0h6" fill="none" stroke="#b9dddf" stroke-opacity=".55"/>
    </pattern>
  </defs>
  <path fill="#282142" d="M0 0h300v100H0z"/>
  <path d="M0 4h300v48H0z" fill="url(#bleachers)"/>
  <path d="M0 14h300v10H0z" fill="#008c62"/>
  <path d="M0 17h300v4H0z" fill="#0f1725"/>
  <path d="M0 50h300v50H0z" fill="#17754e"/>
  <path d="M0 63h300v10H0zM0 86h300v14H0z" fill="#238857"/>
  <path d="M0 59h300M24 59L8 79h284l-16-20" fill="none" stroke="#a5e8bf"/>
  <path d="M60 59V8h180v51" fill="#122538" fill-opacity=".87" stroke="#e8faff" stroke-width="4"/>
  <path fill="url(#net)" d="M61 10h178v48H61z"/>
  <rect data-target x="62" y="10" width="56" height="47" fill="#ffd744" opacity="0"/>
  <g data-keeper>
    <ellipse cy="59" rx="15" ry="2" fill="#0b382a"/>
    <foreignObject x="-23" y="13" width="46" height="46" transform="scale(-1 1)"><canvas width="128" height="128"></canvas></foreignObject>
  </g>
  <g data-shooter>
    <ellipse cx="109" cy="96" rx="19" ry="3" fill="#0b382a"/>
    <foreignObject x="82" y="42" width="54" height="54"><canvas width="128" height="128"></canvas></foreignObject>
  </g>
  <circle cx="150" cy="88" r="2" fill="white"/>
  <g data-ball><circle r="6" fill="#fff" stroke="#101125"/><path fill="#11152a" d="M-2-2h4v4h-4zM-5 1h2v3h-2zM3-4h2v3H3zM0 4h3v2H0z"/></g>
</svg>`;

export function mountPenalties(
  host: HTMLElement,
  reduced: boolean,
  paid: boolean,
  award: () => boolean,
  back: () => void,
  hero: number,
  rival: number,
) {
  const selection = document.createElement("div");
  selection.className = "shootout-menu";
  host.append(selection);
  for (const defend of [false, true]) {
    const start = document.createElement("button");
    const label = defend ? "Atajar penales" : "Patear penales";
    start.dataset.penalty = "";
    start.setAttribute("aria-label", label);
    start.innerHTML = `${label}<small>4 de 5 · ${paid ? "Práctica" : "+$200"}</small>`;
    start.onclick = () => play(defend, label);
    selection.append(start);
  }

  function play(defend: boolean, label: string) {
    const directions = ["Izquierda", "Centro", "Derecha"];
    host.innerHTML = `<div class="shootout" tabindex="-1">
      <header><b>${label}</b><strong data-tally></strong><button data-exit>Omitir</button></header>
      <div data-field>${penaltyPitch}</div>
      <div class="shot-time"><i></i></div>
      <div data-call aria-live="polite"></div>
      <div class="shot-keys">${directions.map((name, i) => `<button data-kick aria-label="${name}">${i + 1} · ${name}</button>`).join("")}</div>
    </div>`;
    host.scrollTop = 0;
    const box = host.querySelector<HTMLElement>(".shootout")!;
    const field = box.querySelector<HTMLElement>("[data-field]")!;
    const ball = field.querySelector("[data-ball]")!;
    const keeper = field.querySelector("[data-keeper]")!;
    const shooter = field.querySelector("[data-shooter]")!;
    function player(role: "shooter" | "keeper", id: number) {
      const person = crew[id];
      const body = role === "shooter" ? shooter : keeper;
      body.setAttribute("aria-label", person.name);
      penaltySprite(id, body.querySelector("canvas")!);
      const card = document.createElement("div");
      card.dataset.card = role;
      card.style.color = person.color;
      card.innerHTML = `<b>${role === "shooter" ? "PATEA" : "ATAJA"}</b><canvas width="96" height="96"></canvas><strong>${person.name}</strong>`;
      field.append(card);
      panelPortrait(card.querySelector("canvas")!, id, panels[id >> 1]);
    }
    player("shooter", defend ? rival : hero);
    player("keeper", defend ? hero : rival);
    const target = field.querySelector("[data-target]")!;
    const call = box.querySelector<HTMLElement>("[data-call]")!;
    const tally = box.querySelector<HTMLElement>("[data-tally]")!;
    const bar = box.querySelector<HTMLElement>(".shot-time i")!;
    const keys = box.querySelectorAll<HTMLButtonElement>("[data-kick]");
    const exit = box.querySelector<HTMLButtonElement>("[data-exit]")!;
    const x = (lane: number) => 90 + 60 * lane;
    let attempt = 0,
      hits = 0,
      lane = 1,
      initialLane = 1,
      started = 0,
      resolved = false,
      done = false;
    let shot = 1,
      dive = 1;
    const active = () => !done && box.isConnected && !box.closest("[hidden]");
    exit.onclick = () => {
      done = true;
      back();
    };
    function begin(now: number) {
      attempt++;
      started = now;
      resolved = false;
      initialLane = lane = Math.floor(Math.random() * 3);
      bar.style.width = "100%";
      field.dataset.lane = String(lane);
      tally.textContent = `${attempt}/5 · ✓ ${hits}`;
      ball.setAttribute("transform", "translate(150 87)");
      shooter.removeAttribute("transform");
      target.setAttribute("opacity", "0");
      keeper.setAttribute("transform", `translate(${x(defend ? 1 : lane)} 0)`);
      call.textContent = defend
        ? "Esperá la señal amarilla…"
        : "Pateá donde no esté el arquero";
      keys.forEach((key) => (key.disabled = defend));
    }
    function choose(side: number) {
      if (!active() || resolved) return;
      const now = performance.now();
      const elapsed = now - started;
      if (defend && elapsed < 900) return;
      if (elapsed >= 3000) side = -1;
      resolved = true;
      started = now;
      const ok = side >= 0 && (defend ? side === lane : side !== lane);
      if (ok) hits++;
      shot = defend ? lane : side;
      dive = defend ? side : lane;
      call.textContent =
        side < 0
          ? "¡Tiempo!"
          : defend
            ? ok
              ? "¡Atajadón!"
              : "Gol del rival"
            : ok
              ? "¡Gol del Torito!"
              : "¡La atajó!";
      tally.textContent = `${attempt}/5 · ✓ ${hits}`;
      keys.forEach((key) => (key.disabled = true));
      box.focus({ preventScroll: true });
    }
    keys.forEach((key, i) => (key.onclick = () => choose(i)));
    box.onkeydown = (e) => {
      const side = ["1", "2", "3"].indexOf(e.key);
      if (side >= 0 && !e.repeat) choose(side);
    };
    function frame() {
      if (!active()) return;
      const now = performance.now();
      const elapsed = now - started;
      if (!resolved) {
        bar.style.width = Math.max(0, 100 - elapsed / 30) + "%";
        if (defend && elapsed >= 900 && keys[0].disabled) {
          target.setAttribute("x", String(x(lane) - 28));
          target.setAttribute("opacity", ".8");
          call.textContent = "¡Atajá! · " + directions[lane];
          keys.forEach((key) => (key.disabled = false));
        }
        if (!defend) {
          const current = (initialLane + Math.floor(elapsed / 700)) % 3;
          if (current !== lane) {
            lane = current;
            field.dataset.lane = String(lane);
            keeper.setAttribute("transform", `translate(${x(lane)} 0)`);
          }
        }
        if (elapsed >= 3000) choose(-1);
      } else {
        const t = reduced ? 1 : Math.min(1, elapsed / 320);
        if (shot >= 0 && !reduced) {
          const lean = Math.sin(Math.PI * Math.min(1, elapsed / 500));
          shooter.setAttribute(
            "transform",
            `translate(${18 * lean} 0) rotate(${-12 * lean} 109 92)`,
          );
        }
        if (shot >= 0)
          ball.setAttribute(
            "transform",
            `translate(${150 + (x(shot) - 150) * t} ${87 - 55 * t}) scale(${1 - 0.35 * t})`,
          );
        if (defend && dive >= 0)
          keeper.setAttribute(
            "transform",
            `translate(${150 + (x(dive) - 150) * t} 0) rotate(${(dive - 1) * 44 * t} 0 36)`,
          );
        if (elapsed >= 900) {
          if (attempt === 5) {
            done = true;
            const reward =
              hits < 4 ? "Sin premio" : award() ? "+$200" : "Premio ya cobrado";
            box.innerHTML = `<div data-result>${label}<br><strong>${hits} de 5</strong><br>${reward}</div><button>Volver al mapa</button>`;
            const close = box.querySelector("button")!;
            close.onclick = back;
            close.focus();
            return;
          }
          begin(now);
        }
      }
      requestAnimationFrame(frame);
    }
    begin(performance.now());
    box.focus({ preventScroll: true });
    frame();
  }
}
