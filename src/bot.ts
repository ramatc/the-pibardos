import type { Match } from "./core.ts";

type CpuPlan = {
  frame: number;
  last: string;
  facing?: number;
};

const cpuTiming = [6, 3, 1] as const;

function cpuDistance(m: Match, side: number) {
  return Math.abs(m.p[1 - side].x - m.p[side].x);
}

function cpuKeys(facing: number) {
  const forward = facing === 1 ? "d" : "a";
  return { forward, back: forward === "d" ? "a" : "d" };
}

function cpuThreat(m: Match, side: number) {
  const rival = m.p[1 - side];
  return rival.pose === "active" || rival.pose === "wind";
}

function cpuSpecial(
  m: Match,
  side: number,
  distance: number,
  threat: boolean,
  level: number,
  boost: boolean,
) {
  const kind = m.p[side].kind;
  const { forward, back } = cpuKeys(m.p[side].face);
  if (kind === 0) {
    if (threat && distance < 76) return "e";
    if (distance <= 56) return "se";
    return forward + "e";
  }
  if (kind === 1) {
    if (distance > 124) return "e";
    if (distance < (level === 2 && boost ? 106 : 64)) return "se";
    return forward + "e";
  }
  if (kind === 2) {
    if (distance > 116) return "e";
    if (distance < 62) return forward + "e";
    return "se";
  }
  if (threat && distance < 86) return back;
  if (level === 0 && distance > 112) return forward;
  if (distance > 112) return forward + "e";
  if (distance < 58) return "e";
  return "se";
}

function cpuStrike(
  m: Match,
  side: number,
  distance: number,
  frame: number,
  level: number,
) {
  const { forward, back } = cpuKeys(m.p[side].face);
  const kind = m.p[side].kind;
  if (kind === 0)
    return distance < 62 ? forward + (frame % 3 ? "g" : "h") : forward;
  if (kind === 1)
    return distance < 68 ? (level === 2 ? forward + "g" : back + "f") : back;
  if (kind === 2)
    return distance < 66 ? forward + (frame % 2 ? "f" : "g") : forward;
  return distance < 60
    ? level === 0
      ? forward + "g"
      : frame % 3
        ? back + "f"
        : "h"
    : back;
}

/**
 * Returns current-frame controls for one CPU fighter. The closure keeps only
 * timing information; it never writes to the simulation or inspects inputs
 * that have not reached the match yet.
 */
export function createBot() {
  const plan: CpuPlan = { frame: 0, last: "" };
  return (m: Match, side: number, difficulty: number) => {
    const level = Math.max(0, Math.min(2, Math.trunc(difficulty))) as 0 | 1 | 2;
    const fighter = m.p[side];
    plan.frame++;
    if (
      !fighter ||
      m.champion >= 0 ||
      m.cinema ||
      m.wait ||
      fighter.lock ||
      fighter.action
    ) {
      plan.last = "";
      return "";
    }
    const cadence = cpuTiming[level];
    if (plan.facing !== fighter.face) plan.last = "";
    plan.facing = fighter.face;
    if (plan.frame % cadence) return plan.last.replace(/[^ads]/g, "");
    const { forward, back } = cpuKeys(fighter.face);
    const rival = m.p[1 - side];
    const wave = m.waves[1 - side];
    const distance = cpuDistance(m, side);
    const threat = cpuThreat(m, side);
    const hesitate =
      ((plan.frame / cadence) * 37 + fighter.kind * 17) % 101 <
      [28, 12, 2][level] - (fighter.kind === 3 && level === 0 ? 28 : 0);
    if (hesitate && plan.frame > 6) return (plan.last = "");
    if (
      wave &&
      !fighter.y &&
      Math.abs(wave.x - fighter.x) < 95 &&
      wave.dir * (fighter.x - wave.x) > 0
    )
      return (plan.last = forward + "w");
    if (
      rival.pose === "recover" &&
      distance < (level === 2 ? 68 : 72) &&
      level > 0
    )
      return (plan.last = level === 2 && distance >= 55 ? forward : "g");
    if (fighter.y) return (plan.last = distance < 85 ? forward + "g" : forward);
    if (threat && distance < 80 && fighter.cool)
      return (plan.last = back + (rival.low ? "s" : ""));
    if (distance < 60 && fighter.landed && level > 0) return (plan.last = "g");
    if (distance < 50 && rival.holding && level > 0) return (plan.last = "t");
    if (distance > 100 && fighter.cool)
      return (plan.last =
        forward + (level && plan.frame % 49 === 0 ? "w" : ""));
    if (fighter.power === 100 && distance < 86 && !threat) {
      plan.last = "u";
      return plan.last;
    }
    const quietBar =
      level === 0 && fighter.kind === 1 && plan.frame % 240 < 120;
    if (!fighter.cool && !quietBar) {
      plan.last = cpuSpecial(m, side, distance, threat, level, plan.frame > 1);
      return plan.last;
    }
    plan.last = cpuStrike(m, side, distance, plan.frame, level);
    return plan.last;
  };
}
