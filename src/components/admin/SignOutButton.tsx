"use client";

import { signOut } from "next-auth/react";
import { useTranslations } from 'next-intl';

export function SignOutButton() {
  const t = useTranslations('SignOutButton');
  return (
         <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-amber-500/70 hover:text-amber-400 transition-colors"
         >
         {t('signOut')}
         </button>
          );
}
