import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/require-auth";
import Board from "@/models/Board";

export async function GET() {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    await connectDB();

    const boards = await Board.find({ userId: session.user.id }).sort({
      createdAt: -1,
    });

    return NextResponse.json(boards);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { title } = await request.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const board = await Board.create({
      title: title.trim(),
      userId: session.user.id,
    });

    return NextResponse.json(board, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
