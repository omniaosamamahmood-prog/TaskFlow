import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import {
  BLANK_TEMPLATE_ID,
  isBoardTemplateId,
  resolveTemplateLocale,
} from "@/lib/board-templates";
import { createBoardFromTemplate } from "@/lib/create-board-from-template";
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

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title : "";
    const templateId = body.templateId ?? BLANK_TEMPLATE_ID;
    const locale = resolveTemplateLocale(body.locale);

    if (!isBoardTemplateId(templateId)) {
      return NextResponse.json(
        { message: "Invalid template" },
        { status: 400 }
      );
    }

    await connectDB();

    const board = await createBoardFromTemplate({
      userId: session.user.id,
      title,
      templateId,
      locale,
    });

    return NextResponse.json(
      typeof board.toJSON === "function" ? board.toJSON() : board,
      { status: 201 }
    );
  } catch (error) {
    if (error?.name === "BoardTitleRequired") {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
