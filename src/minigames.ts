import { mountPenalties } from "./penalties.ts";

const blockGames = [
  { name: "Pulso de hierro", hint: "Frená la barra en la zona verde." },
  { name: "Freestyle", hint: "Elegí la palabra que rima." },
  { name: "Código en tránsito", hint: "Completá la secuencia." },
  { name: "Reflejos de sofá", hint: "Tocá el botón que se enciende." },
  { name: "Horno de Dharma", hint: "Despachá el pan que pide cada cliente." },
  null,
  { name: "Paseo de mascotas", hint: "Elegí lo que necesita cada mascota." },
];

export function mountBlockGame(
  host: HTMLElement,
  place: number,
  reduced: boolean,
  paid: boolean,
  award: () => boolean,
  back: () => void,
  hero: number,
  rival: number,
) {
  const game = blockGames[place];
  if (!game) return;
  if (place === 6) mountPenalties(host, reduced, paid, award, back, hero, rival);
  const trigger = document.createElement("button");
  trigger.dataset.play = "";
  trigger.innerHTML = `▶ ${game.name}<small>20 s · ${paid ? "Práctica" : "5 aciertos · +$200"}</small>`;
  host.append(trigger);
  trigger.onclick = () => {
    host.innerHTML = `<div data-game>
      <header><b>${game.name}</b><strong data-clock>20 s</strong></header>
      <progress max="20" value="20" aria-label="Tiempo restante"></progress>
      <small>${game.hint} Meta: 5.</small>
      <div data-prompt></div>
      <div data-answers></div>
      <footer><b data-score>0 / 5</b><button data-skip>Omitir</button></footer>
    </div>`;
    host.scrollTop = 0;
    const box = host.querySelector<HTMLElement>("[data-game]")!;
    const prompt = box.querySelector<HTMLElement>("[data-prompt]")!;
    const answers = box.querySelector<HTMLElement>("[data-answers]")!;
    const score = box.querySelector<HTMLElement>("[data-score]")!;
    const clock = box.querySelector<HTMLElement>("[data-clock]")!;
    const progress = box.querySelector("progress")!;
    const start = performance.now();
    let hits = 0,
      index = 0,
      ready = 0,
      finished = false;
    const random = (n: number) => Math.floor(Math.random() * n);
    let cursor = random(3);
    const skip = box.querySelector<HTMLButtonElement>("[data-skip]")!;
    skip.onclick = () => {
      finished = true;
      back();
    };
    function finish() {
      if (finished || !box.isConnected) return;
      finished = true;
      const result =
        hits < 5 ? "Sin premio" : award() ? "+$200" : "Premio ya cobrado";
      box.innerHTML = `<header>${game!.name}</header><div data-prompt>${hits} aciertos · ${result}</div><button>Volver al mapa</button>`;
      const close = box.querySelector("button")!;
      close.onclick = back;
      close.focus();
    }
    const position = (time: number) =>
      Math.abs(1 - ((time - start) % 1800) / 900);
    function question() {
      cursor = (cursor + 1 + random(2)) % 3;
      let options: string[];
      index = cursor;
      switch (place) {
        case 0:
          prompt.innerHTML = '<div class="precision"><i></i></div>';
          options = ["Frenar"];
          break;
        case 1: {
          const words = [
            ["canción", "estación"],
            ["barrio", "escenario"],
            ["vereda", "moneda"],
            ["esquina", "cabina"],
            ["pista", "artista"],
            ["viaje", "paisaje"],
          ];
          const offset = random(2) * 3;
          prompt.textContent = "Rima con " + words[offset + cursor][0];
          options = words.slice(offset, offset + 3).map((pair) => pair[1]);
          break;
        }
        case 2: {
          const first = 1 + random(10),
            step = 2 + random(6),
            next = first + 3 * step;
          prompt.textContent = [
            first,
            first + step,
            first + 2 * step,
            "?",
          ].join(" · ");
          options = [0, 1, 2].map((i) => String(next + i - cursor));
          break;
        }
        case 3:
          prompt.textContent = "¡Ahora!";
          options = ["A", "B", "C"];
          break;
        case 4:
          options = ["Flauta", "Miñón", "Felipe"];
          prompt.textContent = "Pedido: " + options[cursor];
          break;
        default:
          options = ["Agua", "Pelota", "Manta"];
          prompt.textContent = [
            "Nano tiene sed",
            "Chiqui quiere jugar",
            "Biggie tiene frío",
          ][cursor];
      }
      answers.replaceChildren();
      options.forEach((label, i) => {
        const key = document.createElement("button");
        key.textContent = label;
        if (place === 3 && i === cursor) {
          key.className = "lit";
          key.setAttribute("aria-label", label + " encendido");
        }
        key.onclick = () => {
          const now = performance.now();
          if (finished || !key.isConnected || now < ready) return;
          if (now - start >= 20000) return finish();
          const ok =
            place === 0 ? Math.abs(position(now) - 0.5) <= 0.16 : i === index;
          if (ok) hits++;
          score.textContent = (ok ? "✓ " : "× ") + hits + " / 5";
          score.style.color = ok ? "#7effc0" : "#ff9099";
          ready = now + (ok ? 350 : 650);
          if (place !== 0) question();
        };
        answers.append(key);
      });
      answers.querySelector("button")!.focus({ preventScroll: true });
    }
    function frame() {
      if (finished || !box.isConnected || box.closest("[hidden]")) return;
      const now = performance.now(),
        left = 20000 - (now - start);
      if (left <= 0) return finish();
      const remaining = Math.ceil(left / 1000);
      if (progress.value !== remaining) {
        clock.textContent = remaining + " s";
        progress.value = remaining;
      }
      if (place === 0) {
        const x = position(now);
        if (reduced)
          prompt.textContent =
            Math.abs(x - 0.5) <= 0.16 ? "¡Frená!" : "Esperá…";
        else prompt.querySelector("i")!.style.left = x * 100 + "%";
      }
      requestAnimationFrame(frame);
    }
    question();
    frame();
  };
}
