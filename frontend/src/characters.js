/** @format */

// /**
//  * Universal skill pool: any character can equip any two.
//  *
//  * Format: [name, effect, cooldown seconds, duration seconds]
//  *
//  * @format
//  */

// export const SKILLS = [
//   ["Line Strike", "Sends +5 garbage lines to the opponent", 10, 0],
//   ["Hold Lock", "Disables opponent's Hold for 3 seconds", 15, 3],
//   ["Damage Shield", "Blocks incoming damage for 5 seconds", 20, 5],
//   ["Board Undo", "Reverts your board before your last piece placement", 20, 0],
// ];

// export const ULTIMATES = [
//   {
//     id: "frozen",
//     name: "Frozen",
//     description: "Freezes the opponent's board.",
//     cooldown: 20,
//     duration: 3,
//   },
//   {
//     id: "swap",
//     name: "Swap Board",
//     description: "Swaps boards with the opponent.",
//     cooldown: 30,
//     duration: 0.9,
//   },
//   {
//     id: "blackout",
//     name: "Blackout",
//     description: "Darkens the opponent's board temporarily.",
//     cooldown: 30,
//     duration: 4,
//   },
//   {
//     id: "earthquake",
//     name: "Earthquake",
//     description: "Shakes the opponent's board temporarily.",
//     cooldown: 30,
//     duration: 4,
//   },
// ];

// export const CH = [
//   {
//     n: "Chuknak",
//     role: "Attack",
//     c: "#ff5d73",
//     art: "/character/Chuknak.jpeg",
//     d: "A relentless duelist who turns momentum into pressure.",
//     p: [
//       "Surge",
//       "Each qualifying spin adds exactly 1 stack. Press your Stack Strike Attack key to deal damage equal to the stack; shields and reductions do not apply. Only releasing resets it",
//     ],
//     u: ["Meteor Crash", "6 meteors of 6 damage and 4 garbage rows"],
//   },
//   {
//     n: "Tiny",
//     role: "Defense",
//     c: "#4d8dff",
//     art: "/character/Tiny.jpeg",
//     d: "A resilient guardian who turns enemy skills against them.",
//     p: ["Skill Deflect", "Cancels incoming enemy skills for 2.5 seconds."],
//     pDuration: 60,
//     pCooldown: 30,
//     u: [
//       "Titan Fortress",
//       "Erases queued garbage; 10s immunity to skill damage, half garbage",
//     ],
//   },
//   {
//     n: "Daomingsi",
//     role: "Attack",
//     c: "#b36bff",
//     art: "/character/Daomingsi.jpeg",
//     d: "A powerful fighter who amplifies every attack.",
//     p: ["Double Damage", "Doubles all outgoing attack damage for 10 seconds."],
//     pDuration: 10,
//     u: ["Titan Breaker", "Deals massive damage to the opponent."],
//   },
// ];

// /* Surge: 1 qualifying spin = 1 stack, 1 stack = 1 damage. */
// export const SURGE = {
//   perSpin: 1,
//   b2bBonus: 0,
//   botAt: { Easy: 2, Normal: 4, Hard: 6, Expert: 9 },
// };

// export const BX = {
//   Easy: [2, 4500, 0.5],
//   Normal: [1, 3000, 0.7],
//   Hard: [0, 1800, 0.9],
//   Expert: [2, 800, 1],
// };

// export const BOTS = {
//   Easy: {
//     n: "Pebble",
//     pps: 0.6,
//     noise: 9,
//     w: { a: 0.3, l: 2, s: 0, well: 0, t: 0 },
//     style: "clears whatever it can",
//   },
//   Normal: {
//     n: "Marlo",
//     pps: 1,
//     noise: 2,
//     w: { a: 1.5, l: 0.5, s: 1, well: 0.2, t: 0 },
//     style: "steady and balanced",
//   },
//   Hard: {
//     n: "Nyx",
//     pps: 1.5,
//     noise: 0.4,
//     w: { a: 3, l: 0, s: 5, well: 1, t: 0.5 },
//     style: "stacks for four-line strikes",
//   },
//   Expert: {
//     n: "Oracle",
//     pps: 2.1,
//     noise: 0,
//     w: { a: 4, l: 0, s: 4, well: 0.5, t: 4 },
//     deep: 1,
//     style: "hunts spins and plans ahead",
//   },
// };

/**
 * Universal skill pool: any character can equip any two.
 *
 * Format: [name, effect, cooldown seconds, duration seconds]
 *
 * @format
 */

const BASE = import.meta.env.BASE_URL;

export const SKILLS = [
  ["Line Strike", "Sends +5 garbage lines to the opponent", 10, 0],
  ["Hold Lock", "Disables opponent's Hold for 3 seconds", 15, 3],
  ["Damage Shield", "Blocks incoming damage for 5 seconds", 20, 5],
  ["Board Undo", "Reverts your board before your last piece placement", 20, 0],
];

