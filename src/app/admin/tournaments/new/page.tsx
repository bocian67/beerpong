import { getTranslations } from 'next-intl/server';
import { CreateTournamentForm } from "@/components/tournament/CreateTournamentForm";
import Link from "next/link";

export default async function AdminNewTournamentPage() {
  const t = await getTranslations('CreateTournamentForm');

  return (
    <div className="min-h-screen bg-zinc-950">
       <div className="max-w-md mx-auto px-4 py-8">
         <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-300 text-sm mb-6 transition-colors"
         >
           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
           </svg>
           Back
         </Link>

         <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
           <h1 className="text-2xl font-bold text-zinc-100 mb-6">{t('newTournament')}</h1>
           <CreateTournamentForm />
         </div>
       </div>
     </div>
   );
}
