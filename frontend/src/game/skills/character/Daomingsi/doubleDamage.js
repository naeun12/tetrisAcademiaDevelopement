/** @format */

import { say } from "../../../board.js";

export const DOUBLE_DAMAGE_DURATION = 10_000;

// Cooldown in milliseconds
export const DOUBLE_DAMAGE_COOLDOWN = 30_000;

export function useDoubleDamage(p) {
  if (!p || p.ch !== 2 || p.dead) return false;

  if (Number(p.doubleDamageCD) > 0) return false;

  p.doubleDamageT = DOUBLE_DAMAGE_DURATION;
  p.doubleDamageCD = DOUBLE_DAMAGE_COOLDOWN;

  say(p, "DOUBLE DAMAGE ACTIVATED!");

  return true;
}

export function isDoubleDamageActive(p) {
  return !!p && Number(p.doubleDamageT) > 0;
}

export function getDoubleDamageCooldown(p) {
  return Math.max(0, Number(p?.doubleDamageCD) || 0);
}
