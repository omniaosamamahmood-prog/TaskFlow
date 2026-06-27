import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";
import { findOwnedList } from "@/lib/owned-list";
import { requireAuth } from "@/lib/require-auth";
import Task from "@/models/Task";

async function findOwnedTask(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const task = await Task.findById(id);
  if (!task) {
    return null;
  }

  const list = await findOwnedList(task.listId.toString(), userId);
  if (!list) {
    return null;
  }

  return task;
}

export async function PUT(request, context) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const { id } = await context.params;
    const { title, description, dueDate, status, listId, order } =
      await request.json();

    const isPositionUpdate =
      listId !== undefined || order !== undefined;
    const isContentUpdate =
      title !== undefined ||
      description !== undefined ||
      dueDate !== undefined ||
      status !== undefined;

    if (!isPositionUpdate && !isContentUpdate) {
      return NextResponse.json(
        { message: "No valid fields to update" },
        { status: 400 }
      );
    }

    if (title !== undefined && !title?.trim()) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    if (status && !["todo", "in-progress", "done"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status" },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await findOwnedTask(id, session.user.id);
    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if (listId !== undefined) {
      const list = await findOwnedList(listId, session.user.id);
      if (!list) {
        return NextResponse.json({ message: "List not found" }, { status: 404 });
      }
      task.listId = listId;
    }

    if (order !== undefined) {
      task.order = order;
    }

    if (title !== undefined) {
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description?.trim() ?? "";
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate || undefined;
    }

    if (status) {
      task.status = status;
    }

    await task.save();

    return NextResponse.json(task);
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

    const task = await findOwnedTask(id, session.user.id);
    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    await task.deleteOne();

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
