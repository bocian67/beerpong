"use client";

import { useTransition } from "react";
import { useTranslations } from 'next-intl';
import { createRound } from "@/actions/round-actions";
import { Button } from "@/components/ui/Button";

export function CreateRoundButton({ tournamentId }: { tournamentId: number }) {
  const t = useTranslations('CreateRoundButton');
  const [isPending, startTransition] = useTransition();

  function handleCreate() {
    startTransition(async () => {
      await createRound(tournamentId);
         });
          }

  return (
     <Button onClick={handleCreate} disabled={isPending}>
       {isPending ? t('creating') : t('newRound')}
      </Button>
         );
}
