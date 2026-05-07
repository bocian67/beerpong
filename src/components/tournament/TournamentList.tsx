'use client';

import Link from "next/link";
import { useTranslations } from 'next-intl';
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Tournament } from "@/lib/types";

const statusVariant: Record<Tournament["status"], "warning" | "success" | "muted"> = {
  setup: "warning",
  ongoing: "success",
  completed: "muted",
};

const statusLabel: Record<Tournament["status"], string> = {
  setup: "Setup",
  ongoing: "Live",
  completed: "Completed",
};

export function TournamentList({
  tournaments,
  adminBase,
}: {
  tournaments: Tournament[];
  adminBase?: string;
}) {
  const t = useTranslations('TournamentList');
  const base = adminBase ?? "";
  if (tournaments.length === 0) {
    return (
       <div className="text-center py-16">
         <div className="text-6xl mb-4">🏆</div>
         <p className="text-zinc-400 text-lg mb-2">{t('noTournaments')}</p>
         <p className="text-zinc-600 text-sm">Create your first tournament to get started</p>
       </div>
     );
   }

  return (
     <div className="grid gap-3">
       {tournaments.map((tournament) => (
         <Link
          key={tournament.id}
          href={`${base}/tournaments/${tournament.id}/teams`}
          className="block group"
         >
           <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 hover:border-amber-500/50 hover:bg-zinc-800/50 transition-all duration-150">
             <div className="flex items-center justify-between">
               <div>
                 <h3 className="text-zinc-100 font-semibold text-lg group-hover:text-amber-400 transition-colors">
                   {tournament.name}
                 </h3>
                 <p className="text-zinc-500 text-xs mt-0.5">
                   {t('created')} {new Date(tournament.createdAt).toLocaleDateString()}
                 </p>
               </div>
               <div className="flex items-center gap-3">
                 <Badge variant={statusVariant[tournament.status]}>
                   {statusLabel[tournament.status]}
                 </Badge>
                 <svg
                  className="w-4 h-4 text-zinc-600 group-hover:text-amber-400 transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                 >
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                 </svg>
               </div>
             </div>
           </div>
         </Link>
       ))}
     </div>
   );
}
