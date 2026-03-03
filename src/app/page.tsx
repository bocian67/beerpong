export const dynamic = "force-dynamic";

import Link from "next/link";
import { db } from "@/db";
import { tournaments } from "@/db/schema";
import { desc } from "drizzle-orm";
import { TournamentList } from "@/components/tournament/TournamentList";

export default async function HomePage() {
  const allTournaments = await db
    .select()
    .from(tournaments)
    .orderBy(desc(tournaments.createdAt));

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-zinc-100">
              🏓 Beerpong
            </h1>
            <p className="text-zinc-500 text-sm mt-1">Tournament Manager</p>
          </div>
          <Link
            href="/tournaments/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-zinc-950 font-semibold rounded-lg hover:bg-amber-400 transition-colors text-sm"
          >
            + New Tournament
          </Link>
        </div>

        <TournamentList tournaments={allTournaments} />
      </div>
    </div>
  );
}
