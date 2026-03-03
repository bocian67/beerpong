"use client";

import { ReactNode, useState, useTransition } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { DragOverlayCard } from "./DragOverlayCard";
import { assignTeam, removeTeamFromSlot, swapTeams } from "@/actions/match-actions";
import type { Team, MatchWithTeams } from "@/lib/types";

interface DndProviderProps {
  children: ReactNode;
  tournamentId: number;
  roundId: number;
  matches: MatchWithTeams[];
  allTeams: Team[];
}

export function DndProvider({
  children,
  tournamentId,
  roundId,
  matches,
  allTeams,
}: DndProviderProps) {
  const [activeTeamName, setActiveTeamName] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  function getTeamName(teamId: number): string {
    return allTeams.find((t) => t.id === teamId)?.name ?? "Unknown";
  }

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    if (data?.teamId) {
      setActiveTeamName(getTeamName(data.teamId));
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTeamName(null);
    const { active, over } = event;

    if (!over) return;

    const src = active.data.current;
    const dst = over.data.current;

    if (!src?.teamId) return;

    const srcTeamId: number = src.teamId;
    const srcSource: "unassigned" | "match" = src.source;
    const srcMatchId: number | undefined = src.matchId;
    const srcSlot: 1 | 2 | undefined = src.slot;

    // Dropped on unassigned panel
    if (dst?.type === "unassigned") {
      if (srcSource === "match" && srcMatchId !== undefined && srcSlot !== undefined) {
        startTransition(() =>
          removeTeamFromSlot(srcMatchId, srcSlot, tournamentId, roundId)
        );
      }
      // unassigned → unassigned: no-op
      return;
    }

    // Dropped on a match slot
    if (dst?.type === "match-slot") {
      const dstMatchId: number = dst.matchId;
      const dstSlot: 1 | 2 = dst.slot;

      // Find the current occupant of the target slot
      const dstMatch = matches.find((m) => m.id === dstMatchId);
      const dstTeam = dstSlot === 1 ? dstMatch?.team1 : dstMatch?.team2;
      const dstTeamId = dstTeam?.id ?? null;

      // Same slot: no-op
      if (srcSource === "match" && srcMatchId === dstMatchId && srcSlot === dstSlot) return;

      if (srcSource === "match" && srcMatchId !== undefined && srcSlot !== undefined) {
        // Moving from one match slot to another
        startTransition(() =>
          swapTeams(
            srcMatchId,
            srcSlot,
            dstMatchId,
            dstSlot,
            srcTeamId,
            dstTeamId,
            tournamentId,
            roundId
          )
        );
      } else {
        // Moving from unassigned to a match slot
        // If the slot is occupied, just replace
        startTransition(() =>
          assignTeam(dstMatchId, dstSlot, srcTeamId, tournamentId, roundId)
        );
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {children}
      <DragOverlay>
        {activeTeamName ? <DragOverlayCard name={activeTeamName} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
