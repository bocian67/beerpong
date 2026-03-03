"use server";

import { db } from "@/db";
import { rounds, matches, pools } from "@/db/schema";
import { eq, and, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEligibleTeams, pairTeams } from "@/lib/tournament";

export async function createRound(tournamentId: number) {
  // Get the current max round number for this tournament
  const [result] = await db
    .select({ maxRound: max(rounds.roundNumber) })
    .from(rounds)
    .where(eq(rounds.tournamentId, tournamentId));

  const nextRoundNumber = (result?.maxRound ?? 0) + 1;
  const name = `Round ${nextRoundNumber}`;

  const [round] = await db
    .insert(rounds)
    .values({ tournamentId, roundNumber: nextRoundNumber, name })
    .returning();

  revalidatePath(`/tournaments/${tournamentId}/rounds`);
  redirect(`/tournaments/${tournamentId}/rounds/${round.id}`);
}

export async function deleteRound(roundId: number, tournamentId: number) {
  await db.delete(rounds).where(eq(rounds.id, roundId));
  revalidatePath(`/tournaments/${tournamentId}/rounds`);
  redirect(`/tournaments/${tournamentId}/rounds`);
}

export async function createNextRound(tournamentId: number) {
  // Create the new round
  const [result] = await db
    .select({ maxRound: max(rounds.roundNumber) })
    .from(rounds)
    .where(eq(rounds.tournamentId, tournamentId));

  const nextRoundNumber = (result?.maxRound ?? 0) + 1;

  const [round] = await db
    .insert(rounds)
    .values({ tournamentId, roundNumber: nextRoundNumber, name: `Round ${nextRoundNumber}` })
    .returning();

  // Auto-shuffle with eligible teams (winners from previous round)
  const eligibleTeams = await getEligibleTeams(tournamentId, round.id);
  const { pairs } = pairTeams(eligibleTeams);

  let orderIndex = 0;
  for (const [team1, team2] of pairs) {
    await db.insert(matches).values({
      tournamentId,
      roundId: round.id,
      team1Id: team1.id,
      team2Id: team2.id,
      orderIndex: orderIndex++,
    });
  }

  revalidatePath(`/tournaments/${tournamentId}/rounds`);
  redirect(`/tournaments/${tournamentId}/rounds/${round.id}`);
}

export async function createPoolRound(
  roundId: number,
  tournamentId: number,
  poolSize: number,
  winnerCount: number
) {
  // Delete pending (non-completed) matches for this round
  await db
    .delete(matches)
    .where(and(eq(matches.roundId, roundId), eq(matches.status, "pending")));

  // Also delete existing pools for this round (cascades to any remaining matches)
  await db.delete(pools).where(eq(pools.roundId, roundId));

  const eligibleTeams = await getEligibleTeams(tournamentId, roundId);
  const shuffled = [...eligibleTeams].sort(() => Math.random() - 0.5);

  // Chunk into groups of poolSize
  const groups: (typeof shuffled)[] = [];
  for (let i = 0; i < shuffled.length; i += poolSize) {
    groups.push(shuffled.slice(i, i + poolSize));
  }

  let orderIndex = 0;
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const poolName = `Pool ${String.fromCharCode(65 + i)}`;

    const [pool] = await db
      .insert(pools)
      .values({ roundId, tournamentId, name: poolName, winnerCount })
      .returning();

    // All vs all within the pool
    for (let a = 0; a < group.length; a++) {
      for (let b = a + 1; b < group.length; b++) {
        await db.insert(matches).values({
          tournamentId,
          roundId,
          team1Id: group[a].id,
          team2Id: group[b].id,
          poolId: pool.id,
          orderIndex: orderIndex++,
        });
      }
    }
  }

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function autoShuffleRound(roundId: number, tournamentId: number) {
  // Clear existing non-completed matches for this round first
  await db
    .delete(matches)
    .where(and(eq(matches.roundId, roundId), eq(matches.status, "pending")));

  const eligibleTeams = await getEligibleTeams(tournamentId, roundId);
  const { pairs, leftover } = pairTeams(eligibleTeams);

  // Insert match pairs
  let orderIndex = 0;
  for (const [team1, team2] of pairs) {
    await db.insert(matches).values({
      tournamentId,
      roundId,
      team1Id: team1.id,
      team2Id: team2.id,
      orderIndex: orderIndex++,
    });
  }

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
  return { leftover };
}
