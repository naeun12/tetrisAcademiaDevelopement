/** @format */

import { say } from "../../../board.js";

export const DOUBLE_DAMAGE_DURATION = 10_000;

export function useDoubleDamage(p) {
  if (!p || p.ch !== 2 || p.dead) return false;

  p.doubleDamageT = DOUBLE_DAMAGE_DURATION;

  say(p, "DOUBLE DAMAGE ACTIVATED!");

  return true;
}

export function isDoubleDamageActive(p) {
  return !!p && p.doubleDamageT > 0;
}
