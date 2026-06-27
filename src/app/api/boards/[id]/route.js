import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/require-auth";
import Board from "@/models/Board";

async function findOwnedBoard(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Board.findOne({ _id: id, userId });
}

export async function PUT(request, context) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { id } = await context.params;
    const { title } = await request.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const board = await findOwnedBoard(id, session.user.id);
    if (!board) {
      return NextResponse.json({ message: "Board not found" }, { status: 404 });
    }

    board.title = title.trim();
    await board.save();

    return NextResponse.json(board);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { id } = await context.params;

    await connectDB();

    const board = await findOwnedBoard(id, session.user.id);
    if (!board) {
      return NextResponse.json({ message: "Board not found" }, { status: 404 });
    }

    await board.deleteOne();

    return NextResponse.json({ message: "Board deleted" });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
