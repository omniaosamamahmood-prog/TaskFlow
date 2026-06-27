import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { findOwnedBoard } from "@/lib/owned-board";
import { findOwnedList } from "@/lib/owned-list";
import { getStatusForListId } from "@/lib/task-analytics";
import { requireAuth } from "@/lib/require-auth";
import List from "@/models/List";
import Task from "@/models/Task";

export async function GET(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const boardId = request.nextUrl.searchParams.get("boardId");
    const listId = request.nextUrl.searchParams.get("listId");

    if (!boardId && !listId) {
      return NextResponse.json(
        { message: "boardId or listId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    if (boardId) {
      const board = await findOwnedBoard(boardId, session.user.id);
      if (!board) {
        return NextResponse.json({ message: "Board not found" }, { status: 404 });
      }

      const lists = await List.find({ boardId }).select("_id");
      const listIds = lists.map((list) => list._id);

      if (listIds.length === 0) {
        return NextResponse.json([]);
      }

      const tasks = await Task.find({ listId: { $in: listIds } }).sort({
        order: 1,
      });

      return NextResponse.json(tasks);
    }

    const list = await findOwnedList(listId, session.user.id);
    if (!list) {
      return NextResponse.json({ message: "List not found" }, { status: 404 });
    }

    const tasks = await Task.find({ listId }).sort({ order: 1 });

    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { title, description, dueDate, listId, order } = await request.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    if (!listId) {
      return NextResponse.json(
        { message: "listId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const list = await findOwnedList(listId, session.user.id);
    if (!list) {
      return NextResponse.json({ message: "List not found" }, { status: 404 });
    }

    let taskOrder = order;
    if (taskOrder === undefined || taskOrder === null) {
      const lastTask = await Task.findOne({ listId }).sort({ order: -1 });
      taskOrder = lastTask ? lastTask.order + 1 : 0;
    }

    const boardLists = await List.find({ boardId: list.boardId }).sort({
      order: 1,
    });
    const status = getStatusForListId(
      listId,
      boardLists.map((item) => ({
        _id: item._id.toString(),
        order: item.order,
      }))
    );

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() ?? "",
      dueDate: dueDate || undefined,
      listId,
      order: taskOrder,
      status,
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
