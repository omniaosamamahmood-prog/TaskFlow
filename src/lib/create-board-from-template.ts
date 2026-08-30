import mongoose from "mongoose";

import {
  BLANK_TEMPLATE_ID,
  getBoardTemplate,
  type BoardTemplateId,
} from "@/lib/board-templates";
import { getStatusForListId } from "@/lib/task-analytics";
import type { Locale } from "@/i18n/config";
import Board from "@/models/Board";
import List from "@/models/List";
import Task from "@/models/Task";

type CreateBoardInput = {
  userId: string;
  title?: string;
  templateId: BoardTemplateId;
  locale: Locale;
};

function isTransactionUnsupported(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? error.code : undefined;
  const message = "message" in error ? String(error.message) : "";
  return (
    code === 20 ||
    message.includes("Transaction numbers are only allowed") ||
    message.includes("only allowed on a replica set member")
  );
}

async function insertBoardContents({
  userId,
  boardTitle,
  templateId,
  locale,
  session,
}: {
  userId: string;
  boardTitle: string;
  templateId: BoardTemplateId;
  locale: Locale;
  session?: mongoose.ClientSession;
}) {
  const template = getBoardTemplate(templateId, locale);
  const options = session ? { session } : undefined;

  const board = new Board({ title: boardTitle, userId });
  await board.save(options);

  try {
    const listDocs: InstanceType<typeof List>[] = [];
    for (let index = 0; index < template.lists.length; index += 1) {
      const list = new List({
        title: template.lists[index].title,
        boardId: board._id,
        order: index,
      });
      await list.save(options);
      listDocs.push(list);
    }

    const listRefs = listDocs.map((list) => ({
      _id: list._id.toString(),
      order: list.order,
      createdAt: list.createdAt,
    }));

    const tasks = template.lists.flatMap((listDef, listIndex) =>
      listDef.tasks.map((taskTitle, taskIndex) => {
        const list = listDocs[listIndex];
        return {
          title: taskTitle,
          description: "",
          listId: list._id,
          order: taskIndex,
          status: getStatusForListId(list._id.toString(), listRefs),
        };
      })
    );

    if (tasks.length > 0) {
      if (session) {
        await Task.insertMany(tasks, { session });
      } else {
        await Task.insertMany(tasks);
      }
    }

    return board;
  } catch (error) {
    if (!session) {
      await deleteBoardCascade(board._id);
    }
    throw error;
  }
}

async function deleteBoardCascade(boardId: mongoose.Types.ObjectId) {
  const lists = await List.find({ boardId }).select("_id");
  const listIds = lists.map((list) => list._id);

  if (listIds.length > 0) {
    await Task.deleteMany({ listId: { $in: listIds } });
  }

  await List.deleteMany({ boardId });
  await Board.deleteOne({ _id: boardId });
}

async function createWithTransaction(input: {
  userId: string;
  boardTitle: string;
  templateId: BoardTemplateId;
  locale: Locale;
}) {
  const session = await mongoose.startSession();

  try {
    let board = null;

    await session.withTransaction(async () => {
      board = await insertBoardContents({ ...input, session });
    });

    if (!board) {
      throw new Error("Board was not created");
    }

    return board;
  } finally {
    await session.endSession();
  }
}

async function createWithCompensation(input: {
  userId: string;
  boardTitle: string;
  templateId: BoardTemplateId;
  locale: Locale;
}) {
  return insertBoardContents(input);
}

export function resolveBoardTitle({
  title,
  templateId,
  locale,
}: {
  title?: string;
  templateId: BoardTemplateId;
  locale: Locale;
}) {
  const trimmed = title?.trim() ?? "";
  if (trimmed) return trimmed;

  const template = getBoardTemplate(templateId, locale);
  return template.defaultTitle;
}

export async function createBoardFromTemplate(input: CreateBoardInput) {
  const templateId = input.templateId ?? BLANK_TEMPLATE_ID;
  const boardTitle = resolveBoardTitle(input);

  if (!boardTitle) {
    const error = new Error("Title is required");
    error.name = "BoardTitleRequired";
    throw error;
  }

  const payload = {
    userId: input.userId,
    boardTitle,
    templateId,
    locale: input.locale,
  };

  try {
    return await createWithTransaction(payload);
  } catch (error) {
    if (isTransactionUnsupported(error)) {
      return await createWithCompensation(payload);
    }
    throw error;
  }
}
