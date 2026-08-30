"use client";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { SortableTaskCard } from "@/components/tasks/SortableTaskCard";
import { type Task } from "@/components/tasks/TaskCard";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";

type TaskManagerProps = {
  tasks: Task[];
  tasksLoading: boolean;
  editingId: string | null;
  editTitle: string;
  editDescription: string;
  editDueDate: string;
  saving: boolean;
  deletingId: string | null;
  onEditTitleChange: (value: string) => void;
  onEditDescriptionChange: (value: string) => void;
  onEditDueDateChange: (value: string) => void;
  onStartEdit: (task: Task) => void;
  onCancelEdit: () => void;
  onSave: (e: React.FormEvent) => void;
  onDelete: (task: Task) => void;
  onCreate: (data: {
    title: string;
    description: string;
    dueDate: string;
  }) => Promise<void>;
};

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
      <path
        d="M8 3.333v9.334M3.333 8h9.334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TaskManager({
  tasks,
  tasksLoading,
  editingId,
  editTitle,
  editDescription,
  editDueDate,
  saving,
  deletingId,
  onEditTitleChange,
  onEditDescriptionChange,
  onEditDueDateChange,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
  onCreate,
}: TaskManagerProps) {
  const { t } = useTranslation();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createDueDate, setCreateDueDate] = useState("");
  const [creating, setCreating] = useState(false);

  const taskIds = tasks.map((task) => task._id);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      await onCreate({
        title: createTitle,
        description: createDescription,
        dueDate: createDueDate,
      });
      setCreateTitle("");
      setCreateDescription("");
      setCreateDueDate("");
      setShowCreateForm(false);
    } finally {
      setCreating(false);
    }
  };

  const taskList = (
    <div className="space-y-2 sm:space-y-2.5">
      {tasks.map((task) => (
        <SortableTaskCard
          key={task._id}
          task={task}
          editing={editingId === task._id}
          editTitle={editTitle}
          editDescription={editDescription}
          editDueDate={editDueDate}
          saving={saving}
          deleting={deletingId === task._id}
          onEditTitleChange={onEditTitleChange}
          onEditDescriptionChange={onEditDescriptionChange}
          onEditDueDateChange={onEditDueDateChange}
          onStartEdit={() => onStartEdit(task)}
          onCancelEdit={onCancelEdit}
          onSave={onSave}
          onDelete={() => onDelete(task)}
        />
      ))}
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5 pt-2 sm:px-3 sm:pb-3 lg:overflow-y-auto">
      {tasksLoading ? (
        <p className="px-1 py-2 text-xs text-slate-500 dark:text-zinc-400">
          {t("tasks.loading")}
        </p>
      ) : tasks.length === 0 && !showCreateForm ? (
        <p className="px-1 py-2 text-xs leading-5 text-slate-400 dark:text-zinc-500">
          {t("tasks.empty")}
        </p>
      ) : (
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {taskList}
        </SortableContext>
      )}

      <div className="mt-2">
        {showCreateForm ? (
          <form
            onSubmit={handleCreate}
            className="rounded-xl border border-violet-200/80 bg-white p-3 shadow-sm ring-1 ring-violet-100 sm:p-3.5 dark:border-violet-800/50 dark:bg-zinc-900 dark:ring-violet-900/30"
          >
            <input
              type="text"
              required
              value={createTitle}
              className={inputStyles}
              placeholder={t("tasks.titlePlaceholder")}
              onChange={(e) => setCreateTitle(e.target.value)}
            />
            <textarea
              value={createDescription}
              rows={2}
              className={`${inputStyles} mt-2 resize-none`}
              placeholder={t("tasks.descriptionPlaceholder")}
              onChange={(e) => setCreateDescription(e.target.value)}
            />
            <input
              type="date"
              value={createDueDate}
              className={`${inputStyles} mt-2`}
              onChange={(e) => setCreateDueDate(e.target.value)}
            />
            <div className="mt-2.5 flex flex-col gap-2 sm:mt-3 sm:flex-row">
              <Button
                type="submit"
                variant="brand"
                disabled={creating}
                className="flex-1 px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? t("common.creating") : t("common.create")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowCreateForm(false);
                  setCreateTitle("");
                  setCreateDescription("");
                  setCreateDueDate("");
                }}
                className="flex-1 px-3 py-1.5 text-xs"
              >
                {t("common.cancel")}
              </Button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-violet-50 hover:text-violet-700 sm:gap-2 sm:py-2 sm:text-sm dark:text-zinc-400 dark:hover:bg-violet-950/40 dark:hover:text-violet-300"
          >
            <PlusIcon />
            {t("tasks.addTask")}
          </button>
        )}
      </div>
    </div>
  );
}
