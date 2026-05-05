import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { RoundWithMatches } from "@/lib/types";

interface RoundListProps {
  rounds: RoundWithMatches[];
  tournamentId: number;
  adminBase?: string;
}

export function RoundList({ rounds, tournamentId, adminBase }: RoundListProps) {
  const base = adminBase ?? "";
  if (rounds.length === 0) {
    return (
      <div className="text-center py-10 text-zinc-600">
        <p className="text-lg mb-1">No rounds yet</p>
        <p className="text-sm">Create your first round to get started</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {rounds.map((round) => {
        const total = round.matches.length;
        const completed = round.matches.filter((m) => m.status === "completed").length;
        const allDone = total > 0 && completed === total;
        const hasMatches = total > 0;

        return (
          <Link
            key={round.id}
            href={`${base}/tournaments/${tournamentId}/rounds/${round.id}`}
            className="block group"
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 hover:border-amber-500/50 hover:bg-zinc-800/50 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-zinc-100 font-semibold group-hover:text-amber-400 transition-colors">
                    {round.name}
                  </h3>
                  <p className="text-zinc-500 text-xs mt-0.5">
                    {hasMatches
                      ? `${completed} / ${total} matches completed`
                      : "No matches yet"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {allDone ? (
                    <Badge variant="success">Complete</Badge>
                  ) : hasMatches ? (
                    <Badge variant="warning">In Progress</Badge>
                  ) : (
                    <Badge variant="muted">Empty</Badge>
                  )}
                  <svg
                    className="w-4 h-4 text-zinc-600 group-hover:text-amber-400 transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Mini progress bar */}
              {hasMatches && (
                <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{ width: `${(completed / total) * 100}%` }}
                  />
                </div>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
