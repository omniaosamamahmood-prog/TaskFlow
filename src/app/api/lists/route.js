import { NextResponse } from "next/server";

import { loadWorkflowListDocuments, loadWorkflowListRefs } from "@/lib/board-lists";
import { connectDB } from "@/lib/db";
import { findOwnedBoard } from "@/lib/owned-board";
import { requireAuth } from "@/lib/require-auth";
import { nextListOrder } from "@/lib/task-analytics";
import List from "@/models/List";

export async function GET(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const boardId = request.nextUrl.searchParams.get("boardId");

    if (!boardId) {
      return NextResponse.json(
        { message: "boardId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const board = await findOwnedBoard(boardId, session.user.id);
    if (!board) {
      return NextResponse.json({ message: "Board not found" }, { status: 404 });
    }

    const lists = (await loadWorkflowListDocuments(boardId)).map((list) =>
      list.toObject()
    );

    return NextResponse.json(lists);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { title, boardId, order } = await request.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    if (!boardId) {
      return NextResponse.json(
        { message: "boardId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const board = await findOwnedBoard(boardId, session.user.id);
    if (!board) {
      return NextResponse.json({ message: "Board not found" }, { status: 404 });
    }

    let listOrder = order;
    if (listOrder === undefined || listOrder === null) {
      const lists = await loadWorkflowListRefs(boardId);
      listOrder = nextListOrder(lists);
    }

    const list = await List.create({
      title: title.trim(),
      boardId,
      order: listOrder,
    });

    return NextResponse.json(list, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
