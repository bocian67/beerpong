import { db } from "@/db";
import { teams, matches, rounds, pools } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import type { Team, MatchWithTeams } from "@/lib/types";
import { shuffleArray } from "./utils";
import { computeStandings } from "./standings";

/**
   * Get eligible teams for a given round.
   * - Round 1: all teams in the tournament (or winners if matches completed)
   * - Round N (pool): top winnerCount teams from each pool's standings
   * - Round N (standard): winners directly from previous round's completed matches
   */
export async function getEligibleTeams(
  tournamentId: number,
  roundId: number
): Promise<Team[]> {
  const [currentRound] = await db
       .select()
       .from(rounds)
       .where(eq(rounds.id, roundId));

  if (!currentRound) throw new Error("Round not found");

  if (currentRound.roundNumber === 1) {
    const allMatches = await db
        .select()
         .from(matches)
         .where(eq(matches.roundId, currentRound.id));
    const winnerIds = allMatches
        .map((m) => m.winnerId)
        .filter((id): id is number => id !== null);
    if (winnerIds.length > 0) {
      const allTeams = await db
          .select()
           .from(teams)
           .where(eq(teams.tournamentId, tournamentId));
      const teamMap = new Map(allTeams.map((t) => [t.id, t]));
      return winnerIds
          .map((id) => teamMap.get(id))
          .filter((t): t is Team => t !== undefined);
        }
    return db.select().from(teams).where(eq(teams.tournamentId, tournamentId));
   }

  const [previousRound] = await db
       .select()
       .from(rounds)
       .where(
      and(
        eq(rounds.tournamentId, tournamentId),
        eq(rounds.roundNumber, currentRound.roundNumber - 1)
           )
         );

  if (!previousRound) {
    return db.select().from(teams).where(eq(teams.tournamentId, tournamentId));
   }

  const prevMatches = await db
       .select()
       .from(matches)
       .where(eq(matches.roundId, previousRound.id));

  const prevPools = await db
       .select()
       .from(pools)
       .where(eq(pools.roundId, previousRound.id));

  if (prevPools.length > 0) {
     // Pool round: advance top N from each pool's standings
    const allTeams = await db
        .select()
         .from(teams)
         .where(eq(teams.tournamentId, tournamentId));
    const teamMap = new Map(allTeams.map((t) => [t.id, t]));
    const eligible: Team[] = [];

    for (const pool of prevPools) {
      const poolMatches = prevMatches.filter((m) => m.poolId === pool.id);

      const poolTeamIds = new Set<number>();
      for (const m of poolMatches) {
        if (m.team1Id) poolTeamIds.add(m.team1Id);
        if (m.team2Id) poolTeamIds.add(m.team2Id);
         }
      const poolTeams = [...poolTeamIds]
             .map((id) => teamMap.get(id))
             .filter((t): t is Team => t !== undefined);

      const poolMatchesWithTeams: MatchWithTeams[] = poolMatches.map((m) => ({
           ...m,
          team1: m.team1Id ? (teamMap.get(m.team1Id) ?? null) : null,
          team2: m.team2Id ? (teamMap.get(m.team2Id) ?? null) : null,
          winner: m.winnerId ? (teamMap.get(m.winnerId) ?? null) : null,
         }));

      const standings = computeStandings(poolTeams, poolMatchesWithTeams);
      const advanceCount = Math.min(pool.winnerCount, standings.length);
      for (let i = 0; i < advanceCount; i++) {
        eligible.push(standings[i].team);
         }
        }

    return eligible;
   }

     // Standard round: collect winners directly from match rows
  const winnerIds = prevMatches
        .map((m) => m.winnerId)
         .filter((id): id is number => id !== null);

  if (winnerIds.length === 0) return [];

  const allTeams = await db
       .select()
       .from(teams)
       .where(eq(teams.tournamentId, tournamentId));
  const teamMap = new Map(allTeams.map((t) => [t.id, t]));

  return winnerIds
        .map((id) => teamMap.get(id))
         .filter((t): t is Team => t !== undefined);
}

export function pairTeams(eligibleTeams: Team[]): {
  pairs: [Team, Team][];
  leftover: Team | null;
} {
  const shuffled = shuffleArray(eligibleTeams);
  const pairs: [Team, Team][] = [];

  for (let i = 0; i + 1 < shuffled.length; i += 2) {
    pairs.push([shuffled[i], shuffled[i + 1]]);
   }

  const leftover = shuffled.length % 2 === 1 ? shuffled[shuffled.length - 1] : null;

  return { pairs, leftover };
}
