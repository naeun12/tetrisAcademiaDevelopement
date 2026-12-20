/** @format */

import { say } from "../../board.js";

export function useBoardUndo(p) {
  if (!p) return false;

  if (!p.undoBoard || p.undoUsed) {
    say(p, "NO BOARD TO UNDO!");
    return false;
  }

  p.b = p.undoBoard.map((row) => [...row]);
  p.undoUsed = true;
  p.plan = null;

  say(p, "BOARD RESTORED!");

  return true;
}
