import List from "@/models/List";
import {
  hasTiedListOrders,
  sortListsByWorkflow,
  type ListRef,
} from "@/lib/task-analytics";

type ListDocument = {
  _id: { toString(): string };
  order?: number | null;
  createdAt?: Date;
  save: () => Promise<unknown>;
  toObject: () => Record<string, unknown>;
};

function toWorkflowItem(doc: ListDocument) {
  return {
    _id: doc._id.toString(),
    order: doc.order,
    createdAt: doc.createdAt,
    doc,
  };
}

async function orderListsForWorkflow(docs: ListDocument[]) {
  const sorted = sortListsByWorkflow(docs.map(toWorkflowItem));

  if (hasTiedListOrders(sorted)) {
    await Promise.all(
      sorted.map((item, index) => {
        item.order = index;
        item.doc.order = index;
        return item.doc.save();
      })
    );
  }

  return sorted;
}

export async function loadWorkflowListDocuments(boardId: unknown) {
  const docs = (await List.find({ boardId })) as ListDocument[];
  const sorted = await orderListsForWorkflow(docs);
  return sorted.map((item) => item.doc);
}

export async function loadWorkflowListRefs(boardId: unknown): Promise<ListRef[]> {
  const docs = (await List.find({ boardId })) as ListDocument[];
  const sorted = await orderListsForWorkflow(docs);

  return sorted.map((item) => ({
    _id: item._id,
    order: item.order,
    createdAt: item.createdAt,
  }));
}
