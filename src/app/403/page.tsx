import Link from "next/link";
import { getTranslations } from 'next-intl/server';

export default async function ForbiddenPage() {
  const t = await getTranslations('ForbiddenPage');

  return (
     <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
       <div className="text-center">
         <p className="text-5xl font-bold text-zinc-700 mb-4">403</p>
         <h1 className="text-xl font-semibold text-zinc-300 mb-2">{t('accessDenied')}</h1>
         <p className="text-zinc-500 text-sm mb-6">
           {t('adminRoleRequired')}
         </p>
         <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors text-sm"
         >
          ← {t('backToPublic')}
         </Link>
       </div>
     </div>
   );
}
