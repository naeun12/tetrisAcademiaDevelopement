/** @format */

import { api } from "./api.js";
export const BOARDS = [
  ["Global", "/leaderboard/global.php?category=rating", "Rating"],
  ["Weekly", "/leaderboard/weekly.php", "Points this week"],
  ["Monthly", "/leaderboard/monthly.php", "Points this month"],
  ["All-Time", "/leaderboard/all-time.php?category=peak", "Peak rating"],
  ["Highest Score", "/leaderboard/global.php?category=score", "Score"],
  ["Most Wins", "/leaderboard/global.php?category=wins", "Wins"],
  [
    "Highest Win Rate",
    "/leaderboard/global.php?category=winrate",
    "Win rate % (5+ matches)",
  ],
  ["Highest Combo", "/leaderboard/global.php?category=combo", "Combo"],
  [
    "Highest Tetris Count",
    "/leaderboard/global.php?category=tetris",
    "Tetris clears",
  ],
];
export const load = (path) => api(path, { auth: false }).then((r) => r.entries);
