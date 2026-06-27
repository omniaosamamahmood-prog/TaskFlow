"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";

type Board = {
  _id: string;
  title: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

function BoardIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
    >
      <path
        d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="9"
        y="3"
        width="6"
        height="4"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M9 12h6M9 16h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BoardManager() {
  const { t } = useTranslation();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchBoards = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/boards");
      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("boards.errors.loadFailed"));
        return;
      }

      setBoards(data);
    } catch {
      setError(t("boards.errors.loadRetry"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: createTitle }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("boards.errors.createFailed"));
        return;
      }

      setCreateTitle("");
      setShowCreateForm(false);
      setSuccess(t("boards.created"));
      await fetchBoards();
    } catch {
      setError(t("boards.errors.createRetry"));
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (board: Board) => {
    setEditingId(board._id);
    setEditTitle(board.title);
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/boards/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("boards.errors.updateFailed"));
        return;
      }

      setEditingId(null);
      setEditTitle("");
      setSuccess(t("boards.updated"));
      await fetchBoards();
    } catch {
      setError(t("boards.errors.updateRetry"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (board: Board) => {
    const confirmed = window.confirm(
      t("boards.deleteConfirm", { title: board.title })
    );
    if (!confirmed) return;

    setDeletingId(board._id);
    setError("");

    try {
      const res = await fetch(`/api/boards/${board._id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("boards.errors.deleteFailed"));
        return;
      }

      setSuccess(t("boards.deleted"));
      await fetchBoards();
    } catch {
      setError(t("boards.errors.deleteRetry"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-white/60 bg-white/75 p-5 shadow-sm shadow-slate-900/[0.03] backdrop-blur-sm sm:p-6 dark:border-zinc-800/60 dark:bg-zinc-950/75">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-950 sm:text-xl dark:text-zinc-50">
            {t("boards.yourBoards")}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            {loading
              ? t("boards.loading")
              : t("boards.count", { count: boards.length.toString() })}
          </p>
        </div>

        {!showCreateForm && (
          <Button
            variant="brand"
            onClick={() => setShowCreateForm(true)}
            className="w-full shrink-0 sm:w-auto"
          >
            {t("boards.createBoard")}
          </Button>
        )}
      </div>

      {success && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-400"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <h3 className="text-sm font-semibold text-slate-950 dark:text-zinc-50">
            {t("boards.newBoard")}
          </h3>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              required
              placeholder={t("boards.boardTitlePlaceholder")}
              value={createTitle}
              className={inputStyles}
              onChange={(e) => setCreateTitle(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" variant="brand" disabled={creating} className="whitespace-nowrap">
                {creating ? t("common.creating") : t("common.create")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowCreateForm(false);
                  setCreateTitle("");
                }}
              >
                {t("common.cancel")}
              </Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/80 dark:border-zinc-800 dark:bg-zinc-900/50"
            />
          ))}
        </div>
      ) : boards.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
            <BoardIcon />
          </div>
          <p className="mt-4 text-sm text-slate-600 dark:text-zinc-400">
            {t("boards.empty")}
          </p>
          {!showCreateForm && (
            <Button variant="brand" onClick={() => setShowCreateForm(true)} className="mt-5">
              {t("boards.createBoard")}
            </Button>
          )}
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <li
              key={board._id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200/80 hover:shadow-lg hover:shadow-violet-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-violet-800/60"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

              {editingId === board._id ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={editTitle}
                    className={inputStyles}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button type="submit" variant="brand" disabled={saving} className="flex-1">
                      {saving ? t("common.saving") : t("common.save")}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={cancelEdit}
                      className="flex-1"
                    >
                      {t("common.cancel")}
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-950/50 dark:text-violet-400">
                      <BoardIcon />
                    </div>
                    <Link
                      href={`/boards/${board._id}`}
                      className="min-w-0 flex-1 pt-0.5 text-base font-semibold leading-snug text-slate-950 transition-colors hover:text-violet-700 dark:text-zinc-50 dark:hover:text-violet-300"
                    >
                      {board.title}
                    </Link>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <Button
                      href={`/boards/${board._id}`}
                      variant="soft"
                      className="px-2 py-2 text-xs sm:text-sm"
                    >
                      {t("common.open")}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      className="px-2 py-2 text-xs sm:text-sm"
                      onClick={() => startEdit(board)}
                    >
                      {t("common.edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      className="px-2 py-2 text-xs sm:text-sm"
                      disabled={deletingId === board._id}
                      onClick={() => handleDelete(board)}
                    >
                      {deletingId === board._id
                        ? t("common.deleting")
                        : t("common.delete")}
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
