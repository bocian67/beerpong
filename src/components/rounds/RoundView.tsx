"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { createMatch } from "@/actions/match-actions";
import { autoShuffleRound, deleteRound, createNextRound, createPoolRound } from "@/actions/round-actions";
import { useTranslations } from 'next-intl';
import { DndProvider } from "@/components/dnd/DndProvider";
import { MatchCard } from "./MatchCard";
import { UnassignedPanel } from "./UnassignedPanel";
import { PoolGroup } from "./PoolGroup";
import { Standings } from "./Standings";
import { Button } from "@/components/ui/Button";
import type { MatchWithTeams, RoundWithMatches, Team, Pool, Player } from "@/lib/types";

interface RoundViewProps {
  round: RoundWithMatches;
  tournamentId: number;
  allTeams: Team[];
  eligibleTeams: Team[];
  pools: Pool[];
  playersMap: Map<number, Player[]>;
  isLastRound?: boolean;
  readOnly?: boolean;
}

export function RoundView({
  round,
  tournamentId,
  allTeams,
  eligibleTeams,
  pools,
  playersMap,
  isLastRound = false,
  readOnly = false,
}: RoundViewProps) {
  const t = useTranslations('RoundView');
  const [isPending, startTransition] = useTransition();
  const [showPoolInput, setShowPoolInput] = useState(false);
  const [poolSize, setPoolSize] = useState("4");
  const [winnerCount, setWinnerCount] = useState("1");

  const assignedTeamIds = new Set<number>();
  for (const m of round.matches) {
    if (m.team1Id) assignedTeamIds.add(m.team1Id);
    if (m.team2Id) assignedTeamIds.add(m.team2Id);
  }

  const unassignedTeams = eligibleTeams.filter(
       (t) => !assignedTeamIds.has(t.id)
      );

  const poolMatchMap = new Map<number, MatchWithTeams[]>();
  const standalone: MatchWithTeams[] = [];
  for (const m of round.matches) {
    if (m.poolId != null) {
      poolMatchMap.set(m.poolId, [...(poolMatchMap.get(m.poolId) ?? []), m]);
    } else {
      standalone.push(m);
    }
  }

  const roundTeamIds = new Set<number>();
  for (const m of round.matches) {
    if (m.team1Id) roundTeamIds.add(m.team1Id);
    if (m.team2Id) roundTeamIds.add(m.team2Id);
  }
  const roundTeams = allTeams.filter((t) => roundTeamIds.has(t.id));

  function handleShuffle() {
    startTransition(async () => {
      await autoShuffleRound(round.id, tournamentId);
        });
  }

  function handleAddMatch() {
    startTransition(async () => {
      await createMatch(round.id, tournamentId);
        });
  }

  function handleDeleteRound() {
    startTransition(async () => {
      await deleteRound(round.id, tournamentId);
        });
  }

  function handleNextRound() {
    startTransition(async () => {
      await createNextRound(tournamentId);
        });
  }

  function handleCreatePools() {
    const size = parseInt(poolSize, 10);
    const winners = parseInt(winnerCount, 10);
    if (isNaN(size) || size < 2 || isNaN(winners) || winners < 1) return;
    startTransition(async () => {
      await createPoolRound(round.id, tournamentId, size, winners);
      setShowPoolInput(false);
        });
  }

  const allDone =
    round.matches.length > 0 &&
    round.matches.every((m) => m.status === "completed");

  const sortedStandalone = [...standalone].sort(
       (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      );

  const hasPoolMatches = pools.length > 0;
  const showUnassigned = standalone.length > 0 || unassignedTeams.length > 0 || assignedTeamIds.size > 0;

  return (
     <DndProvider
      tournamentId={tournamentId}
      roundId={round.id}
      matches={round.matches}
      allTeams={allTeams}
     >
       {!readOnly && (
         <div className="flex flex-wrap items-center gap-2 mb-6">
           <Button
            onClick={handleShuffle}
            disabled={isPending}
            variant="primary"
              >
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
               </svg>
               {t('autoShuffle')}
           </Button>
           <Button
            onClick={handleAddMatch}
            disabled={isPending}
            variant="secondary"
              >
               + {t('addMatch')}
           </Button>

           {!showPoolInput ? (
             <Button
              onClick={() => setShowPoolInput(true)}
              disabled={isPending}
              variant="secondary"
                >
                 {t('createPools')}
             </Button>
           ) : (
             <div className="flex items-center gap-2">
               <label className="text-sm text-zinc-400">{t('playerCount')}:</label>
               <input
                type="number"
                min="2"
                max="16"
                value={poolSize}
                onChange={(e) => setPoolSize(e.target.value)}
                className="w-16 px-2 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-center text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
               <label className="text-sm text-zinc-400">{t('winnerCount')}:</label>
               <input
                type="number"
                min="1"
                max="16"
                value={winnerCount}
                onChange={(e) => setWinnerCount(e.target.value)}
                className="w-16 px-2 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-center text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
               <Button
                onClick={handleCreatePools}
                disabled={isPending}
                variant="primary"
                size="sm"
                  >
                   {t('confirm')}
               </Button>
               <Button
                onClick={() => setShowPoolInput(false)}
                disabled={isPending}
                variant="ghost"
                size="sm"
                  >
                   {t('cancel')}
               </Button>
             </div>
           )}

           <div className="flex-1" />
           <Button
            onClick={handleDeleteRound}
            disabled={isPending}
            variant="ghost"
            size="sm"
            className="text-zinc-600 hover:text-red-400"
              >
               {t('deleteRound')}
           </Button>
         </div>
       )}

       {hasPoolMatches && (
         <div className="mb-6">
           {pools.map((pool) => (
             <PoolGroup
              key={pool.id}
              pool={pool}
              matches={poolMatchMap.get(pool.id) ?? []}
              allTeams={allTeams}
              tournamentId={tournamentId}
              roundId={round.id}
              playersMap={playersMap}
              readOnly={readOnly}
                 />
           ))}
         </div>
       )}

       {(!hasPoolMatches || showUnassigned) && (
         <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6">
           {/* Left column: matches + standings */}
           <div className="overflow-y-auto max-h-[calc(100vh-300px)] pr-2">
             {sortedStandalone.length === 0 && !hasPoolMatches ? (
               <div className="text-center py-10 text-zinc-600 border-2 border-dashed border-zinc-800 rounded-xl">
                 <p className="text-lg mb-1">{t('noMatchesYet')}</p>
                 <p className="text-sm">{t('createMatchesDesc')}</p>
               </div>
             ) : (
               <div className="grid gap-3">
                 {sortedStandalone.map((match) => (
                   <MatchCard
                    key={match.id}
                    match={match}
                    tournamentId={tournamentId}
                    roundId={round.id}
                    playersMap={playersMap}
                    readOnly={readOnly}
                       />
                 ))}
               </div>
             )}

             {round.matches.length > 0 && (
               <div className="mt-4 mb-2 bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                 <Standings
                  teams={roundTeams}
                  matches={round.matches}
                  title={hasPoolMatches ? t('overallStandings') : t('standings')}
                 />
               </div>
             )}
           </div>

           {showUnassigned && (
             <div className="lg:sticky lg:top-6 overflow-y-auto max-h-[calc(100vh-300px)]">
               <UnassignedPanel teams={allTeams} alreadyAssigned={assignedTeamIds} />
             </div>
           )}
         </div>
       )}

       {allDone && (
         <div className="mt-6 flex items-center justify-between gap-4 bg-green-950 border border-green-800 rounded-xl px-5 py-4">
           <div>
             <p className="text-green-400 font-semibold">{t('roundComplete')}</p>
             <p className="text-green-600 text-sm mt-0.5">
               {isLastRound ? t('champion') : t('winnersAdvanceCount', { count: round.matches.filter((m) => m.winnerId).length })}
             </p>
           </div>
           {!readOnly && (
            isLastRound ? (
               <Link href={`/tournaments/${tournamentId}/leaderboard`}>
                 <Button>{t('viewLeaderboard')}</Button>
               </Link>
             ) : (
               <Button onClick={handleNextRound} disabled={isPending}>
                 → {t('startNextRound')}
               </Button>
             )
           )}
         </div>
       )}
     </DndProvider>
   );
}
