import type { Match } from "./core.ts";
export function rivalDate(results: number[]) {
  const matches = results.slice(0, 3);
  return matches.reduce((best, score, i) => {
    const other = matches[best];
    if (score < 0 !== other < 0) return score < 0 ? i : best;
    return Math.abs(score) > Math.abs(other) ? i : best;
  }, 0);
}
export function openCareerRound(m: Match, stats: number[]) {
  m.p[0].power = 10 * stats[0];
}
export function applyTraining(m: Match, stats: number[]) {
  const hero = m.p[0];
  if (hero.cool === 120) hero.cool -= 6 * stats[1];
  if (hero.pose === "block" && hero.flash === 12 && m.stop === 2)
    hero.power = Math.min(100, hero.power + 3 * stats[2]);
}
