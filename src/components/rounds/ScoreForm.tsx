"use client";

import { useState, useTransition } from "react";
import { submitScore, resetMatch } from "@/actions/match-actions";
import { useTranslations } from 'next-intl';
import { Button } from "@/components/ui/Button";
import type { MatchWithTeams } from "@/lib/types";

interface ScoreFormProps {
  match: MatchWithTeams;
  tournamentId: number;
  roundId: number;
  onClose: () => void;
}

export function ScoreForm({ match, tournamentId, roundId, onClose }: ScoreFormProps) {
  const t = useTranslations('ScoreForm');
  const [score1, setScore1] = useState(match.team1Score?.toString() ?? "0");
  const [score2, setScore2] = useState(match.team2Score?.toString() ?? "0");
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    const s1 = parseInt(score1, 10);
    const s2 = parseInt(score2, 10);
    if (isNaN(s1) || isNaN(s2)) return;

    startTransition(async () => {
      await submitScore(match.id, s1, s2, tournamentId, roundId);
      onClose();
       });
      }

  function handleReset() {
    startTransition(async () => {
      await resetMatch(match.id, tournamentId, roundId);
      onClose();
       });
      }

  return (
     <div className="mt-3 border-t border-zinc-800 pt-3">
       <div className="flex items-center gap-3 mb-1">
          <div className="flex-1">
            <p className="text-xs text-zinc-500 mb-1 truncate">{match.team1?.name ?? "TBD"}</p>
            <input
            type="number"
            min="0"
            value={score1}
            onChange={(e) => setScore1(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-lg font-bold text-center text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
          </div>
          <span className="text-zinc-600 font-bold text-lg pb-5">{t('vs')}</span>
          <div className="flex-1">
            <p className="text-xs text-zinc-500 mb-1 truncate">{match.team2?.name ?? "TBD"}</p>
            <input
            type="number"
            min="0"
            value={score2}
            onChange={(e) => setScore2(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-lg font-bold text-center text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
          </div>
        </div>
        <p className="text-xs text-zinc-600 mb-3 text-center">{t('cupsRemaining')}</p>
        <div className="flex gap-2">
          {match.status === "completed" && (
            <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isPending}
            className="text-zinc-500"
              >
              {t('reset')}
            </Button>
          )}
          <Button
          size="sm"
          onClick={handleSubmit}
          disabled={isPending || isNaN(parseInt(score1, 10)) || isNaN(parseInt(score2, 10))}
          className="flex-1"
            >
            {isPending ? t('saving') : t('submitScore')}
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            {t('cancel')}
          </Button>
        </div>
      </div>
      );
}
