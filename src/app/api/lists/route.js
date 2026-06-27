import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { findOwnedBoard } from "@/lib/owned-board";
import { requireAuth } from "@/lib/require-auth";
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

    const lists = await List.find({ boardId }).sort({ order: 1 });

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
      const lastList = await List.findOne({ boardId }).sort({ order: -1 });
      listOrder = lastList ? lastList.order + 1 : 0;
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
