/** @format */

import { SKILLS } from "../characters.js";
import { G, S, io } from "./state.js";
import { say } from "./board.js";
import { spawn } from "./player.js";
import { attack } from "./combat.js";
import { ULTIMATES } from "../data/ultimate.js";

// ULTIMATE GAMEPLAY CONFIGURATION
const ULT_CONFIG = {
  frozen: {
    duration: 3000,
    cooldown: 20000,
  },

  swap: {
    duration: 900,
    cooldown: 30000,
  },

  blackout: {
    duration: 4000,
    cooldown: 30000,
  },

  earthquake: {
    duration: 4000,
    cooldown: 30000,
  },
};

// =====================================
// SKILL CARD VISUALS
// =====================================

const SKILL_VISUALS = {
  0: ["ATTACK", "⚔️", "attack"],
  1: ["CONTROL", "🔒", "control"],
  2: ["DEFENSE", "🛡️", "defense"],
  3: ["UTILITY", "⏪", "utility"],
  4: ["POWER", "🔥", "power"],
};

const ULT_VISUALS = {
  frozen: ["ULTIMATE", "❄️", "ice"],
  swap: ["ULTIMATE", "🔄", "utility"],
  blackout: ["ULTIMATE", "🌑", "dark"],
  earthquake: ["ULTIMATE", "🌋", "earth"],
};

const ULT_CARD_INFO = {
  frozen: ["Frozen", "Freezes the opponent's board."],
  swap: ["Swap Board", "Swaps boards with your opponent."],
  blackout: ["Blackout", "Blacks out the opponent's board."],
  earthquake: ["Earthquake", "Shakes the opponent's board."],
};

// DISPLAY SKILL CARD
function showSkillCard(p, title, description, category, icon, color) {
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
// BLOCK
// =====================================

export function block(p) {
  if (!p || p.ch != 1 || G.over || G.paused || p.dead || p.bcd > 0) return;

  p.block = 2500;
  p.bcd = 12000;

  say(p, "BLOCK");

  showSkillCard(
    p,
    "Stone Block",
    "Blocks incoming damage for a short time.",
    "DEFENSE",
    "🛡️",
    "defense",
  );

  io.fx("blockOn", p);
  io.announce(p, "block");
}

// =====================================
// SKILL ACTIVATION
// =====================================

export function skill(p, i) {
  if (!p || G.over || G.paused || p.dead) return;

  // =====================================
  // NORMAL SKILLS
  // =====================================

  if (i < 2) {
    if (p.cd[i] > 0) return;

    const k = p.order[i];
    const o = p == G.me ? G.foe : G.me;

    if (k === 3) {
      if (!p.undoBoard || p.undoUsed) {
        say(p, "NO BOARD TO UNDO!");
        return;
      }

      p.b = p.undoBoard.map((row) => [...row]);
      p.undoUsed = true;
      p.plan = null;

      say(p, "BOARD RESTORED!");
    } else if (k === 4) {
      p.doubleDamage = 10;
      say(p, "DOUBLE DAMAGE ACTIVATED!");
    } else {
      if (!o) {
        say(p, "NO TARGET");
        return;
      }

      if (k === 0) {
        attack(p, o, 5);
      } else if (k === 1) {
        o.jam = 3000;
      } else if (k === 2) {
        p.shieldT = 5000;
        say(p, "DAMAGE SHIELD!");
      } else {
        return;
      }
    }

    p.cd[i] = SKILLS[k][2] * 1000;

    say(p, SKILLS[k][0]);

    // SHOW NORMAL SKILL CARD
    const visual = SKILL_VISUALS[k];

    if (visual) {
      showSkillCard(
        p,
        SKILLS[k][0],
        SKILLS[k][1],
        visual[0],
        visual[1],
        visual[2],
      );
    }

    io.fx("skill", p);
    io.announce(p, "skill");

    return;
  }

  // =====================================
  // ULTIMATES
  // =====================================

  const o = p == G.me ? G.foe : G.me;
  const ultId = p.ult;

  const ult = ULTIMATES[ultId];
  const config = ULT_CONFIG[ultId];

  // Second Chance activates automatically on topout.
  if (ultId === "secondChance") {
    say(p, "SECOND CHANCE IS AUTOMATIC!");
    return;
  }

  if (!ult || !config) {
    say(p, "ULTIMATE NOT FOUND!");
    return;
  }

  if (!o) {
    say(p, "NO TARGET");
    return;
  }

  if (p.energy < 100) return;

  if (p.ucd > 0 || o.frozen > 0 || p.frozen > 0) return;

  // Consume energy after validation.
  p.energy = 0;
  p.ucd = config.cooldown;

  // =====================================
  // FROZEN
  // =====================================

  if (ultId === "frozen") {
    o.frozen = config.duration;

    say(p, "FROZEN!");

    io.fx("ult", p);
    io.fx("freeze", p);
    io.announce(p, "ult");
    io.announce(p, "frozen");

    // =====================================
    // SWAP BOARD
    // =====================================
  } else if (ultId === "swap") {
    [p.b, o.b] = [o.b, p.b];

    for (const q of [p, o]) {
      const held = q.held;

      q.plan = null;

      spawn(q, q.cur.t);

      q.held = held;

      say(q, "BOARDS SWAPPED!");
    }

    G.swap = config.duration;

    io.fx("ult", p);
    io.fx("swap", p);
    io.announce(p, "ult");
    io.announce(p, "swap");

    // =====================================
    // BLACKOUT
    // =====================================
  } else if (ultId === "blackout") {
    o.blackout = config.duration;

    say(p, "BLACKOUT!");

    io.fx("ult", p);
    io.announce(p, "ult");

    // =====================================
    // EARTHQUAKE
    // =====================================
  } else if (ultId === "earthquake") {
    o.earthquake = config.duration;

    say(p, "EARTHQUAKE!");

    io.fx("ult", p);
    io.announce(p, "ult");
  }

  // SHOW ULTIMATE CARD
  const visual = ULT_VISUALS[ultId];
  const cardInfo = ULT_CARD_INFO[ultId];

  if (visual && cardInfo) {
    showSkillCard(p, cardInfo[0], cardInfo[1], visual[0], visual[1], visual[2]);
  }

  if (S.shake) {
    G.shake = 400;
  }
}
