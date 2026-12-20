import { prefs, panel, nav } from "./club.ts";
export function directions(pad: Gamepad) {
  const threshold = Math.min(
    0.92,
    Math.max(0.08, prefs.deadzone / 100 + (50 - prefs.sensitivity) / 250),
  );
  const [x, y] = pad.axes,
    pressed = (i: number) => pad.buttons[i]?.pressed;
  return [
    pressed(14) || x < -threshold,
    pressed(15) || x > threshold,
    pressed(12) || y < -threshold,
    pressed(13) || y > threshold,
  ];
}
const previousPads = [new Set<number>(), new Set<number>()];
export function readPads() {
  try {
    return Array.from(navigator.getGamepads?.() ?? [])
      .slice(0, 2)
      .map((p) => p ?? undefined);
  } catch {
    return [];
  }
}
export function padEdges(pad: Gamepad | undefined, index: number) {
  const before = previousPads[index],
    now = new Set<number>();
  if (pad) {
    pad.buttons.forEach((button, k) => {
      if (button?.pressed) now.add(k);
    });
    directions(pad).forEach((on, i) => {
      if (on) now.add([14, 15, 12, 13][i]);
    });
  }
  previousPads[index] = now;
  return (key: number) => now.has(key) && !before.has(key);
}
export function panelInput(press: (button: number) => boolean) {
  const fields = Array.from(
    panel.querySelectorAll<HTMLElement>("button,select,input"),
  );
  const focused = document.activeElement;
  const index = fields.findIndex((field) => field === focused);
  const move = Number(press(13)) - Number(press(12)),
    delta = Number(press(15)) - Number(press(14));
  if (move || index < 0) {
    if (!fields.length) {
      if (move) panel.scrollTop += move * 90;
      return;
    }
    if (move || press(0))
      fields[
        index < 0 ? 0 : (index + move + fields.length) % fields.length
      ].focus();
    return;
  }
  const el = fields[index];
  if (el instanceof HTMLSelectElement && (delta || press(0))) {
    el.selectedIndex =
      (el.selectedIndex + (delta || 1) + el.options.length) % el.options.length;
    el.dispatchEvent(new Event("input"));
    el.dispatchEvent(new Event("change"));
  } else if (el instanceof HTMLInputElement && el.type === "range" && delta) {
    el.value = String(Number(el.value) + 5 * delta);
    el.dispatchEvent(new Event("input"));
  } else if (press(0)) el.click();
}
export function cycleMode(mode: number, dir: number) {
  const tabs = nav.querySelectorAll<HTMLButtonElement>("button[data-mode]");
  tabs[(mode + dir + tabs.length) % tabs.length].click();
}
