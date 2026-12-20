/** @format */

import { CH } from "../../characters.js";

// =====================================
// ULTIMATE GAMEPLAY CONFIGURATION
// =====================================

export const ULT_CONFIG = {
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
// TINY SKILL DEFLECT CONFIGURATION
// =====================================

export const DEFLECT_CONFIG = {
  duration: (CH[1].pDuration || 2.5) * 1000,
  cooldown: (CH[1].pCooldown || 30) * 1000,
};

// =====================================
// UNIVERSAL SKILL VISUALS
// =====================================

export const SKILL_VISUALS = {
  "Line Strike": {
    icon: "⚔️",
    color: "attack",
  },

  "Hold Lock": {
    icon: "🔒",
    color: "attack",
  },

  "Damage Shield": {
    icon: "🛡️",
    color: "defense",
  },

  "Board Undo": {
    icon: "↩️",
    color: "utility",
  },

  "Double Damage": {
    icon: "⚡",
    color: "attack",
  },
};

// =====================================
// ULTIMATE VISUALS
// =====================================

export const ULT_VISUALS = {
  frozen: {
    icon: "❄️",
    color: "ice",
  },

  swap: {
    icon: "🔄",
    color: "utility",
  },

  blackout: {
    icon: "🌑",
    color: "dark",
  },

  earthquake: {
    icon: "🌋",
    color: "attack",
  },
};

// =====================================
// ULTIMATE CARD INFORMATION
// =====================================

export const ULT_CARD_INFO = {
  frozen: {
    name: "Frozen",
    description: "Freezes the opponent's board temporarily.",
  },

  swap: {
    name: "Swap Board",
    description: "Swaps your board with the opponent's board.",
  },

  blackout: {
    name: "Blackout",
    description: "Darkens the opponent's board temporarily.",
  },

  earthquake: {
    name: "Earthquake",
    description: "Makes the opponent's board spin and shake wildly.",
  },
};
