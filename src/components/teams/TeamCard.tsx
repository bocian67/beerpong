"use client";

import { useState, useTransition } from "react";
import { deleteTeam } from "@/actions/team-actions";
import { useTranslations } from 'next-intl';
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { PlayerList } from "./PlayerList";
import type { TeamWithPlayers } from "@/lib/types";

interface TeamCardProps {
  team: TeamWithPlayers;
  tournamentId: number;
  readOnly?: boolean;
}

export function TeamCard({ team, tournamentId, readOnly = false }: TeamCardProps) {
  const t = useTranslations('TeamCard');
  const [showPlayers, setShowPlayers] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await deleteTeam(team.id, tournamentId);
      setShowConfirm(false);
      });
    }

  return (
    <>
       <Card>
         <CardContent>
           <div className="flex items-center justify-between">
             <div>
               <h3 className="font-semibold text-zinc-100">{team.name}</h3>
               <p className="text-xs text-zinc-500 mt-0.5">
                 {team.players.length} player{team.players.length !== 1 ? "s" : ""}
               </p>
             </div>
             <div className="flex gap-2">
               <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPlayers((v) => !v)}
                >
                 {showPlayers ? t('hidePlayers') : t('players')}
               </Button>
               {!readOnly && (
                 <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowConfirm(true)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                   {t('deleteTeam')}
                 </Button>
               )}
             </div>
           </div>
           {showPlayers && (
             <PlayerList
              players={team.players}
              teamId={team.id}
              tournamentId={tournamentId}
              readOnly={readOnly}
              />
           )}
         </CardContent>
       </Card>

       <Confirm
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title={t('deleteTeam')}
        message={t('confirmDelete')}
        confirmLabel={t('deleteTeam')}
        isPending={isPending}
         />
       </>
      );
}
