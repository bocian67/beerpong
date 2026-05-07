"use client";

import { useState, useTransition } from "react";
import { createTeam } from "@/actions/team-actions";
import { useTranslations } from 'next-intl';
import { TeamCard } from "./TeamCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { TeamWithPlayers } from "@/lib/types";

interface TeamManagerProps {
  teams: TeamWithPlayers[];
  tournamentId: number;
  readOnly?: boolean;
}

export function TeamManager({ teams, tournamentId, readOnly = false }: TeamManagerProps) {
  const t = useTranslations('TeamManager');
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    if (!name.trim()) return;
    startTransition(async () => {
      await createTeam(tournamentId, name.trim());
      setName("");
      });
    }

  return (
    <div>
      {!readOnly && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-6">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            Add Team
          </h2>
          <div className="flex gap-2">
            <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder={t('teamNamePlaceholder')}
            className="flex-1 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
             />
            <Button onClick={handleAdd} disabled={isPending || !name.trim()}>
              {isPending ? t('adding') : t('addTeam')}
             </Button>
           </div>
          </div>
         )}

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
            {t('teams')} ({teams.length})
           </h2>
         </div>

        {teams.length === 0 ? (
          <div className="text-center py-10 text-zinc-600">
            <p className="text-lg mb-1">{t('noTeams')}</p>
            <p className="text-sm">{t('addFirstTeam')}</p>
          </div>
         ) : (
          <div className="grid gap-3">
            {teams.map((team) => (
              <TeamCard key={team.id} team={team} tournamentId={tournamentId} readOnly={readOnly} />
            ))}
          </div>
         )}
        </div>
      );
}
