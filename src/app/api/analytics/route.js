import { NextResponse } from "next/server";

import { computeTaskAnalytics } from "@/lib/task-analytics";
import { connectDB } from "@/lib/db";
import { findOwnedBoard } from "@/lib/owned-board";
import { requireAuth } from "@/lib/require-auth";
import Board from "@/models/Board";
import List from "@/models/List";
import Task from "@/models/Task";

async function getBoardAnalytics(boardId) {
  const lists = await List.find({ boardId }).sort({ order: 1 });
  const listIds = lists.map((list) => list._id);
  const tasks =
    listIds.length === 0
      ? []
      : await Task.find({ listId: { $in: listIds } });

  return computeTaskAnalytics(
    tasks.map((task) => ({
      listId: task.listId.toString(),
      status: task.status,
    })),
    lists.map((list) => ({
      _id: list._id.toString(),
      order: list.order,
    }))
  );
}

export async function GET(request) {
  try {
    const { session, response } = await requireAuth();
    if (response) return response;

    const boardId = request.nextUrl.searchParams.get("boardId");

    await connectDB();

    if (boardId) {
      const board = await findOwnedBoard(boardId, session.user.id);
      if (!board) {
        return NextResponse.json({ message: "Board not found" }, { status: 404 });
      }

      return NextResponse.json(await getBoardAnalytics(boardId));
    }

    const boards = await Board.find({ userId: session.user.id }).select("_id");

    if (boards.length === 0) {
      return NextResponse.json({
        total: 0,
        completed: 0,
        inProgress: 0,
        todo: 0,
        productivity: 0,
      });
    }

    const totals = await Promise.all(
      boards.map((board) => getBoardAnalytics(board._id))
    );

    const total = totals.reduce((sum, stats) => sum + stats.total, 0);
    const completed = totals.reduce((sum, stats) => sum + stats.completed, 0);
    const inProgress = totals.reduce((sum, stats) => sum + stats.inProgress, 0);
    const todo = totals.reduce((sum, stats) => sum + stats.todo, 0);
    const productivity =
      total === 0 ? 0 : Math.round((completed / total) * 100);

    return NextResponse.json({
      total,
      completed,
      inProgress,
      todo,
      productivity,
    });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
