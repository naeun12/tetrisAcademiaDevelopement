/** @format */

import { G, io } from "../../../state.js";
import { say } from "../../../board.js";
import { DEFLECT_CONFIG } from "../../config.js";
import { showSkillCard } from "../../helpers.js";

// =====================================
// TINY - SKILL DEFLECT
// =====================================

function cleanseEffects(p) {
  // Remove active enemy skill effects
  p.frozen = 0;
  p.blackout = 0;
  p.earthquake = 0;
  p.jam = 0;
}

export function block(p) {
  if (G.mode === "sprint") return;

  if (!p || p.ch !== 1 || G.over || G.paused || p.dead || p.bcd > 0) {
    return;
  }

  // Remove existing negative effects first
  cleanseEffects(p);

  // Activate Deflect
  p.block = DEFLECT_CONFIG.duration;
  p.bcd = DEFLECT_CONFIG.cooldown;

  say(p, "SKILL DEFLECT!");

  showSkillCard(
    p,
    "Skill Deflect",
    `Removes active enemy effects and cancels incoming enemy skills for ${
      DEFLECT_CONFIG.duration / 1000
    } seconds.`,
    "DEFENSE",
    "🛡️",
    "defense",
  );

  io.fx("blockOn", p);
  io.announce(p, "block");
}
