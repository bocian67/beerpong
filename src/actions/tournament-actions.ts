"use server";

import { db } from "@/db";
import { tournaments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";

export async function createTournament(formData: FormData) {
  await requireAdmin();
  const name = formData.get("name") as string;
  if (!name?.trim()) throw new Error("Tournament name is required");

  const [tournament] = await db
    .insert(tournaments)
    .values({ name: name.trim() })
    .returning();

  revalidatePath("/");
  redirect(`/admin/tournaments/${tournament.id}/teams`);
}

export async function updateTournamentStatus(
  tournamentId: number,
  status: "setup" | "ongoing" | "completed"
) {
  await requireAdmin();
  await db
    .update(tournaments)
    .set({ status })
    .where(eq(tournaments.id, tournamentId));

  revalidatePath(`/tournaments/${tournamentId}`);
}

export async function deleteTournament(tournamentId: number) {
  await requireAdmin();
  await db.delete(tournaments).where(eq(tournaments.id, tournamentId));
  revalidatePath("/");
  redirect("/admin");
}
