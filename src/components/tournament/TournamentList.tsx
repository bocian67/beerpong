import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Tournament } from "@/lib/types";

const statusVariant: Record<Tournament["status"], "warning" | "success" | "muted"> = {
  setup: "warning",
  ongoing: "success",
  completed: "muted",
};

const statusLabel: Record<Tournament["status"], string> = {
  setup: "Setup",
  ongoing: "Live",
  completed: "Completed",
};

export function TournamentList({
  tournaments,
  adminBase,
}: {
  tournaments: Tournament[];
  adminBase?: string;
}) {
  const base = adminBase ?? "";
  if (tournaments.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🏆</div>
        <p className="text-zinc-400 text-lg mb-2">No tournaments yet</p>
        <p className="text-zinc-600 text-sm">Create your first tournament to get started</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {tournaments.map((t) => (
        <Link
          key={t.id}
          href={`${base}/tournaments/${t.id}/teams`}
          className="block group"
        >
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 hover:border-amber-500/50 hover:bg-zinc-800/50 transition-all duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-zinc-100 font-semibold text-lg group-hover:text-amber-400 transition-colors">
                  {t.name}
                </h3>
                <p className="text-zinc-500 text-xs mt-0.5">
                  Created {new Date(t.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={statusVariant[t.status]}>
                  {statusLabel[t.status]}
                </Badge>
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
          </div>
        </Link>
      ))}
    </div>
  );
}
