import type { Match } from "./core.ts";

type CpuPlan = {
  frame: number;
  last: string;
};

const cpuTiming = [6, 3, 1] as const;

function cpuDistance(m: Match, side: number) {
  return Math.abs(m.p[1 - side].x - m.p[side].x);
}

function cpuKeys(side: number) {
  const forward = side === 0 ? "d" : "a";
  return { forward, back: forward === "d" ? "a" : "d" };
}

function cpuThreat(m: Match, side: number) {
  const rival = m.p[1 - side];
  return rival.pose === "active" || rival.pose === "wind";
}

function cpuSpecial(m: Match, side: number, distance: number, threat: boolean) {
  const kind = m.p[side].kind;
  const { forward, back } = cpuKeys(side);
  if (kind === 0) {
    if (threat && distance < 76) return "e";
    if (distance <= 56) return "se";
    return forward + "e";
  }
  if (kind === 1) {
    if (distance > 124) return "e";
    if (distance < 64) return "se";
    return forward + "e";
  }
  if (kind === 2) {
    if (distance > 116) return "e";
    if (distance < 62) return forward + "e";
    return "se";
  }
  if (threat && distance < 86) return back;
  if (distance > 112) return forward + "e";
  if (distance < 58) return "e";
  return "se";
}

function cpuStrike(m: Match, side: number, distance: number, frame: number) {
  const { forward, back } = cpuKeys(side);
  const kind = m.p[side].kind;
  if (kind === 0)
    return distance < 62 ? forward + (frame % 3 ? "g" : "h") : forward;
  if (kind === 1) return distance < 68 ? back + "f" : back;
  if (kind === 2)
    return distance < 66 ? forward + (frame % 2 ? "f" : "g") : forward;
  return distance < 60 ? (frame % 3 ? back + "f" : "h") : back;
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
    if (plan.frame % cpuTiming[level]) return "";
    const distance = cpuDistance(m, side);
    const threat = cpuThreat(m, side);
    if (fighter.power === 100 && distance < 86 && !threat) {
      plan.last = "u";
      return plan.last;
    }
    if (!fighter.cool) {
      plan.last = cpuSpecial(m, side, distance, threat);
      return plan.last;
    }
    plan.last = cpuStrike(m, side, distance, plan.frame);
    return plan.last;
  };
}
