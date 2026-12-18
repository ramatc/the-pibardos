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
  if (!audio || muted || audio.state !== "running") return;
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
export function beat(frame: number) {
  if (frame % 10) return;
  const n = (frame / 10) % 16;
  if ([0, 3, 6, 10, 11].includes(n)) sound(160, 36, 0.23, 0.15);
  if (n % 4 === 2) sound(290, 105, 0.1, 0.036, "sawtooth");
  if (n % 2) sound(6700, 2800, 0.034, 0.012, "square");
  if (n % 4 === 0) {
    const root = [110, 130.81, 98, 82.41][n / 4];
    sound(root, root, 0.42, 0.08, "triangle");
    sound(root * 3, root * 3, 0.31, 0.022);
  }
}
