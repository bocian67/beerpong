import type { Team, Round, Match, Pool } from "@/lib/types";

export type LeaderboardEntry = {
  team: Team;
  totalWins: number;
  totalLosses: number;
  totalCups: number;
  lastRoundNumber: number;  // 0 = never played
  isEliminated: boolean;
  rank: number;
};

export function computeLeaderboard(
  teams: Team[],
  rounds: Round[],
  matches: Match[],
  pools: Pool[]
): LeaderboardEntry[] {
  const poolMap = new Map(pools.map((p) => [p.id, p]));
  const roundMap = new Map(rounds.map((r) => [r.id, r]));

  const entries = teams.map((team): Omit<LeaderboardEntry, "rank"> => {
    const teamMatches = matches.filter(
      (m) => m.team1Id === team.id || m.team2Id === team.id
    );
    const completed = teamMatches.filter((m) => m.status === "completed");

    const totalWins = completed.filter((m) => m.winnerId === team.id).length;
    const totalLosses = completed.filter(
      (m) => m.winnerId !== null && m.winnerId !== team.id
    ).length;
    const totalCups = completed.reduce((sum, m) => {
      if (m.winnerId !== team.id) return sum;
      if (m.team1Id === team.id) return sum + (m.team1Score ?? 0);
      if (m.team2Id === team.id) return sum + (m.team2Score ?? 0);
      return sum;
    }, 0);

    // Find the latest round this team appeared in
    const teamRoundNumbers = teamMatches
      .map((m) => roundMap.get(m.roundId)?.roundNumber ?? 0)
      .filter((n) => n > 0);
    const lastRoundNumber = teamRoundNumbers.length > 0
      ? Math.max(...teamRoundNumbers)
      : 0;

    if (lastRoundNumber === 0) {
      return { team, totalWins, totalLosses, totalCups, lastRoundNumber: 0, isEliminated: false };
    }

    const lastRound = rounds.find((r) => r.roundNumber === lastRoundNumber);
    if (!lastRound) {
      return { team, totalWins, totalLosses, totalCups, lastRoundNumber: 0, isEliminated: false };
    }
    const lastRoundMatches = teamMatches.filter((m) => m.roundId === lastRound.id);

    // Determine if eliminated
    const poolIdsInLastRound = new Set(
      lastRoundMatches.map((m) => m.poolId).filter((id): id is number => id !== null)
    );

    let isEliminated = false;

    if (poolIdsInLastRound.size > 0) {
      // Pool round — check each pool the team is in
      for (const poolId of poolIdsInLastRound) {
        const pool = poolMap.get(poolId);
        if (!pool) continue;

        const poolMatches = matches.filter((m) => m.poolId === poolId);
        const allDone = poolMatches.every((m) => m.status === "completed");
        if (!allDone) break; // pool still running → not eliminated

        // Compute pool standings
        const poolTeamIds = new Set<number>();
        for (const m of poolMatches) {
          if (m.team1Id) poolTeamIds.add(m.team1Id);
          if (m.team2Id) poolTeamIds.add(m.team2Id);
        }
        const standings = [...poolTeamIds]
          .map((id) => {
            const played = poolMatches.filter((m) => m.team1Id === id || m.team2Id === id);
            const wins = played.filter((m) => m.winnerId === id).length;
            const cups = played.reduce((sum, m) => {
              if (m.winnerId !== id) return sum;
              if (m.team1Id === id) return sum + (m.team1Score ?? 0);
              if (m.team2Id === id) return sum + (m.team2Score ?? 0);
              return sum;
            }, 0);
            return { teamId: id, wins, cups };
          })
          .sort((a, b) => b.wins - a.wins || b.cups - a.cups);

        const pos = standings.findIndex((s) => s.teamId === team.id); // 0-indexed
        if (pos >= pool.winnerCount) {
          isEliminated = true;
        }
      }
    } else {
      // Standard round — no wins in their completed last-round matches → eliminated
      const allDone = lastRoundMatches.every((m) => m.status === "completed");
      const hasWon = lastRoundMatches.some((m) => m.winnerId === team.id);
      const hasLoss = lastRoundMatches.some(
        (m) => m.status === "completed" && m.winnerId !== null && m.winnerId !== team.id
      );
      if (allDone && hasLoss && !hasWon) {
        isEliminated = true;
      }
    }

    return { team, totalWins, totalLosses, totalCups, lastRoundNumber, isEliminated };
  });

  // Sort: active players by round desc → wins desc → cups desc
  // Then unplayed teams, then eliminated teams by round desc → wins desc → cups desc
  entries.sort((a, b) => {
    const aPlayed = a.lastRoundNumber > 0;
    const bPlayed = b.lastRoundNumber > 0;

    // Unplayed teams go to the very bottom
    if (aPlayed !== bPlayed) return aPlayed ? -1 : 1;

    // Active before eliminated
    if (a.isEliminated !== b.isEliminated) return a.isEliminated ? 1 : -1;

    // Later round = better placement
    if (a.lastRoundNumber !== b.lastRoundNumber) return b.lastRoundNumber - a.lastRoundNumber;

    // More wins = better
    if (a.totalWins !== b.totalWins) return b.totalWins - a.totalWins;

    // More cups = better tiebreaker
    return b.totalCups - a.totalCups;
  });

  return entries.map((e, i) => ({ ...e, rank: i + 1 }));
}
