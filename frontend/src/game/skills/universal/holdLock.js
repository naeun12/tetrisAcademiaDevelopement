/** @format */

import { SKILLS } from "../../../characters.js";
import { say } from "../../board.js";

export function useHoldLock(p, o, cancelled) {
  if (!p || !o) return false;

  if (cancelled) {
    say(p, "HOLD LOCK CANCELLED!");
    return true;
  }

  o.jam = (SKILLS[1][3] || 0) * 1000;

  say(o, "JAMMED!");

  return true;
}
