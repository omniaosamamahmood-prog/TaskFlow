export type TaskStatus = "todo" | "in-progress" | "done";

export type TaskAnalytics = {
  total: number;
  completed: number;
  inProgress: number;
  todo: number;
  productivity: number;
};

export type ListRef = {
  _id: string;
  order?: number | null;
  createdAt?: string | Date | null;
};

export function numericOrder(value: unknown) {
  const order = Number(value);
  return Number.isFinite(order) ? order : 0;
}

export function hasTiedListOrders(lists: ListRef[]): boolean {
  const seen = new Set<number>();

  for (const list of lists) {
    const order = numericOrder(list.order);
    if (seen.has(order)) return true;
    seen.add(order);
  }

  return false;
}

export function nextListOrder(lists: ListRef[]): number {
  if (lists.length === 0) return 0;
  return Math.max(...lists.map((list) => numericOrder(list.order))) + 1;
}

function createdAtTime(value: ListRef["createdAt"]) {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

export function sortListsByWorkflow<T extends ListRef>(lists: T[]): T[] {
  return [...lists].sort((a, b) => {
    const orderDiff = numericOrder(a.order) - numericOrder(b.order);
    if (orderDiff !== 0) return orderDiff;

    const createdDiff = createdAtTime(a.createdAt) - createdAtTime(b.createdAt);
    if (createdDiff !== 0) return createdDiff;

    return String(a._id).localeCompare(String(b._id));
  });
}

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
  const sorted = sortListsByWorkflow(lists);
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
  const sortedLists = sortListsByWorkflow(lists);
  const statusByListId = new Map(
    sortedLists.map((list, index) => [
      String(list._id),
      statusForListIndex(index, sortedLists.length),
    ])
  );
  const statuses = tasks.map(
    (task) => statusByListId.get(String(task.listId)) ?? "todo"
  );
  const total = statuses.length;
  const completed = statuses.filter((status) => status === "done").length;
  const inProgress = statuses.filter((status) => status === "in-progress").length;
  const todo = statuses.filter((status) => status === "todo").length;
  const productivity =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, inProgress, todo, productivity };
}
