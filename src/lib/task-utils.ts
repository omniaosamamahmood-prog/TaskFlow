import type { Task } from "@/components/tasks/TaskCard";
import { getStatusForListId } from "@/lib/task-analytics";

export type TasksByListId = Record<string, Task[]>;

export function normalizeListId(listId: Task["listId"]): string {
  return typeof listId === "string" ? listId : String(listId);
}

export function groupTasksByListId(
  tasks: Task[],
  listIds: string[]
): TasksByListId {
  const grouped: TasksByListId = Object.fromEntries(
    listIds.map((id) => [id, [] as Task[]])
  );

  for (const task of tasks) {
    const listId = normalizeListId(task.listId);
    if (grouped[listId]) {
      grouped[listId].push({ ...task, listId });
    }
  }

  for (const id of listIds) {
    grouped[id].sort((a, b) => a.order - b.order);
  }

  return grouped;
}

export function findListIdForTask(
  tasksByListId: TasksByListId,
  taskId: string
): string | null {
  for (const [listId, tasks] of Object.entries(tasksByListId)) {
    if (tasks.some((task) => task._id === taskId)) {
      return listId;
    }
  }
  return null;
}

export type TaskPositionUpdate = {
  id: string;
  listId: string;
  order: number;
  status?: string;
};

type ListRef = { _id: string; order: number };

export function getTaskPositionUpdates(
  before: TasksByListId,
  after: TasksByListId,
  lists?: ListRef[]
): TaskPositionUpdate[] {
  const beforePositions = new Map<string, { listId: string; order: number }>();

  for (const [listId, tasks] of Object.entries(before)) {
    tasks.forEach((task, order) => {
      beforePositions.set(task._id, { listId, order });
    });
  }

  const updates: TaskPositionUpdate[] = [];

  for (const [listId, tasks] of Object.entries(after)) {
    tasks.forEach((task, order) => {
      const previous = beforePositions.get(task._id);
      if (!previous || previous.listId !== listId || previous.order !== order) {
        const update: TaskPositionUpdate = { id: task._id, listId, order };
        if (lists && previous?.listId !== listId) {
          update.status = getStatusForListId(listId, lists);
        }
        updates.push(update);
      }
    });
  }

  return updates;
}

export async function persistTaskPositions(
  updates: TaskPositionUpdate[]
): Promise<void> {
  const results = await Promise.all(
    updates.map(async ({ id, listId, order, status }) => {
      const body: Record<string, unknown> = { listId, order };
      if (status) body.status = status;

      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message ?? "Failed to update task position");
      }
    })
  );

  return void results;
}
