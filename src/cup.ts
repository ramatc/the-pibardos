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

export function trackCupMatch(match: Match, venue: number) {
  match.cupTelemetry = { venue, rounds: [], ultimate: [0, 0] };
}

export function cupGameReport(match: Match, time: number) {
  if (match.champion !== 0 && match.champion !== 1) return null;
  return {
    pair: match.p.map((fighter) => fighter.kind),
    winner: match.champion,
    score: [...match.wins],
    combo: match.stats.map(({ best }) => best),
    rounds: match.cupTelemetry?.rounds.slice() ?? [],
    ultimate: match.cupTelemetry?.ultimate.slice() ?? [0, 0],
    time,
  };
}

type CupReportGame = NonNullable<ReturnType<typeof cupGameReport>>;
type CupRivalry = {
  pair: number[];
  games: number;
  wins: number[];
  combo: number[];
  ko: number[];
  perfect: number[];
  latest: CupReportGame;
};

function cupLeaders(values: number[]) {
  const value = Math.max(0, ...values);
  return value > 0
    ? { ids: values.flatMap((count, id) => (count === value ? [id] : [])), value }
    : null;
}

export function summarizeCupSession(games: CupReportGame[], mcVenue = -1) {
  const scores = Array.from({ length: 4 }, () => ({
    usage: 0, streak: 0, longest: 0, comeback: 0, ultimate: 0,
    combo: 0, ko: 0, losses: 0, mc: 0,
  }));
  const venues: number[] = [];
  const pairs = new Map<string, CupRivalry>();
  for (const game of games) {
    const pair = game.pair.slice().sort((a, b) => a - b);
    const key = pair.join("-");
    const rivalry = pairs.get(key) ?? {
      pair, games: 0, wins: [0, 0], combo: [0, 0], ko: [0, 0],
      perfect: [0, 0], latest: game,
    };
    pairs.set(key, rivalry);
    rivalry.games++;
    rivalry.latest = game;
    const winner = game.pair[game.winner];
    rivalry.wins[pair.indexOf(winner)]++;
    game.pair.forEach((id, side) => {
      const row = scores[id];
      const slot = pair.indexOf(id);
      row.usage++;
      row.streak = id === winner ? row.streak + 1 : 0;
      row.longest = Math.max(row.longest, row.streak);
      if (id !== winner) row.losses++;
      row.ultimate = Math.max(row.ultimate, game.ultimate[side]);
      row.combo = Math.max(row.combo, game.combo[side]);
      rivalry.combo[slot] = Math.max(rivalry.combo[slot], game.combo[side]);
    });
    let deficit = 0;
    for (const round of game.rounds) {
      venues[round.venue] = (venues[round.venue] ?? 0) + 1;
      if (round.winner < 0) continue;
      const id = game.pair[round.winner];
      const slot = pair.indexOf(id);
      if (round.ko) {
        rivalry.ko[slot]++;
        scores[id].ko++;
      }
      if (round.perfect) rivalry.perfect[slot]++;
      if (round.venue === mcVenue) scores[id].mc++;
      deficit += round.winner === game.winner ? -1 : 1;
      scores[winner].comeback = Math.max(scores[winner].comeback, deficit);
    }
  }
  const leaders = (key: keyof (typeof scores)[number]) =>
    cupLeaders(scores.map((s) => s[key]));
  return {
    usage: leaders("usage"),
    venue: cupLeaders(Array.from(venues, (count) => count ?? 0)),
    streak: leaders("longest"),
    comeback: leaders("comeback"),
    ultimate: leaders("ultimate"),
    combo: leaders("combo"),
    ko: leaders("ko"),
    losses: leaders("losses"),
    mc: leaders("mc"),
    rivalries: Array.from(pairs.values()),
    recent: games.slice(-5).reverse(),
  };
}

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

export function createCup(
  bronze: boolean,
  league = false,
  order = [0, 1, 2, 3],
  bestOf: 3 | 5 = 3,
) {
  const lineup = league ? [0, 1, 2, 3] : [...order];
  if (lineup.slice().sort().join(",") !== "0,1,2,3")
    throw new Error("Invalid cup draw");
  let cupNext: number[] | null = lineup.slice(0, 2);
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
      else cupNext = lineup.slice(2);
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
    bestOf,
    get preview() {
      if (!cupNext) return null;
      const n = cupGames.length;
      if (league) {
        const table = standings();
        return {
          bestOf,
          title: "FECHA " + (Math.floor(n / 2) + 1) + " / 3",
          stakes: "TODOS CONTRA TODOS",
          progress: "PELEA " + (n + 1) + " / 6",
          badges: cupNext.map(
            (id) =>
              table.findIndex((row) => row.id === id) +
              1 +
              "° · " +
              cupStats[id].wins +
              " G",
          ),
        };
      }
      const third = bronze && n === 2;
      return {
        bestOf,
        progress: "PELEA " + (n + 1) + " / " + (bronze ? 4 : 3),
        title:
          n < 2 ? "SEMIFINAL " + (n + 1) : third ? "TERCER PUESTO" : "FINAL",
        stakes:
          n < 2
            ? "POR UN LUGAR EN LA FINAL"
            : third
              ? "EN JUEGO · MEDALLA DE BRONCE"
              : "EN JUEGO · MEDALLA DE ORO",
        badges: cupNext.map((id, i) => {
          if (n < 2) return "J" + (i + 1);
          const semi = cupGames[i],
            side = semi.pair.indexOf(id);
          return "SF " + semi.score[side] + "–" + semi.score[1 - side];
        }),
      };
    },
    get draw() {
      return [...lineup];
    },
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
