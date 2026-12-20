/** @format */

import { say } from "../../board.js";
import { attack } from "../../combat.js";

// =====================================
// LINE STRIKE
// Sends 5 garbage lines to the opponent.
// Can be cancelled by active enemy Deflect.
// =====================================

export function useLineStrike(p, o, cancelled = false) {
  if (!p || !o) return false;

  // Enemy's active Deflect cancels Line Strike.
  if (cancelled) {
    say(p, "LINE STRIKE CANCELLED!");
    return true;
  }

  // Send 5 garbage lines.
  attack(p, o, 5);

  return true;
}
