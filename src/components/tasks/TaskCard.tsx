"use client";

import { useTranslation } from "@/components/providers/LocaleProvider";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";
import {
  getTaskPriority,
  isDueDateOverdue,
  type TaskPriority,
} from "@/lib/task-priority";

export type Task = {
  _id: string;
  title: string;
  description: string;
  listId: string;
  status: "todo" | "in-progress" | "done";
  dueDate?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

type TaskCardProps = {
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

const priorityStyles: Record<TaskPriority, { bar: string; badge: string }> = {
  low: {
    bar: "bg-slate-300 dark:bg-zinc-600",
    badge:
      "bg-slate-100 text-slate-600 ring-slate-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
  },
  medium: {
    bar: "bg-violet-400 dark:bg-violet-500",
    badge:
      "bg-violet-50 text-violet-700 ring-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-800/60",
  },
  high: {
    bar: "bg-rose-500 dark:bg-rose-400",
    badge:
      "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900/60",
  },
};

function formatDueDate(dueDate: string) {
  return new Date(dueDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function toDateInputValue(dueDate?: string) {
  if (!dueDate) return "";
  const date = new Date(dueDate);
  return date.toISOString().split("T")[0];
}

function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <path
        d="M11.333 2a1.414 1.414 0 0 1 2 2L5.333 12l-3 .667.667-3L11.333 2Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <path
        d="M2.667 4.667h10.666M6 4.667V3.333a.667.667 0 0 1 .667-.666h2.666a.667.667 0 0 1 .667.666v1.334M12.667 4.667v8a1.333 1.333 0 0 1-1.334 1.333H4.667A1.333 1.333 0 0 1 3.333 12.667v-8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
      <rect
        x="2"
        y="3.333"
        width="12"
        height="10.667"
        rx="1.333"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M5.333 2v2.667M10.667 2v2.667M2 6.667h12"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TaskCard({
  task,
  editing,
  editTitle,
  editDescription,
  editDueDate,
  saving,
  deleting,
  onEditTitleChange,
  onEditDescriptionChange,
  onEditDueDateChange,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: TaskCardProps) {
  const { t } = useTranslation();
  const priority = getTaskPriority(task.dueDate);
  const overdue = task.dueDate ? isDueDateOverdue(task.dueDate) : false;

  if (editing) {
    return (
      <form
        onSubmit={onSave}
        className="rounded-xl border border-violet-200/80 bg-white p-3 shadow-md shadow-violet-500/5 ring-1 ring-violet-100 sm:p-3.5 dark:border-violet-800/50 dark:bg-zinc-950 dark:ring-violet-900/30"
      >
        <input
          type="text"
          required
          value={editTitle}
          className={inputStyles}
          placeholder={t("tasks.titlePlaceholder")}
          onChange={(e) => onEditTitleChange(e.target.value)}
        />
        <textarea
          value={editDescription}
          rows={2}
          className={`${inputStyles} mt-2 resize-none`}
          placeholder={t("tasks.descriptionPlaceholder")}
          onChange={(e) => onEditDescriptionChange(e.target.value)}
        />
        <input
          type="date"
          value={editDueDate}
          className={`${inputStyles} mt-2`}
          onChange={(e) => onEditDueDateChange(e.target.value)}
        />
        <div className="mt-2.5 flex flex-col gap-2 sm:mt-3 sm:flex-row">
          <Button
            type="submit"
            variant="brand"
            disabled={saving}
            className="flex-1 px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? t("common.saving") : t("common.save")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancelEdit}
            className="flex-1 px-3 py-1.5 text-xs"
          >
            {t("common.cancel")}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="group/card relative min-w-0 overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-sm shadow-slate-900/[0.03] transition-all duration-200 hover:-translate-y-px hover:border-violet-200/80 hover:shadow-md hover:shadow-violet-500/[0.06] sm:rounded-xl dark:border-zinc-700/80 dark:bg-zinc-900 dark:shadow-none dark:hover:border-violet-800/50 dark:hover:shadow-violet-950/20">
      {priority && (
        <div
          className={`absolute inset-y-0 start-0 w-1 ${priorityStyles[priority].bar}`}
          aria-hidden="true"
        />
      )}

      <div className="min-w-0 p-3 ps-3.5 sm:p-3.5 sm:ps-4">
        <div className="flex min-w-0 items-start justify-between gap-1.5 sm:gap-2">
          <h4 className="min-w-0 flex-1 break-words text-[13px] font-semibold leading-snug text-slate-900 sm:text-sm dark:text-zinc-50">
            {task.title}
          </h4>

          <div className="flex shrink-0 gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover/card:opacity-100 sm:focus-within:opacity-100">
            <IconButton label={t("common.edit")} variant="soft" onClick={onStartEdit}>
              <EditIcon />
            </IconButton>
            <IconButton
              label={deleting ? t("common.deleting") : t("common.delete")}
              variant="danger"
              disabled={deleting}
              onClick={onDelete}
            >
              <TrashIcon />
            </IconButton>
          </div>
        </div>

        {task.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
            {task.description}
          </p>
        )}

        {(task.dueDate || priority) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3">
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                  overdue
                    ? "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900/50"
                    : "bg-slate-50 text-slate-600 ring-slate-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700"
                }`}
              >
                <CalendarIcon />
                {formatDueDate(task.dueDate)}
              </span>
            )}
            {priority && (
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${priorityStyles[priority].badge}`}
              >
                {t(`tasks.priority.${priority}`)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export { toDateInputValue };
