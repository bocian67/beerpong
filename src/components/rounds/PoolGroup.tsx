"use client";

import { useTranslations } from 'next-intl';
import { MatchCard } from "./MatchCard";
import { Standings } from "./Standings";
import type { Pool, MatchWithTeams, Team, Player } from "@/lib/types";

interface PoolGroupProps {
  pool: Pool;
  matches: MatchWithTeams[];
  allTeams: Team[];
  tournamentId: number;
  roundId: number;
  playersMap: Map<number, Player[]>;
  readOnly?: boolean;
}

export function PoolGroup({ pool, matches, allTeams, tournamentId, roundId, playersMap, readOnly = false }: PoolGroupProps) {
  const t = useTranslations('PoolGroup');
  const teamIds = new Set<number>();
  for (const m of matches) {
    if (m.team1Id) teamIds.add(m.team1Id);
    if (m.team2Id) teamIds.add(m.team2Id);
  }
  const poolTeams = allTeams.filter((t) => teamIds.has(t.id));

  const sortedMatches = [...matches].sort(
      (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
       );

  return (
          <div className="mb-6 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              {pool.name}
            </h3>
            <div className="grid grid-cols-[200px_1fr] gap-6 items-start">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 max-h-[400px] overflow-y-auto">
                <Standings teams={poolTeams} matches={matches} title={t('standings')} winnerCount={pool.winnerCount} />
              </div>
              <div className="grid gap-3">
                {sortedMatches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    tournamentId={tournamentId}
                    roundId={roundId}
                    playersMap={playersMap}
                    readOnly={readOnly}
                   />
                ))}
              </div>
            </div>
          </div>
        );
}
