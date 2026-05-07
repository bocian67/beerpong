export const dynamic = "force-dynamic";

import { getTranslations } from 'next-intl/server';
import { db } from "@/db";
import { teams, players } from "@/db/schema";
import { eq } from "drizzle-orm";
import { TeamManager } from "@/components/teams/TeamManager";
import type { TeamWithPlayers } from "@/lib/types";

export default async function AdminTeamsPage({
  params,
}: {
  params: Promise<{ tournamentId: string }>;
}) {
  const t = await getTranslations('TeamManager');
  const { tournamentId } = await params;
  const id = parseInt(tournamentId, 10);

  const allTeams = await db.select().from(teams).where(eq(teams.tournamentId, id));
  const allPlayers = await db.select().from(players);

  const teamsWithPlayers: TeamWithPlayers[] = allTeams.map((team) => ({
      ...team,
     players: allPlayers.filter((p) => p.teamId === team.id),
        }));

  return (
       <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-zinc-100">{t('teams')}</h2>
          <span className="text-sm text-zinc-500">{teamsWithPlayers.length} teams</span>
        </div>
        <TeamManager teams={teamsWithPlayers} tournamentId={id} />
       </div>
      );
}
