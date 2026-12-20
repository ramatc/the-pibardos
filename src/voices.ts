import { mix, muted } from "./audio.ts";
import { prefs } from "./club.ts";
import { crew } from "./roster.ts";
import { specials, type Match } from "./core.ts";

type Take = { src: string; text: string; opponent?: string };
const voicePriority = {
  light: 1,
  heavy: 2,
  block: 3,
  hurt: 3,
  taunt: 4,
  special: 5,
  ultimate: 6,
  entry: 3,
  dialogue: 4,
  career: 4,
  loss: 7,
  win: 8,
  roundOne: 5,
  fight: 6,
  ko: 7,
  rematch: 5,
  champion: 9,
};
type Cue = keyof typeof voicePriority;

function createVoices() {
  const bank: Record<string, Partial<Record<Cue, Take[]>>> = JSON.parse(
    document.querySelector("#voiceBank")!.textContent!,
  );
  const available = Object.values(bank).some((lines) =>
    Object.values(lines).some((takes) => takes.some((t) => t.src)),
  );
  const caption = document.querySelector<HTMLElement>("#voiceCaption")!;
  const names = crew.map((p) => p.name.toLowerCase());
  const last = new Map<string, Take>(),
    readyAt = new Map<string, number>();
  let audio: HTMLAudioElement | undefined,
    priority = 0,
    timer = 0;
  function stop() {
    window.clearTimeout(timer);
    audio?.pause();
    audio = undefined;
    priority = 0;
    caption.hidden = true;
    caption.textContent = "";
  }
  function play(id: number, cue: Cue, rival?: number) {
    const speaker = names[id] ?? "announcer";
    const takes = bank[speaker]?.[cue];
    if (!takes?.length || document.hidden || priority >= voicePriority[cue])
      return;
    const key = speaker + ":" + cue,
      now = performance.now();
    if (now < (readyAt.get(key) ?? 0)) return;
    const exact =
      rival === undefined
        ? []
        : takes.filter((t) => t.opponent === names[rival]);
    const choices = exact.length ? exact : takes.filter((t) => !t.opponent);
    if (!choices.length) return;
    const pool =
      choices.length > 1 ? choices.filter((t) => t !== last.get(key)) : choices;
    const take = pool[Math.floor(Math.random() * pool.length)];
    const volume = (mix.master * prefs.voices) / 100;
    if ((!take.src || muted || !volume) && !prefs.subtitles) return;
    stop();
    last.set(key, take);
    readyAt.set(
      key,
      now +
        (cue === "taunt"
          ? 3000
          : cue === "light" || cue === "hurt"
            ? 1250
            : 650),
    );
    priority = voicePriority[cue];
    if (prefs.subtitles) {
      caption.textContent = (crew[id]?.name ?? "RELATOR") + " · " + take.text;
      caption.hidden = false;
    }
    const fallback = () => {
      audio = undefined;
      window.clearTimeout(timer);
      timer = window.setTimeout(
        stop,
        Math.min(3500, 900 + take.text.length * 45),
      );
    };
    if (!take.src || muted || !volume) {
      fallback();
      return;
    }
    try {
      const clip = new Audio(take.src);
      audio = clip;
      clip.volume = volume;
      clip.onended = () => {
        if (audio === clip) stop();
      };
      const failed = () => {
        if (audio === clip) {
          clip.pause();
          fallback();
        }
      };
      clip.onerror = failed;
      timer = window.setTimeout(stop, 6500);
      void clip.play().catch(failed);
    } catch {
      fallback();
    }
  }
  function combat(m: Match, before: number[], previous: (string | null)[]) {
    m.p.forEach((p, i) => {
      const rival = m.p[1 - i].kind;
      if (p.hp < before[i]) play(p.kind, "hurt", rival);
      else if (p.pose === "block" && p.flash === 12)
        play(p.kind, "block", rival);
      else if (p.pose === "wind" && p.action && p.action !== previous[i]) {
        const action = p.action;
        play(
          p.kind,
          action === "u"
            ? "ultimate"
            : action in specials
              ? "special"
              : action === "h" || action === "t"
                ? "heavy"
                : "light",
          rival,
        );
      }
    });
  }
  return {
    available,
    hasCaptions: Object.values(bank).some((lines) =>
      Object.values(lines).some((takes) => takes.length > 0),
    ),
    play,
    stop,
    combat,
    announce: (cue: Cue) => play(-1, cue),
  };
}
export const voiceChannel = createVoices();
