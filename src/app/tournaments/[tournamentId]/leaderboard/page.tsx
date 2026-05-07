export const dynamic = "force-dynamic";

import { getTranslations } from 'next-intl/server';
import { db } from "@/db";
import { teams, rounds, matches, pools } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { computeLeaderboard } from "@/lib/leaderboard";
import { cn } from "@/lib/utils";

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ tournamentId: string }>;
}) {
  const t = await getTranslations('LeaderboardPage');
  const { tournamentId } = await params;
  const id = parseInt(tournamentId, 10);

  const [allTeams, allRounds, allMatches, allPools] = await Promise.all([
    db.select().from(teams).where(eq(teams.tournamentId, id)),
    db.select().from(rounds).where(eq(rounds.tournamentId, id)).orderBy(rounds.roundNumber),
    db.select().from(matches).where(eq(matches.tournamentId, id)),
    db.select().from(pools).where(eq(pools.tournamentId, id)),
    ]);

  if (allTeams.length === 0) notFound();

  const leaderboard = computeLeaderboard(allTeams, allRounds, allMatches, allPools);

  const maxRound = allRounds.length > 0 ? allRounds[allRounds.length - 1].roundNumber : 0;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-100">{t('leaderboard')}</h2>
        <p className="text-zinc-500 text-sm mt-1">
           {allTeams.length} team{allTeams.length !== 1 ? "s" : ""}
           {maxRound > 0 && ` · ${maxRound} round${maxRound !== 1 ? "s" : ""} played`}
         </p>
       </div>

       {allRounds.length === 0 ? (
         <div className="text-center py-16 text-zinc-600 border-2 border-dashed border-zinc-800 rounded-xl">
           <p className="text-lg mb-1">{t('noRounds')}</p>
           <p className="text-sm">{t('startRound')}</p>
         </div>
       ) : (
         <div className="rounded-xl border border-zinc-800 overflow-hidden">
           <table className="w-full text-sm">
             <thead>
               <tr className="bg-zinc-900 border-b border-zinc-800">
                 <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-12">{t('rank')}</th>
                 <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">{t('team')}</th>
                 <th className="text-center px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-16">{t('wins')}</th>
                 <th className="text-center px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-16">{t('losses')}</th>
                 <th className="text-center px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-20">{t('cups')}</th>
                 <th className="text-center px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-24 hidden sm:table-cell">{t('lastRound')}</th>
                 <th className="text-center px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-24">{t('status')}</th>
               </tr>
             </thead>
             <tbody>
               {leaderboard.map((entry, idx) => {
                 const eliminated = entry.isEliminated;
                 const neverPlayed = entry.lastRoundNumber === 0;
                 const prevEntry = idx > 0 ? leaderboard[idx - 1] : null;
                 const showDivider =
                   prevEntry &&
                    !prevEntry.isEliminated &&
                   eliminated &&
                   prevEntry.lastRoundNumber > 0;

                 return (
                   <Fragment key={entry.team.id}>
                     {showDivider && (
                       <tr>
                         <td colSpan={7} className="py-0">
                           <div className="border-t border-dashed border-zinc-700" />
                         </td>
                       </tr>
                     )}
                     <tr
                      className={cn(
                         "border-t border-zinc-800/60 transition-colors",
                        eliminated || neverPlayed
                           ? "opacity-40"
                           : "hover:bg-zinc-900/50"
                       )}
                      >
                       <td className="px-4 py-3 tabular-nums">
                         <span className={cn(
                           "text-sm font-bold",
                           !eliminated && !neverPlayed ? "text-zinc-300" : "text-zinc-600"
                         )}>
                           {entry.rank}
                         </span>
                       </td>

                       <td className="px-4 py-3">
                         <span className={cn(
                           "font-semibold",
                          eliminated || neverPlayed ? "text-zinc-500" : "text-zinc-100"
                         )}>
                           {entry.team.name}
                         </span>
                       </td>

                       <td className="px-3 py-3 text-center tabular-nums">
                         <span className={cn(
                           "font-medium",
                           !eliminated && !neverPlayed && entry.totalWins > 0
                             ? "text-green-400"
                             : "text-zinc-600"
                         )}>
                           {entry.totalWins}
                         </span>
                       </td>

                       <td className="px-3 py-3 text-center tabular-nums">
                         <span className={cn(
                          entry.totalLosses > 0 ? "text-red-500/70" : "text-zinc-600"
                         )}>
                           {entry.totalLosses}
                         </span>
                       </td>

                       <td className="px-3 py-3 text-center tabular-nums text-zinc-400">
                         {entry.totalCups > 0 ? entry.totalCups : <span className="text-zinc-700">—</span>}
                       </td>

                       <td className="px-3 py-3 text-center text-zinc-500 hidden sm:table-cell">
                         {entry.lastRoundNumber > 0 ? `Round ${entry.lastRoundNumber}` : <span className="text-zinc-700">—</span>}
                       </td>

                       <td className="px-3 py-3 text-center">
                         {neverPlayed ? (
                           <span className="text-xs text-zinc-600">—</span>
                         ) : eliminated ? (
                           <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-zinc-800 text-zinc-600">
                            {t('out')}
                           </span>
                         ) : (
                           <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-green-900/40 text-green-400 border border-green-800/50">
                            {t('active')}
                           </span>
                         )}
                       </td>
                     </tr>
                   </Fragment>
                 );
               })}
             </tbody>
           </table>
         </div>
       )}
      </div>
    );
}
