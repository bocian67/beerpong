"use client";

import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from 'next-intl';
import { cn } from "@/lib/utils";
import type { Team } from "@/lib/types";

interface DraggableTeamChipProps {
  team: Team;
  alreadyAssigned?: boolean;
}

function DraggableTeamChip({ team, alreadyAssigned }: DraggableTeamChipProps) {
  const t = useTranslations('UnassignedPanel');
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `unassigned-${team.id}`,
    data: { teamId: team.id, source: "unassigned" },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : (alreadyAssigned ? 0.5 : 1),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-200",
        "cursor-grab active:cursor-grabbing touch-none",
        "hover:border-amber-500/50 hover:bg-zinc-700 transition-all",
        alreadyAssigned && "text-zinc-500"
      )}
    >
      {team.name}
    </div>
  );
}

interface UnassignedPanelProps {
  teams: Team[];
  alreadyAssigned?: Set<number>;
}

export function UnassignedPanel({ teams, alreadyAssigned }: UnassignedPanelProps) {
  const t = useTranslations('UnassignedPanel');
  const assignedSet = alreadyAssigned ?? new Set<number>();
  const { isOver, setNodeRef } = useDroppable({
    id: "unassigned",
    data: { type: "unassigned" },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "bg-zinc-900 border rounded-xl p-4 transition-all",
        isOver ? "border-amber-500 bg-amber-500/5" : "border-zinc-800"
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
          {t('unassignedTeams')}
        </h3>
        <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">
          {teams.length}
        </span>
      </div>

      {teams.length === 0 ? (
        <div className={cn(
          "text-center py-6 rounded-lg border-2 border-dashed transition-all",
          isOver ? "border-amber-500/50 text-amber-500/50" : "border-zinc-800 text-zinc-700"
        )}>
          <p className="text-sm">{t('allTeamsAssigned')}</p>
          <p className="text-xs mt-1">{t('dropToUnassign')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {teams.map((team) => (
            <DraggableTeamChip key={team.id} team={team} alreadyAssigned={assignedSet.has(team.id)} />
          ))}
          {isOver && (
            <div className="text-center py-2 text-xs text-amber-400">{t('dropToUnassign')}</div>
          )}
        </div>
      )}
    </div>
  );
}
