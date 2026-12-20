/** @format */

// /** @format */

// export const ULTIMATES = {
//   frozen: [
//     "Frozen",
//     "Freezes the opponent’s board for 3 seconds. They cannot move or control pieces. 20s cooldown.",
//     "/skills/ultimate/FrozenBoard.png",
//   ],

//   swap: [
//     "Swap Board",
//     "Trades your stack with your opponent’s. Both falling pieces restart at the top. 30s cooldown.",
//     "/skills/ultimate/SwapBoard.png",
//   ],

//   blackout: [
//     "Blackout",
//     "Blacks out the opponent’s entire board for 4 seconds. 30s cooldown.",
//     "/skills/ultimate/ShadowBoard.png",
//   ],

//   earthquake: [
//     "Earthquake",
//     "Shakes the opponent's board for 4 seconds. 30s cooldown.",
//     "/skills/ultimate/EarthQuake.png",
//   ],

//   // secondChance: [
//   //   "Second Chance",
//   //   "Automatically revives you once when you top out. Clears your board and preserves your score and progress.",
//   //   "/skills/ultimate/Revival.png",
//   // ],
// };

/** @format */

const BASE = import.meta.env.BASE_URL;

export const ULTIMATES = {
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
