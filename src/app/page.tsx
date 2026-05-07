export const dynamic = "force-dynamic";

import Link from "next/link";
import { getTranslations } from 'next-intl/server';
import { db } from "@/db";
import { tournaments } from "@/db/schema";
import { desc } from "drizzle-orm";
import { TournamentList } from "@/components/tournament/TournamentList";

export default async function HomePage() {
  const t = await getTranslations('HomePage');
  const allTournaments = await db
    .select()
     .from(tournaments)
     .orderBy(desc(tournaments.createdAt));

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-2xl mx-auto px-4 py-8">
         <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-3xl font-bold text-zinc-100">
               🏓 {t('title')}
             </h1>
             <p className="text-zinc-500 text-sm mt-1">{t('subtitle')}</p>
           </div>
           <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-3 py-1.5 border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-500 rounded-lg transition-colors text-xs"
           >
            {t('adminLink')}
           </Link>
         </div>

         <TournamentList tournaments={allTournaments} />
       </div>
     </div>
   );
}
