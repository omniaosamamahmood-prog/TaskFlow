import mongoose from "mongoose";

import { findOwnedBoard } from "@/lib/owned-board";
import List from "@/models/List";

export async function findOwnedList(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const list = await List.findById(id);
  if (!list) {
    return null;
  }

  const board = await findOwnedBoard(list.boardId.toString(), userId);
  if (!board) {
    return null;
  }

  return list;
}
