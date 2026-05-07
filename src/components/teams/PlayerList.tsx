"use client";

import { useState, useTransition } from "react";
import { addPlayer, removePlayer } from "@/actions/team-actions";
import { useTranslations } from 'next-intl';
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Player } from "@/lib/types";

interface PlayerListProps {
  players: Player[];
  teamId: number;
  tournamentId: number;
  readOnly?: boolean;
}

export function PlayerList({ players, teamId, tournamentId, readOnly = false }: PlayerListProps) {
  const t = useTranslations('PlayerList');
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    if (!name.trim()) return;
    startTransition(async () => {
      await addPlayer(teamId, tournamentId, name.trim());
      setName("");
      });
    }

  return (
     <div className="mt-3 border-t border-zinc-800 pt-3">
       <div className="flex flex-col gap-1 mb-3">
         {players.length === 0 ? (
           <p className="text-xs text-zinc-600 italic">{t('noPlayers')}</p>
         ) : (
            players.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-zinc-300">{p.name}</span>
                {!readOnly && (
                  <button
                  onClick={() =>
                    startTransition(() => removePlayer(p.id, tournamentId))
                    }
                  className="text-zinc-600 hover:text-red-400 transition-colors text-xs p-1 rounded"
                    >
                    x
                  </button>
                )}
              </div>
            ))
         )}
       </div>
       {!readOnly && (
         <div className="flex gap-2">
           <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder={t('playerNamePlaceholder')}
            className="flex-1 px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
             />
           <Button size="sm" onClick={handleAdd} disabled={isPending || !name.trim()}>
            {t('addPlayer')}
           </Button>
         </div>
       )}
     </div>
     );
}