export const ULTIMATES = [
  {
    id: "frozen",
    name: "Frozen",
    description: "Freezes the opponent's board.",
    cooldown: 20,
    duration: 3,
  },
  {
    id: "swap",
    name: "Swap Board",
    description: "Swaps boards with the opponent.",
    cooldown: 30,
    duration: 0.9,
  },
  {
    id: "blackout",
    name: "Blackout",
    description: "Darkens the opponent's board temporarily.",
    cooldown: 30,
    duration: 4,
  },
  {
    id: "earthquake",
    name: "Earthquake",
    description: "Shakes the opponent's board temporarily.",
    cooldown: 30,
    duration: 4,
  },
];

export const CH = [
  {
    n: "Chuknak",
    role: "Attack",
    c: "#ff5d73",
    art: `${BASE}character/Chuknak.jpeg`,
    d: "A relentless duelist who turns momentum into pressure.",
    p: [
      "Surge",
      "Each qualifying spin adds exactly 1 stack. Press your Stack Strike Attack key to deal damage equal to the stack; shields and reductions do not apply. Only releasing resets it",
    ],
    u: ["Meteor Crash", "6 meteors of 6 damage and 4 garbage rows"],
  },
  {
    n: "Tiny",
    role: "Defense",
    c: "#4d8dff",
    art: `${BASE}character/Tiny.jpeg`,
    d: "A resilient guardian who turns enemy skills against them.",
    p: ["Skill Deflect", "Cancels incoming enemy skills for 2.5 seconds."],
    pDuration: 60,
    pCooldown: 30,
    u: [
      "Titan Fortress",
      "Erases queued garbage; 10s immunity to skill damage, half garbage",
    ],
  },
  {
    n: "Daomingsi",
    role: "Attack",
    c: "#b36bff",
    art: `${BASE}character/Daomingsi.jpeg`,
    d: "A powerful fighter who amplifies every attack.",
    p: ["Double Damage", "Doubles all outgoing attack damage for 10 seconds."],
    pDuration: 10,
    u: ["Titan Breaker", "Deals massive damage to the opponent."],
  },
];

/* Surge: 1 qualifying spin = 1 stack, 1 stack = 1 damage. */
export const SURGE = {
  perSpin: 1,
  b2bBonus: 0,
  botAt: {
    Easy: 2,
    Normal: 4,
    Hard: 6,
    Expert: 9,
  },
};

export const BX = {
  Easy: [2, 4500, 0.5],
  Normal: [1, 3000, 0.7],
  Hard: [0, 1800, 0.9],
  Expert: [2, 800, 1],
};

export const BOTS = {
  Easy: {
    n: "Pebble",
    pps: 0.6,
    noise: 9,
    w: { a: 0.3, l: 2, s: 0, well: 0, t: 0 },
    style: "clears whatever it can",
  },
  Normal: {
    n: "Marlo",
    pps: 1,
    noise: 2,
    w: { a: 1.5, l: 0.5, s: 1, well: 0.2, t: 0 },
    style: "steady and balanced",
  },
  Hard: {
    n: "Nyx",
    pps: 1.5,
    noise: 0.4,
    w: { a: 3, l: 0, s: 5, well: 1, t: 0.5 },
    style: "stacks for four-line strikes",
  },
  Expert: {
    n: "Oracle",
    pps: 2.1,
    noise: 0,
    w: { a: 4, l: 0, s: 4, well: 0.5, t: 4 },
    deep: 1,
    style: "hunts spins and plans ahead",
  },
};

/**
 * Ultimate skill definitions with GitHub Pages-compatible image paths.
 */
export const ULTIMATE_SKILL_IMAGES = {
  frozen: [
    "Frozen",
    "Freezes the opponent’s board for 3 seconds. They cannot move or control pieces. 20s cooldown.",
    `${BASE}skills/ultimate/FrozenBoard.png`,
  ],

  swap: [
    "Swap Board",
    "Trades your stack with your opponent’s. Both falling pieces restart at the top. 30s cooldown.",
    `${BASE}skills/ultimate/SwapBoard.png`,
  ],

  blackout: [
    "Blackout",
    "Blacks out the opponent’s entire board for 4 seconds. 30s cooldown.",
    `${BASE}skills/ultimate/ShadowBoard.png`,
  ],

  earthquake: [
    "Earthquake",
    "Shakes the opponent's board for 4 seconds. 30s cooldown.",
    `${BASE}skills/ultimate/EarthQuake.png`,
  ],

  // secondChance: [
  //   "Second Chance",
  //   "Automatically revives you once when you top out. Clears your board and preserves your score and progress.",
  //   `${BASE}skills/ultimate/Revival.png`,
  // ],
};
