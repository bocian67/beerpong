"use client";

import { Fragment } from "react";
import { computeStandings } from "@/lib/standings";
import { cn } from "@/lib/utils";
import type { Team, MatchWithTeams } from "@/lib/types";

interface StandingsProps {
  teams: Team[];
  matches: MatchWithTeams[];
  title?: string;
  winnerCount?: number;
}

export function Standings({ teams, matches, title, winnerCount = 1 }: StandingsProps) {
  const standings = computeStandings(teams, matches);

  if (standings.length === 0) return null;

  const cutoffRank = standings[Math.min(winnerCount, standings.length) - 1]?.rank ?? winnerCount;

  return (
    <div>
      {title && (
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          {title}
        </h3>
      )}
      <table className="w-full text-sm">
        <thead>
          <tr className="text-zinc-500 text-xs">
            <th className="text-left py-1 pr-2 w-6">#</th>
            <th className="text-left py-1 pr-2">Team</th>
            <th className="text-center py-1 pr-2 w-8">W</th>
            <th className="text-center py-1 w-10">Cups</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, idx) => {
            const advances = s.rank <= cutoffRank;
            const isCutoff = idx > 0 && !advances && standings[idx - 1].rank <= cutoffRank;
            const rowClass = advances
              ? "bg-amber-950/40 text-amber-300"
              : "text-zinc-500";

            return (
              <Fragment key={s.team.id}>
                {isCutoff && (
                  <tr>
                    <td colSpan={4} className="py-0">
                      <div className="border-t border-dashed border-zinc-700" />
                    </td>
                  </tr>
                )}
                <tr className={cn(rowClass, "border-t border-zinc-800/50")}>
                  <td className="py-1.5 pr-2 text-zinc-500 text-xs">{s.rank}</td>
                  <td className="py-1.5 pr-2 font-medium truncate max-w-[120px]">
                    {s.team.name}
                  </td>
                  <td className="py-1.5 pr-2 text-center tabular-nums">{s.wins}</td>
                  <td className="py-1.5 text-center tabular-nums">
                    {s.cupsRemaining}
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
