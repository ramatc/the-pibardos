export const mix = { master: 1, music: 1, effects: 1 };
let inBeat = false;
let audio: AudioContext | undefined;
export let muted = false;
export function unlock() {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended")
      void audio.resume().catch(() => {
        muted = true;
      });
  } catch {
    muted = true;
  }
}
export function toggleAudio() {
  muted = !muted;
  if (!muted) unlock();
}
export function sound(
  from: number,
  to: number,
  length: number,
  volume = 0.06,
  type: OscillatorType = "sine",
) {
  volume *= mix.master * (inBeat ? mix.music : mix.effects);
  if (!volume || !audio || muted || audio.state !== "running") return;
  try {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      now = audio.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(from, now);
    o.frequency.exponentialRampToValueAtTime(to, now + length);
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + length);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(now + length);
  } catch {
    muted = true;
  }
}
const titleBass = [110, 87.31, 130.81, 98];
const titleLead = [
  440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 349.23, 440, 0, 523.25, 0, 440,
  392, 0, 523.25, 659.25, 0, 783.99, 659.25, 0, 523.25, 0, 392, 0, 493.88,
  587.33, 0, 493.88, 392, 329.63,
];
export function titleBeat(frame: number) {
  if (frame % 8 || muted || !audio || document.hidden) return;
  const step = (frame / 8) % 32;
  const bass = titleBass[Math.floor(step / 8)];
  inBeat = true;
  if (step % 4 === 0) sound(155, 38, 0.22, 0.12);
  if (step % 8 === 4) sound(280, 90, 0.12, 0.032, "sawtooth");
  if (step % 2) sound(6100, 3200, 0.035, 0.009, "square");
  if ([0, 3, 4, 6].includes(step % 8))
    sound(bass, bass, 0.28, 0.085, "triangle");
  const lead = titleLead[step];
  if (lead) {
    sound(lead, lead, 0.22, 0.038, "triangle");
    sound(lead * 2, lead * 2, 0.12, 0.009, "square");
  }
  inBeat = false;
}
const tracks = [
  [110, 130.81, 98, 82.41],
  [130.81, 164.81, 110, 98],
  [73.42, 73.42, 87.31, 82.41],
  [82.41, 98, 123.47, 77.78],
  [98, 146.83, 110, 130.81],
];
export function beat(frame: number, venue: number) {
  if (!tracks[venue]) venue = 0;
  const interval = [10, 8, 12, 7, 11][venue];
  if (frame % interval) return;
  inBeat = true;
  const n = (frame / interval) % 16;
  const root = tracks[venue][Math.floor(n / 4)];
  const melody = [
    [0],
    [2, 0, 3, 4],
    [1, 0, 0, 1.5],
    [4, 3, 0, 6],
    [0, 3, 4, 0],
  ][venue];
  const note = root * melody[n % melody.length];
  if (note)
    sound(
      note,
      venue === 2 ? note / 2 : note,
      venue === 4 ? 0.25 : 0.09,
      0.025,
      venue === 3 ? "square" : "triangle",
    );
  if ([0, 3, 6, 10, 11].includes(n)) sound(160, 36, 0.23, 0.15);
  if (n % 4 === 2) sound(290, 105, 0.1, 0.036, "sawtooth");
  if (n % 2) sound(6700, 2800, 0.034, 0.012, "square");
  if (n % 4 === 0) {
    sound(root, root, 0.42, 0.08, "triangle");
    sound(root * 3, root * 3, 0.31, 0.022);
  }
  inBeat = false;
}
