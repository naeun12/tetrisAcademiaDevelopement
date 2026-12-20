/** @format */

import { SKILLS } from "../../characters.js";
import { G, io } from "../state.js";
import { say } from "../board.js";
import { SKILL_VISUALS, ULT_VISUALS, ULT_CARD_INFO } from "./config.js";

// =====================================
// 1. GET OPPONENT
// =====================================

export function getOpponent(p) {
  return p === G.me ? G.foe : G.me;
}

// =====================================
// 2. SKILL CARD DISPLAY
// =====================================

export function showSkillCard(p, title, description, category, icon, color) {
  if (!p) return;

  G.skillCardId = (G.skillCardId || 0) + 1;

  G.skillCard = {
    id: G.skillCardId,
    title,
    description,
    category,
    icon,
    color,
    owner: p === G.me ? "PLAYER" : "OPPONENT",
    expiresAt: Date.now() + 2200,
  };
}

// =====================================
// 3. NORMAL SKILL COOLDOWN
// =====================================

export function consumeSkillCooldown(p, i, k) {
  if (!p || !p.cd || !SKILLS[k]) return;

  p.cd[i] = SKILLS[k][2] * 1000;
}

// =====================================
// 4. NORMAL SKILL CARD
// =====================================

export function showNormalSkillCard(p, k) {
  const skill = SKILLS[k];
  if (!skill) return;

  const visual = SKILL_VISUALS[skill[0]];
  if (!visual) return;

  const categories = {
    "Line Strike": "ATTACK",
    "Hold Lock": "CONTROL",
    "Damage Shield": "DEFENSE",
    "Board Undo": "UTILITY",
    "Double Damage": "POWER",
  };

  showSkillCard(
    p,
    skill[0],
    skill[1],
    categories[skill[0]] || "SKILL",
    visual.icon,
    visual.color,
  );
}

// =====================================
// 5. TWO-WAY SKILL DEFLECT CHECK
// =====================================

export function isSkillDeflected(target, attacker) {
  if (!target || !attacker || target === attacker) return false;

  // Only the receiving player needs active Deflect.
  if (target.dead || !(target.block > 0)) return false;

  say(target, "SKILL DEFLECTED!");
  say(attacker, "YOUR SKILL WAS CANCELLED!");

  io.fx("blockOn", target);

  return true;
}

// =====================================
// 6. ULTIMATE VALIDATION
// =====================================

export function canUseUltimate(p, o, ult, config) {
  if (!ult || !config) {
    say(p, "ULTIMATE NOT FOUND!");
    return false;
  }

  if (ult.id === "secondChance") {
    say(p, "SECOND CHANCE IS AUTOMATIC!");
    return false;
  }

  if (!o) {
    say(p, "NO TARGET");
    return false;
  }

  if (
    p.energy < 100 ||
    p.ucd > 0 ||
    p.frozen > 0 ||
    p.dead ||
    G.over ||
    G.paused
  ) {
    return false;
  }

  return true;
}

// =====================================
// 7. CONSUME ULTIMATE
// =====================================

export function consumeUltimate(p, config) {
  if (!p || !config) return;

  p.energy = 0;
  p.ucd = config.cooldown;
}

// =====================================
// 8. ULTIMATE CARD
// =====================================

export function showUltimateCard(p, ultId) {
  const visual = ULT_VISUALS[ultId];
  const info = ULT_CARD_INFO[ultId];

  if (!visual || !info) return;

  showSkillCard(
    p,
    info.name,
    info.description,
    "ULTIMATE",
    visual.icon,
    visual.color,
  );
}
