"use client";

import { useState, useTransition } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { deleteMatch } from "@/actions/match-actions";
import { useTranslations } from 'next-intl';
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { ScoreForm } from "./ScoreForm";
import { cn } from "@/lib/utils";
import type { MatchWithTeams, Player } from "@/lib/types";

function TeamSlot({
  matchId,
  slot,
  team,
  players,
  isCompleted,
  winnerId,
  readOnly,
}: {
  matchId: number;
  slot: 1 | 2;
  team: { id: number; name: string } | null;
  players: Player[];
  isCompleted: boolean;
  winnerId: number | null | undefined;
  readOnly: boolean;
}) {
  const droppableId = `match-${matchId}-slot-${slot}`;
  const { isOver, setNodeRef: setDropRef } = useDroppable({
    id: droppableId,
    data: { type: "match-slot", matchId, slot },
    disabled: isCompleted || readOnly,
     });

  const { attributes, listeners, setNodeRef: setDragRef, transform, isDragging } = useDraggable({
    id: team ? `team-in-match-${matchId}-slot-${slot}` : `empty-${droppableId}`,
    data: team ? { teamId: team.id, source: "match", matchId, slot } : undefined,
    disabled: !team || isCompleted || readOnly,
     });

  const isWinner = team && winnerId === team.id;
  const isLoser = team && winnerId && winnerId !== team.id;

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
     };

  return (
    <div
      ref={(node) => {
        setDropRef(node);
        if (team) setDragRef(node);
         }}
       {...(team ? { ...attributes, ...listeners } : {})}
      style={team ? style : undefined}
      className={cn(
         "flex-1 flex flex-col items-center justify-center px-3 py-2.5 rounded-lg border-2 transition-all min-h-[44px]",
         "text-center",
         !team && !isCompleted
            ? "border-dashed border-zinc-700 text-zinc-600 cursor-default"
            : "",
        team && !isCompleted ? "cursor-grab active:cursor-grabbing" : "",
        isOver && !isCompleted ? "border-amber-500 bg-amber-500/10" : "",
          !isOver && team && !isCompleted && !isWinner && !isLoser
             ? "border-zinc-700 bg-zinc-800 text-zinc-100"
             : "",
        isWinner ? "border-green-500 bg-green-900/30 text-green-400" : "",
        isLoser ? "border-zinc-700 bg-zinc-900 text-zinc-500" : "",
          !team && isCompleted ? "border-zinc-800 bg-zinc-900 text-zinc-700" : "",
        isDragging ? "z-50" : ""
         )}
       >
       {team ? (
         <>
           <span className="text-sm font-semibold truncate w-full text-center">
              {isWinner && <span className="mr-1">🏆</span>}
              {team.name}
            </span>
           {players.length > 0 && (
             <span className={cn(
                "text-xs font-normal mt-0.5 truncate w-full text-center",
               isWinner ? "text-green-600" : isLoser ? "text-zinc-600" : "text-zinc-500"
                )}>
               {players.map((p) => p.name).join(" & ")}
             </span>
           )}
         </>
       ) : (
         <span className="text-xs">{isCompleted ? "—" : "Drop team here"}</span>
       )}
      </div>
      );
}

interface MatchCardProps {
  match: MatchWithTeams;
  tournamentId: number;
  roundId: number;
  playersMap: Map<number, Player[]>;
  readOnly?: boolean;
}

export function MatchCard({ match, tournamentId, roundId, playersMap, readOnly = false }: MatchCardProps) {
  const t = useTranslations('MatchCard');
  const [showScore, setShowScore] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isCompleted = match.status === "completed";

  function handleDelete() {
    startTransition(async () => {
      await deleteMatch(match.id, tournamentId, roundId);
      setShowConfirm(false);
       });
      }

  return (
     <>
       <div
        className={cn(
           "bg-zinc-900 border rounded-xl p-4 transition-all",
          isCompleted ? "border-zinc-700" : "border-zinc-800 hover:border-zinc-700"
          )}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isCompleted && (
                <Badge variant="success">{t('done')}</Badge>
              )}
              {match.status === "in_progress" && (
                <Badge variant="warning">{t('live')}</Badge>
              )}
              {match.status === "pending" && (
                <Badge variant="muted">{t('pending')}</Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {isCompleted && (
                <span className="text-sm font-bold text-zinc-300">
                  {match.team1Score} — {match.team2Score}
                </span>
              )}
              {!readOnly && !isCompleted && (
                <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowScore((v) => !v)}
                className="text-amber-400 hover:text-amber-300"
                 >
                  {t('score')}
                </Button>
              )}
              {!readOnly && isCompleted && (
                <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowScore((v) => !v)}
                className="text-zinc-500"
                 >
                  {t('edit')}
                </Button>
              )}
              {!readOnly && (
                <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowConfirm(true)}
                className="text-zinc-600 hover:text-red-400"
                 >
                  x
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TeamSlot
            matchId={match.id}
            slot={1}
            team={match.team1}
            players={match.team1 ? (playersMap.get(match.team1.id) ?? []) : []}
            isCompleted={isCompleted}
            winnerId={match.winnerId}
            readOnly={readOnly}
              />
            <span className="text-zinc-600 font-bold text-sm flex-shrink-0">{t('vs')}</span>
            <TeamSlot
            matchId={match.id}
            slot={2}
            team={match.team2}
            players={match.team2 ? (playersMap.get(match.team2.id) ?? []) : []}
            isCompleted={isCompleted}
            winnerId={match.winnerId}
            readOnly={readOnly}
              />
          </div>

          {showScore && (
            <ScoreForm
            match={match}
            tournamentId={tournamentId}
            roundId={roundId}
            onClose={() => setShowScore(false)}
              />
          )}
        </div>

       <Confirm
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title={t('deleteMatch')}
        message={t('confirmDelete')}
        confirmLabel={t('delete')}
        isPending={isPending}
          />
        </>
       );
}
