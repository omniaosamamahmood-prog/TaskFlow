export type TaskStatus = "todo" | "in-progress" | "done";

export type TaskAnalytics = {
  total: number;
  completed: number;
  inProgress: number;
  todo: number;
  productivity: number;
};

type ListRef = {
  _id: string;
  order: number;
};

export function statusForListIndex(
  index: number,
  totalLists: number
): TaskStatus {
  if (totalLists <= 1) return "todo";
  if (index === 0) return "todo";
  if (index === totalLists - 1) return "done";
  return "in-progress";
}

export function getStatusForListId(
  listId: string,
  lists: ListRef[]
): TaskStatus {
  const sorted = [...lists].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((list) => String(list._id) === String(listId));

  if (index === -1) return "todo";
  return statusForListIndex(index, sorted.length);
}

export function resolveTaskStatus(
  task: { listId: string; status?: string },
  lists: ListRef[]
): TaskStatus {
  return getStatusForListId(task.listId, lists);
}

export function computeTaskAnalytics(
  tasks: { listId: string; status?: string }[],
  lists: ListRef[]
): TaskAnalytics {
  const statuses = tasks.map((task) => resolveTaskStatus(task, lists));
  const total = statuses.length;
  const completed = statuses.filter((status) => status === "done").length;
  const inProgress = statuses.filter((status) => status === "in-progress").length;
  const todo = statuses.filter((status) => status === "todo").length;
  const productivity =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, inProgress, todo, productivity };
}
