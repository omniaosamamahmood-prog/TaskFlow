import mongoose from "mongoose";

import Board from "@/models/Board";

export async function findOwnedBoard(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Board.findOne({ _id: id, userId });
}
