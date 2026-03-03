"use server";

import { db } from "@/db";
import { matches } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function createMatch(roundId: number, tournamentId: number) {
  // Get current max orderIndex for this round
  const existing = await db
    .select()
    .from(matches)
    .where(eq(matches.roundId, roundId));

  const maxOrder = existing.reduce(
    (max, m) => Math.max(max, m.orderIndex ?? -1),
    -1
  );

  const [match] = await db
    .insert(matches)
    .values({
      tournamentId,
      roundId,
      orderIndex: maxOrder + 1,
    })
    .returning();

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
  return match;
}

export async function deleteMatch(matchId: number, tournamentId: number, roundId: number) {
  await db.delete(matches).where(eq(matches.id, matchId));
  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function assignTeam(
  matchId: number,
  slot: 1 | 2,
  teamId: number,
  tournamentId: number,
  roundId: number
) {
  const update = slot === 1 ? { team1Id: teamId } : { team2Id: teamId };
  await db.update(matches).set(update).where(eq(matches.id, matchId));
  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function removeTeamFromSlot(
  matchId: number,
  slot: 1 | 2,
  tournamentId: number,
  roundId: number
) {
  const update = slot === 1 ? { team1Id: null } : { team2Id: null };
  await db.update(matches).set(update).where(eq(matches.id, matchId));
  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function swapTeams(
  sourceMatchId: number,
  sourceSlot: 1 | 2,
  targetMatchId: number,
  targetSlot: 1 | 2,
  sourceTeamId: number,
  targetTeamId: number | null,
  tournamentId: number,
  roundId: number
) {
  // Remove source team from source slot
  const sourceUpdate = sourceSlot === 1 ? { team1Id: targetTeamId } : { team2Id: targetTeamId };
  await db.update(matches).set(sourceUpdate).where(eq(matches.id, sourceMatchId));

  // Assign source team to target slot
  const targetUpdate = targetSlot === 1 ? { team1Id: sourceTeamId } : { team2Id: sourceTeamId };
  await db.update(matches).set(targetUpdate).where(eq(matches.id, targetMatchId));

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function submitScore(
  matchId: number,
  team1Score: number,
  team2Score: number,
  tournamentId: number,
  roundId: number
) {
  const [match] = await db.select().from(matches).where(eq(matches.id, matchId));
  if (!match) throw new Error("Match not found");

  let winnerId: number | null = null;
  if (team1Score > team2Score && match.team1Id) {
    winnerId = match.team1Id;
  } else if (team2Score > team1Score && match.team2Id) {
    winnerId = match.team2Id;
  }
  // Tie: no winner assigned

  await db
    .update(matches)
    .set({
      team1Score,
      team2Score,
      winnerId,
      status: "completed",
    })
    .where(eq(matches.id, matchId));

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}

export async function resetMatch(matchId: number, tournamentId: number, roundId: number) {
  await db
    .update(matches)
    .set({
      team1Score: null,
      team2Score: null,
      winnerId: null,
      status: "pending",
    })
    .where(eq(matches.id, matchId));

  revalidatePath(`/tournaments/${tournamentId}/rounds/${roundId}`);
}
