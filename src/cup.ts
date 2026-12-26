import type { Match } from "./core.ts";

type CupStat = {
  wins: number;
  damage: number;
  best: number;
  specials: number;
};

type CupGame = {
  pair: number[];
  winner: number;
  score: number[];
};

function cupSamePair(actual: number[], expected: number[]) {
  return (
    actual.length === expected.length &&
    actual.every((id, index) => id === expected[index])
  );
}

export const leagueFixtures = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
];

export function createCup(bronze: boolean, league = false) {
  let cupNext: number[] | null = [0, 1];
  let cupRound = 0;
  const cupWinners: number[] = [];
  const cupLosers: number[] = [];
  const cupGames: CupGame[] = [];
  const cupPodium: number[] = [];
  const margins = [0, 0, 0, 0];
  function standings() {
    return cupStats
      .map((s, id) => ({ id, wins: s.wins, margin: margins[id] }))
      .sort((a, b) => b.wins - a.wins || b.margin - a.margin || a.id - b.id);
  }
  const cupStats: CupStat[] = [0, 1, 2, 3].map(() => ({
    wins: 0,
    damage: 0,
    best: 0,
    specials: 0,
  }));

  function cupRecord(match: Match) {
    if (!cupNext) throw new Error("Tournament is complete");
    if (match.champion !== 0 && match.champion !== 1)
      throw new Error("Match must be finished");
    const cupPair = match.p.map((fighter) => fighter.kind);
    if (!cupSamePair(cupPair, cupNext))
      throw new Error("Match is not the current pair");

    const cupWinner = cupPair[match.champion];
    const cupLoser = cupPair[1 - match.champion];
    cupGames.push({
      pair: [...cupPair],
      winner: cupWinner,
      score: [...match.wins],
    });
    cupPair.forEach((id, index) => {
      const result = match.stats[index];
      const stats = cupStats[id];
      stats.damage += result.damage;
      stats.best = Math.max(stats.best, result.best);
      stats.specials += result.specials;
    });
    cupStats[cupWinner].wins++;

    if (league) {
      const margin = match.wins[0] - match.wins[1];
      margins[cupPair[0]] += margin;
      margins[cupPair[1]] -= margin;
      cupNext = leagueFixtures[cupGames.length] ?? null;
      if (!cupNext)
        cupPodium.push(
          ...standings()
            .slice(0, 3)
            .map((row) => row.id),
        );
      return;
    }

    if (cupRound < 2) {
      cupWinners[cupRound] = cupWinner;
      cupLosers[cupRound] = cupLoser;
      cupRound++;
      if (cupRound === 2) cupNext = bronze ? [...cupLosers] : [...cupWinners];
      else cupNext = [2, 3];
      return;
    }

    if (bronze && cupRound === 2) {
      cupRound++;
      cupNext = [...cupWinners];
      return;
    }

    cupPodium.push(cupWinner, cupLoser);
    if (bronze) cupPodium.push(cupGames[2].winner);
    cupNext = null;
  }

  return {
    league,
    get standings() {
      return standings();
    },
    get next() {
      return cupNext && [...cupNext];
    },
    games: cupGames,
    podium: cupPodium,
    stats: cupStats,
    record: cupRecord,
  };
}
