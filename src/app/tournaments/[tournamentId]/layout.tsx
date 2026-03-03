export const dynamic = "force-dynamic";

import { db } from "@/db";
import { tournaments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import type { Tournament } from "@/lib/types";

const statusVariant: Record<Tournament["status"], "warning" | "success" | "muted"> = {
  setup: "warning",
  ongoing: "success",
  completed: "muted",
};

const statusLabel: Record<Tournament["status"], string> = {
  setup: "Setup",
  ongoing: "Live",
  completed: "Done",
};

export default async function TournamentLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ tournamentId: string }>;
}) {
  const { tournamentId } = await params;
  const id = parseInt(tournamentId, 10);

  const [tournament] = await db
    .select()
    .from(tournaments)
    .where(eq(tournaments.id, id));

  if (!tournament) notFound();

  const navLinks = [
    { href: `/tournaments/${id}/teams`, label: "Teams" },
    { href: `/tournaments/${id}/rounds`, label: "Rounds" },
    { href: `/tournaments/${id}/leaderboard`, label: "Leaderboard" },
  ];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Top bar */}
      <div className="border-b border-zinc-800 bg-zinc-950 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-4 py-3">
            <Link
              href="/"
              className="text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-zinc-100 font-bold truncate">{tournament.name}</h1>
                <Badge variant={statusVariant[tournament.status]}>
                  {statusLabel[tournament.status]}
                </Badge>
              </div>
            </div>
          </div>

          {/* Nav tabs */}
          <div className="flex gap-1 pb-0">
            {navLinks.map((link) => (
              <NavLink key={link.href} href={link.href} label={link.label} />
            ))}
          </div>
        </div>
      </div>

      {/* Page content */}
      <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  // We need client-side active detection; use a client wrapper
  return <NavLinkClient href={href} label={label} />;
}

// We use a small client component for active link styling
import { NavLinkClient } from "@/components/tournament/NavLinkClient";
