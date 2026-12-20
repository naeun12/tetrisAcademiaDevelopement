/** @format */

import { SKILLS } from "../../../characters.js";
import { say } from "../../board.js";

export function useDamageShield(p) {
  if (!p) return false;

  p.shieldT = (SKILLS[2][3] || 0) * 1000;

  say(p, "DAMAGE SHIELD!");

  return true;
}
