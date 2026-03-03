export const dynamic = "force-dynamic";

import { db } from "@/db";
import { rounds, matches, teams, pools } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { RoundView } from "@/components/rounds/RoundView";
import { getEligibleTeams } from "@/lib/tournament";
import type { RoundWithMatches, MatchWithTeams } from "@/lib/types";

export default async function RoundPage({
  params,
}: {
  params: Promise<{ tournamentId: string; roundId: string }>;
}) {
  const { tournamentId, roundId } = await params;
  const tId = parseInt(tournamentId, 10);
  const rId = parseInt(roundId, 10);

  const [round] = await db.select().from(rounds).where(eq(rounds.id, rId));
  if (!round || round.tournamentId !== tId) notFound();

  const allTeams = await db
    .select()
    .from(teams)
    .where(eq(teams.tournamentId, tId));

  const teamMap = new Map(allTeams.map((t) => [t.id, t]));

  const roundMatches = await db
    .select()
    .from(matches)
    .where(eq(matches.roundId, rId))
    .orderBy(matches.orderIndex);

  const matchesWithTeams: MatchWithTeams[] = roundMatches.map((m) => ({
    ...m,
    team1: m.team1Id ? (teamMap.get(m.team1Id) ?? null) : null,
    team2: m.team2Id ? (teamMap.get(m.team2Id) ?? null) : null,
    winner: m.winnerId ? (teamMap.get(m.winnerId) ?? null) : null,
  }));

  const roundWithMatches: RoundWithMatches = {
    ...round,
    matches: matchesWithTeams,
  };

  const eligibleTeams = await getEligibleTeams(tId, rId);

  const roundPools = await db.select().from(pools).where(eq(pools.roundId, rId));

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-100">{round.name}</h2>
        <p className="text-zinc-500 text-sm mt-1">
          {roundMatches.length} match{roundMatches.length !== 1 ? "es" : ""}
          {" · "}
          {roundMatches.filter((m) => m.status === "completed").length} completed
        </p>
      </div>
      <RoundView
        round={roundWithMatches}
        tournamentId={tId}
        allTeams={allTeams}
        eligibleTeams={eligibleTeams}
        pools={roundPools}
      />
    </div>
  );
}
