"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { TaskCard, type Task } from "@/components/tasks/TaskCard";

type SortableTaskCardProps = {
  task: Task;
  editing: boolean;
  editTitle: string;
  editDescription: string;
  editDueDate: string;
  saving: boolean;
  deleting: boolean;
  onEditTitleChange: (value: string) => void;
  onEditDescriptionChange: (value: string) => void;
  onEditDueDateChange: (value: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (e: React.FormEvent) => void;
  onDelete: () => void;
};

export function SortableTaskCard({
  task,
  editing,
  ...cardProps
}: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled: editing,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="min-w-0 touch-none">
      <div
        {...attributes}
        {...listeners}
        className={
          editing
            ? undefined
            : "cursor-grab active:cursor-grabbing rounded-xl"
        }
      >
        <TaskCard task={task} editing={editing} {...cardProps} />
      </div>
    </div>
  );
}
