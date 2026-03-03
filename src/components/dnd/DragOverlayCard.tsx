"use client";

export function DragOverlayCard({ name }: { name: string }) {
  return (
    <div className="px-3 py-2 bg-amber-500 text-zinc-950 rounded-lg text-sm font-bold shadow-xl rotate-2 cursor-grabbing">
      {name}
    </div>
  );
}
