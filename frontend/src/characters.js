/**
 * Universal skill pool: any character can equip any two. [name, effect, cooldown seconds]
 *
 * @format
 */

export const SKILLS = [
  ["Line Strike", "Sends +5 garbage lines to the opponent", 10],
  ["Hold Lock", "Disables opponent's Hold for 3 seconds", 15],
  ["Damage Shield", "Blocks incoming damage for 5 seconds", 20],
  ["Board Undo", "Reverts your board before your last piece placement", 20],
  ["Double Damage", "Doubles damage for your next 10 attacks", 20],
  // ["Rock Barrage", "4 rocks, 3 damage each", 8],
  // ["Heavy Boulder", "1 boulder, 22 damage", 18],
  // [
  //   "Rock Shield",
  //   "Absorbs 25 skill damage for 10s; Tiny also has a separate Block",
  //   16,
  // ],
  // ["Stone Barrier", "Halves incoming garbage for 8s", 20],
  // ["Rock Storm", "8 rapid rocks, 2 damage each", 11],
  // ["Quick Strike", "1 fast stone, 9 damage", 6],
  // ["Ice Shard", "1 shard, 10 damage", 9],
  // ["Hold Jam", "Opponent cannot hold for 5s", 18],
];
export const ULTIMATES = [
  {
    id: "frozen",
    name: "Frozen",
    description: "Freezes the opponent's board.",
    cooldown: 20,
  },
  {
    id: "swap",
    name: "Swap Board",
    description: "Swaps boards with the opponent.",
    cooldown: 30,
  },
];
export const CH = [
  {
    n: "Chuknak",
    role: "Attack",
    c: "#ff5d73",
    art: "",
    d: "A relentless duelist who turns momentum into pressure.",
    p: [
      "Stack Strike",
      "Each qualifying spin adds exactly 1 stack. Press your Stack Strike Attack key to deal damage equal to the stack; shields and reductions do not apply. Only releasing resets it",
    ],
    u: ["Meteor Crash", "6 meteors of 6 damage and 4 garbage rows"],
  },
  {
    n: "Tiny",
    role: "Defense",
    c: "#4d8dff",
    art: "",
    d: "A patient warden who outlasts the storm.",
    p: [
      "Stone Endurance",
      "Takes 20% less skill damage; defending adds energy",
    ],
    u: [
      "Titan Fortress",
      "Erases queued garbage; 10s immunity to skill damage, half garbage",
    ],
  },
  {
    n: "Lucky",
    role: "Speed",
    c: "#35e0c2",
    art: "",
    d: "A quicksilver runner who rewards fast hands.",
    p: ["Rapid Momentum", "Clears add extra energy; 20% shorter move delay"],
    u: [
      "Sonic Overdrive",
      "10s of instant movement, slow gravity, faster cooldowns, +1 garbage",
    ],
  },
  {
    n: "Daomingsi",
    role: "Control",
    c: "#b58cff",
    d: "A patient tactician who controls the pace of a fight.",
    p: ["Cold Focus", "Spins and four-line clears add 8 energy"],
    u: [
      "Board Freeze",
      "Freezes the opposing board for exactly 3s; 20s cooldown",
    ],
  },
];
/* Surge: 1 qualifying spin = 1 stack, 1 stack = 1 damage. b2bBonus stays 0 unless you choose otherwise. */
export const SURGE = {
  perSpin: 1,
  b2bBonus: 0,
  botAt: { Easy: 2, Normal: 4, Hard: 6, Expert: 9 },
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
