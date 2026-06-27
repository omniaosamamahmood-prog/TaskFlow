"use client";

import { useTranslation } from "@/components/providers/LocaleProvider";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";

type ListColumnHeaderProps = {
  title: string;
  taskCount: number;
  editing: boolean;
  editTitle: string;
  saving: boolean;
  deleting: boolean;
  onEditTitleChange: (value: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (e: React.FormEvent) => void;
  onDelete: () => void;
};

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

export function ListColumnHeader({
  title,
  taskCount,
  editing,
  editTitle,
  saving,
  deleting,
  onEditTitleChange,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: ListColumnHeaderProps) {
  const { t } = useTranslation();

  if (editing) {
    return (
      <form onSubmit={onSave} className="space-y-2.5">
        <input
          type="text"
          required
          value={editTitle}
          className={inputStyles}
          onChange={(e) => onEditTitleChange(e.target.value)}
        />
        <div className="flex flex-col gap-2 sm:flex-row">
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
    <div className="group/header flex items-start justify-between gap-2">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-900 sm:text-sm dark:text-zinc-50">
            {title}
          </h3>
          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-violet-100 px-1.5 text-[11px] font-semibold tabular-nums text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            {taskCount}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover/header:opacity-100 sm:focus-within:opacity-100">
        <IconButton
          label={t("common.edit")}
          variant="soft"
          onClick={onStartEdit}
        >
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
  );
}
