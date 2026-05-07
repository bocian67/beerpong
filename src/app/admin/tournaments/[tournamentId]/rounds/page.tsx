export const dynamic = "force-dynamic";

import { getTranslations } from 'next-intl/server';
import { db } from "@/db";
import { rounds, matches, teams } from "@/db/schema";
import { eq } from "drizzle-orm";
import { RoundList } from "@/components/rounds/RoundList";
import { CreateRoundButton } from "@/components/rounds/CreateRoundButton";
import type { RoundWithMatches, MatchWithTeams } from "@/lib/types";

export default async function AdminRoundsPage({
  params,
}: {
  params: Promise<{ tournamentId: string }>;
}) {
  const t = await getTranslations('RoundList');
  const { tournamentId } = await params;
  const id = parseInt(tournamentId, 10);

  const allRounds = await db
    .select()
     .from(rounds)
     .where(eq(rounds.tournamentId, id))
     .orderBy(rounds.roundNumber);

  const allMatches = await db
    .select()
     .from(matches)
     .where(eq(matches.tournamentId, id));

  const allTeams = await db.select().from(teams).where(eq(teams.tournamentId, id));

  const teamMap = new Map(allTeams.map((t) => [t.id, t]));

  const roundsWithMatches: RoundWithMatches[] = allRounds.map((round) => {
    const roundMatches = allMatches.filter((m) => m.roundId === round.id);
    const matchesWithTeams: MatchWithTeams[] = roundMatches.map((m) => ({
        ...m,
       team1: m.team1Id ? (teamMap.get(m.team1Id) ?? null) : null,
       team2: m.team2Id ? (teamMap.get(m.team2Id) ?? null) : null,
       winner: m.winnerId ? (teamMap.get(m.winnerId) ?? null) : null,
       }));
    return { ...round, matches: matchesWithTeams };
     });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-zinc-100">{t('rounds')}</h2>
        <CreateRoundButton tournamentId={id} />
      </div>
      <RoundList rounds={roundsWithMatches} tournamentId={id} adminBase="/admin" />
      </div>
    );
}
