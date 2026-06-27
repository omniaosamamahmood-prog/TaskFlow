"use client";

import { useDroppable } from "@dnd-kit/core";

type DroppableListColumnProps = {
  listId: string;
  children: React.ReactNode;
};

export function DroppableListColumn({
  listId,
  children,
}: DroppableListColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: listId,
    data: { type: "list" },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex h-full w-full min-w-0 flex-col rounded-xl border bg-slate-50/90 shadow-sm shadow-slate-900/[0.03] ring-1 backdrop-blur-sm transition-shadow duration-200 sm:shadow-md sm:shadow-slate-900/[0.04] md:min-h-0 lg:max-h-[calc(100dvh-13rem)] dark:bg-zinc-900/70 dark:shadow-none ${
        isOver
          ? "border-violet-300/80 ring-violet-200/60 dark:border-violet-700/60 dark:ring-violet-800/40"
          : "border-slate-200/80 ring-slate-900/[0.03] dark:border-zinc-700/80 dark:ring-zinc-800/60"
      }`}
    >
      {children}
    </div>
  );
}
