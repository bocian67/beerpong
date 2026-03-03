"use client";

import { useState } from "react";
import { createTournament } from "@/actions/tournament-actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function CreateTournamentForm() {
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    try {
      await createTournament(formData);
    } catch (e) {
      setIsPending(false);
      throw e;
    }
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <Input
        name="name"
        label="Tournament Name"
        placeholder="e.g. Summer Cup 2025"
        required
        autoFocus
      />
      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        {isPending ? "Creating..." : "Create Tournament"}
      </Button>
    </form>
  );
}
