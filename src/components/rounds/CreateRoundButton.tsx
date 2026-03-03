"use client";

import { useTransition } from "react";
import { createRound } from "@/actions/round-actions";
import { Button } from "@/components/ui/Button";

export function CreateRoundButton({ tournamentId }: { tournamentId: number }) {
  const [isPending, startTransition] = useTransition();

  function handleCreate() {
    startTransition(async () => {
      await createRound(tournamentId);
    });
  }

  return (
    <Button onClick={handleCreate} disabled={isPending}>
      {isPending ? "Creating..." : "+ New Round"}
    </Button>
  );
}
