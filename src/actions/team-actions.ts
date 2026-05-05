"use server";

import { db } from "@/db";
import { teams, players } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";

export async function createTeam(tournamentId: number, name: string) {
  await requireAdmin();
  if (!name?.trim()) throw new Error("Team name is required");

  const [team] = await db
    .insert(teams)
    .values({ tournamentId, name: name.trim() })
    .returning();

  revalidatePath(`/tournaments/${tournamentId}/teams`);
  revalidatePath(`/admin/tournaments/${tournamentId}/teams`);
  return team;
}

export async function deleteTeam(teamId: number, tournamentId: number) {
  await requireAdmin();
  await db.delete(teams).where(eq(teams.id, teamId));
  revalidatePath(`/tournaments/${tournamentId}/teams`);
  revalidatePath(`/admin/tournaments/${tournamentId}/teams`);
}

export async function addPlayer(teamId: number, tournamentId: number, name: string) {
  await requireAdmin();
  if (!name?.trim()) throw new Error("Player name is required");

  const [player] = await db
    .insert(players)
    .values({ teamId, name: name.trim() })
    .returning();

  revalidatePath(`/tournaments/${tournamentId}/teams`);
  revalidatePath(`/admin/tournaments/${tournamentId}/teams`);
  return player;
}

export async function removePlayer(playerId: number, tournamentId: number) {
  await requireAdmin();
  await db.delete(players).where(eq(players.id, playerId));
  revalidatePath(`/tournaments/${tournamentId}/teams`);
  revalidatePath(`/admin/tournaments/${tournamentId}/teams`);
}
