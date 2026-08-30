"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { DroppableListColumn } from "@/components/lists/DroppableListColumn";
import { ListColumnHeader } from "@/components/lists/ListColumnHeader";
import { refreshAnalytics } from "@/components/analytics/AnalyticsDashboard";
import { TaskCard, toDateInputValue, type Task } from "@/components/tasks/TaskCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TaskManager } from "@/components/tasks/TaskManager";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";
import {
  findListIdForTask,
  getTaskPositionUpdates,
  groupTasksByListId,
  persistTaskPositions,
  type TasksByListId,
} from "@/lib/task-utils";
import { sortListsByWorkflow } from "@/lib/task-analytics";

type List = {
  _id: string;
  title: string;
  boardId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

type ListManagerProps = {
  boardId: string;
};

export function ListManager({ boardId }: ListManagerProps) {
  const { t } = useTranslation();
  const [lists, setLists] = useState<List[]>([]);
  const [tasksByListId, setTasksByListId] = useState<TasksByListId>({});
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");
  const [success, setSuccess] = useState("");
  const [taskSuccess, setTaskSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editListTitle, setEditListTitle] = useState("");
  const [savingList, setSavingList] = useState(false);

  const [deletingListId, setDeletingListId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<
    { kind: "list"; item: List } | { kind: "task"; item: Task } | null
  >(null);

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDescription, setEditTaskDescription] = useState("");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");
  const [savingTask, setSavingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const dragSnapshotRef = useRef<TasksByListId | null>(null);
  const tasksByListIdRef = useRef<TasksByListId>(tasksByListId);
  tasksByListIdRef.current = tasksByListId;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const fetchTasks = useCallback(
    async (listIds: string[]) => {
      setTaskError("");
      setTasksLoading(true);

      try {
        const res = await fetch(`/api/tasks?boardId=${boardId}`);
        const data = await res.json();

        if (!res.ok) {
          setTaskError(data.message ?? t("tasks.errors.loadFailed"));
          return;
        }

        setTasksByListId(groupTasksByListId(data, listIds));
      } catch {
        setTaskError(t("tasks.errors.loadRetry"));
      } finally {
        setTasksLoading(false);
      }
    },
    [boardId, t]
  );

  const fetchLists = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(`/api/lists?boardId=${boardId}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("lists.errors.loadFailed"));
        return [];
      }

      const sorted = sortListsByWorkflow(data as List[]);
      setLists(sorted);
      return sorted as List[];
    } catch {
      setError(t("lists.errors.loadRetry"));
      return [];
    } finally {
      setLoading(false);
    }
  }, [boardId, t]);

  const refreshBoard = useCallback(async () => {
    const loadedLists = await fetchLists();
    const listIds = loadedLists.map((list) => list._id);
    await fetchTasks(listIds);
  }, [fetchLists, fetchTasks]);

  useEffect(() => {
    refreshBoard();
  }, [refreshBoard]);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  useEffect(() => {
    if (!taskSuccess) return;
    const timer = setTimeout(() => setTaskSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [taskSuccess]);

  const isListId = useCallback(
    (id: string) => lists.some((list) => list._id === id),
    [lists]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const taskId = String(event.active.id);
    const listId = findListIdForTask(tasksByListId, taskId);
    if (!listId) return;

    const task = tasksByListId[listId]?.find((item) => item._id === taskId);
    if (task) {
      setActiveTask(task);
    }

    dragSnapshotRef.current = structuredClone(tasksByListId);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId === overId) return;

    setTasksByListId((prev) => {
      const activeListId = findListIdForTask(prev, activeId);
      const overListId = isListId(overId)
        ? overId
        : findListIdForTask(prev, overId);

      if (!activeListId || !overListId || activeListId === overListId) {
        return prev;
      }

      const activeTasks = [...prev[activeListId]];
      const overTasks = [...prev[overListId]];
      const activeIndex = activeTasks.findIndex((task) => task._id === activeId);

      if (activeIndex === -1) return prev;

      const overIndex = isListId(overId)
        ? overTasks.length
        : overTasks.findIndex((task) => task._id === overId);

      const [movedTask] = activeTasks.splice(activeIndex, 1);
      const insertIndex = overIndex >= 0 ? overIndex : overTasks.length;

      overTasks.splice(insertIndex, 0, {
        ...movedTask,
        listId: overListId,
      });

      const next = {
        ...prev,
        [activeListId]: activeTasks.map((task, index) => ({
          ...task,
          order: index,
        })),
        [overListId]: overTasks.map((task, index) => ({
          ...task,
          order: index,
        })),
      };

      tasksByListIdRef.current = next;
      return next;
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    const snapshot = dragSnapshotRef.current;
    dragSnapshotRef.current = null;

    if (!over || !snapshot) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    let nextState = tasksByListIdRef.current;
    const activeListId = findListIdForTask(nextState, activeId);

    if (!activeListId) return;

    const overListId = isListId(overId)
      ? overId
      : findListIdForTask(nextState, overId);

    if (overListId && activeListId === overListId && activeId !== overId) {
      const tasks = nextState[activeListId];
      const oldIndex = tasks.findIndex((task) => task._id === activeId);
      const newIndex = tasks.findIndex((task) => task._id === overId);

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const reordered = arrayMove(tasks, oldIndex, newIndex).map(
          (task, index) => ({ ...task, order: index })
        );
        nextState = { ...nextState, [activeListId]: reordered };
        setTasksByListId(nextState);
        tasksByListIdRef.current = nextState;
      }
    }

    const updates = getTaskPositionUpdates(snapshot, nextState, lists);
    if (updates.length === 0) return;

    try {
      await persistTaskPositions(updates);
      refreshAnalytics();
    } catch {
      setTasksByListId(snapshot);
      tasksByListIdRef.current = snapshot;
      setTaskError(t("tasks.errors.moveFailed"));
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: createTitle, boardId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("lists.errors.createFailed"));
        return;
      }

      setCreateTitle("");
      setShowCreateForm(false);
      setSuccess(t("lists.created"));
      await refreshBoard();
    } catch {
      setError(t("lists.errors.createRetry"));
    } finally {
      setCreating(false);
    }
  };

  const startEditList = (list: List) => {
    setEditingListId(list._id);
    setEditListTitle(list.title);
    setError("");
  };

  const cancelEditList = () => {
    setEditingListId(null);
    setEditListTitle("");
  };

  const handleUpdateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListId) return;

    setSavingList(true);
    setError("");

    try {
      const res = await fetch(`/api/lists/${editingListId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editListTitle }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("lists.errors.updateFailed"));
        return;
      }

      setEditingListId(null);
      setEditListTitle("");
      setSuccess(t("lists.updated"));
      await fetchLists();
    } catch {
      setError(t("lists.errors.updateRetry"));
    } finally {
      setSavingList(false);
    }
  };

  const handleDeleteList = async () => {
    if (pendingDelete?.kind !== "list") return;

    const list = pendingDelete.item;
    setDeletingListId(list._id);
    setError("");

    try {
      const res = await fetch(`/api/lists/${list._id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("lists.errors.deleteFailed"));
        return;
      }

      setPendingDelete(null);
      setSuccess(t("lists.deleted"));
      await refreshBoard();
    } catch {
      setError(t("lists.errors.deleteRetry"));
    } finally {
      setDeletingListId(null);
    }
  };

  const startEditTask = (task: Task) => {
    setEditingTaskId(task._id);
    setEditTaskTitle(task.title);
    setEditTaskDescription(task.description);
    setEditTaskDueDate(toDateInputValue(task.dueDate));
    setTaskError("");
  };

  const cancelEditTask = () => {
    setEditingTaskId(null);
    setEditTaskTitle("");
    setEditTaskDescription("");
    setEditTaskDueDate("");
  };

  const handleCreateTask = async (
    listId: string,
    data: { title: string; description: string; dueDate: string }
  ) => {
    setTaskError("");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          dueDate: data.dueDate || undefined,
          listId,
        }),
      });

      const task = await res.json();

      if (!res.ok) {
        setTaskError(task.message ?? t("tasks.errors.createFailed"));
        throw new Error("create failed");
      }

      setTasksByListId((prev) => ({
        ...prev,
        [listId]: [...(prev[listId] ?? []), task],
      }));
      setTaskSuccess(t("tasks.created"));
      refreshAnalytics();
    } catch (err) {
      if (err instanceof Error && err.message !== "create failed") {
        setTaskError(t("tasks.errors.createRetry"));
      }
      throw err;
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTaskId) return;

    setSavingTask(true);
    setTaskError("");

    try {
      const res = await fetch(`/api/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTaskTitle,
          description: editTaskDescription,
          dueDate: editTaskDueDate || undefined,
        }),
      });

      const task = await res.json();

      if (!res.ok) {
        setTaskError(task.message ?? t("tasks.errors.updateFailed"));
        return;
      }

      const listId = findListIdForTask(tasksByListId, editingTaskId);
      if (listId) {
        setTasksByListId((prev) => ({
          ...prev,
          [listId]: prev[listId].map((item) =>
            item._id === editingTaskId ? task : item
          ),
        }));
      }

      cancelEditTask();
      setTaskSuccess(t("tasks.updated"));
    } catch {
      setTaskError(t("tasks.errors.updateRetry"));
    } finally {
      setSavingTask(false);
    }
  };

  const handleDeleteTask = async () => {
    if (pendingDelete?.kind !== "task") return;

    const task = pendingDelete.item;
    setDeletingTaskId(task._id);
    setTaskError("");

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setTaskError(data.message ?? t("tasks.errors.deleteFailed"));
        return;
      }

      const listId = findListIdForTask(tasksByListId, task._id);
      if (listId) {
        setTasksByListId((prev) => ({
          ...prev,
          [listId]: prev[listId].filter((item) => item._id !== task._id),
        }));
      }

      if (editingTaskId === task._id) {
        cancelEditTask();
      }

      setPendingDelete(null);
      setTaskSuccess(t("tasks.deleted"));
      refreshAnalytics();
    } catch {
      setTaskError(t("tasks.errors.deleteRetry"));
    } finally {
      setDeletingTaskId(null);
    }
  };

  const confirmPendingDelete = () => {
    if (pendingDelete?.kind === "list") {
      void handleDeleteList();
      return;
    }
    if (pendingDelete?.kind === "task") {
      void handleDeleteTask();
    }
  };

  return (
    <div className="min-w-0">
      <div className="flex justify-start sm:justify-end">
        {!showCreateForm && (
          <Button
            variant="brand"
            onClick={() => setShowCreateForm(true)}
            className="px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
          >
            {t("lists.addList")}
          </Button>
        )}
      </div>

      {success && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs sm:mt-4 sm:px-4 sm:py-3 sm:text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-400"
        >
          {success}
        </div>
      )}

      {taskSuccess && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs sm:mt-4 sm:px-4 sm:py-3 sm:text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-400"
        >
          {taskSuccess}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs sm:mt-4 sm:px-4 sm:py-3 sm:text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {taskError && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs sm:mt-4 sm:px-4 sm:py-3 sm:text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {taskError}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreateList}
          className="mt-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-900/[0.03] sm:mt-4 sm:p-5 dark:border-zinc-700/80 dark:bg-zinc-950 dark:ring-zinc-800/60"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
            {t("lists.newList")}
          </h3>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              required
              placeholder={t("lists.listTitlePlaceholder")}
              value={createTitle}
              className={`${inputStyles} min-w-0 flex-1`}
              onChange={(e) => setCreateTitle(e.target.value)}
            />
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <Button
                type="submit"
                variant="brand"
                disabled={creating}
                className="whitespace-nowrap px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:py-2 sm:text-sm"
              >
                {creating ? t("common.creating") : t("common.create")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowCreateForm(false);
                  setCreateTitle("");
                }}
                className="px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
              >
                {t("common.cancel")}
              </Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-slate-500 dark:text-zinc-400">
          {t("lists.loading")}
        </p>
      ) : lists.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white/60 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950/50">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {t("lists.empty")}
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="mt-4 grid grid-cols-1 gap-4 md:mt-5 md:grid-cols-2 md:items-stretch md:gap-5 lg:grid-cols-3 lg:gap-6">
            {lists.map((list) => {
              const taskCount = (tasksByListId[list._id] ?? []).length;

              return (
                <DroppableListColumn key={list._id} listId={list._id}>
                  <div className="shrink-0 border-b border-slate-200/80 bg-white/50 px-3 py-2.5 sm:px-3.5 sm:py-3 dark:border-zinc-700/80 dark:bg-zinc-900/40">
                  <ListColumnHeader
                    title={list.title}
                    taskCount={taskCount}
                    editing={editingListId === list._id}
                    editTitle={editListTitle}
                    saving={savingList}
                    deleting={deletingListId === list._id}
                    onEditTitleChange={setEditListTitle}
                    onStartEdit={() => startEditList(list)}
                    onCancelEdit={cancelEditList}
                    onSave={handleUpdateList}
                    onDelete={() => setPendingDelete({ kind: "list", item: list })}
                  />
                </div>
                <TaskManager
                  tasks={tasksByListId[list._id] ?? []}
                  tasksLoading={tasksLoading}
                  editingId={editingTaskId}
                  editTitle={editTaskTitle}
                  editDescription={editTaskDescription}
                  editDueDate={editTaskDueDate}
                  saving={savingTask}
                  deletingId={deletingTaskId}
                  onEditTitleChange={setEditTaskTitle}
                  onEditDescriptionChange={setEditTaskDescription}
                  onEditDueDateChange={setEditTaskDueDate}
                  onStartEdit={startEditTask}
                  onCancelEdit={cancelEditTask}
                  onSave={handleUpdateTask}
                  onDelete={(task) => setPendingDelete({ kind: "task", item: task })}
                  onCreate={(data) => handleCreateTask(list._id, data)}
                />
              </DroppableListColumn>
            );
            })}
          </div>
          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <div className="w-full max-w-sm rotate-1 scale-[1.02] cursor-grabbing">
                <TaskCard
                  task={activeTask}
                  editing={false}
                  editTitle=""
                  editDescription=""
                  editDueDate=""
                  saving={false}
                  deleting={false}
                  onEditTitleChange={() => {}}
                  onEditDescriptionChange={() => {}}
                  onEditDueDateChange={() => {}}
                  onStartEdit={() => {}}
                  onCancelEdit={() => {}}
                  onSave={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t("common.deleteTitle", { title: pendingDelete?.item.title ?? "" })}
        description={t("common.deleteBody")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        loading={Boolean(deletingListId || deletingTaskId)}
        loadingLabel={t("common.deleting")}
        onCancel={() => {
          if (!deletingListId && !deletingTaskId) setPendingDelete(null);
        }}
        onConfirm={confirmPendingDelete}
      />
    </div>
  );
}
