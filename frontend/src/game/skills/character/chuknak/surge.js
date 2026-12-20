/** @format */

// =====================================
// CHUKNAK - SURGE PASSIVE
// =====================================

// Add 1 stack for every qualifying spin
export function addSurgeStack(p) {
  if (!p || p.ch !== 0 || p.dead) return 0;

  p.stack = (p.stack || 0) + 1;

  return p.stack;
}

// Get current stacks
export function getSurgeStacks(p) {
  return p?.stack || 0;
}

// Reset stacks
export function resetSurge(p) {
  if (!p) return;

  p.stack = 0;
}

// Consume stacks and return damage
export function consumeSurge(p) {
  if (!p || p.ch !== 0) return 0;

  const damage = getSurgeStacks(p);
  resetSurge(p);

  return damage;
}
