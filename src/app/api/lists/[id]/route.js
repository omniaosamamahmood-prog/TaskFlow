import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { findOwnedList } from "@/lib/owned-list";
import { requireAuth } from "@/lib/require-auth";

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

    const list = await findOwnedList(id, session.user.id);
    if (!list) {
      return NextResponse.json({ message: "List not found" }, { status: 404 });
    }

    list.title = title.trim();
    await list.save();

    return NextResponse.json(list);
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

    const list = await findOwnedList(id, session.user.id);
    if (!list) {
      return NextResponse.json({ message: "List not found" }, { status: 404 });
    }

    await list.deleteOne();

    return NextResponse.json({ message: "List deleted" });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
