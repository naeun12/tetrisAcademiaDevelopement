/** @format */

import { CH, BOTS } from "../characters.js";
import { empty } from "../rules.js";

import { S, keys, io, G, setG, save } from "./state.js";

import { player, spawn } from "./player.js";
import { hold, move, turn, drop } from "./movement.js";
import { skill, block } from "./skills/index.js";
import { surge } from "./combat.js";
import { update } from "./update.js";

// Re-export public game state and controls
export { S, keys, io, G, setG, save };

export { isActionDown } from "./state.js";

function normalizeDifficulty() {
  const value = String(S.diff || "Normal").toLowerCase();

  const difficulty = {
    easy: "Easy",
    normal: "Normal",
    hard: "Hard",
    expert: "Expert",
  };

  S.diff = difficulty[value] || "Normal";
}

export function start(mode, next) {
  const prev = next ? G : null;

  // Ensure difficulty matches BOTS, BX and SURGE keys
  normalizeDifficulty();

  for (const k in keys) {
    keys[k] = 0;
  }

  const g = {
    mode,
    disp: { pps: 0, apm: 0, stack: 0 },
    pr: [],
    fx: [],
    think: 0,
    t: 0,
    shake: 0,
    flash: 0,
    wave: 1,
    next: 5000,
    das: 0,
    arr: 0,
    over: "",
    paused: false,
  };

  setG(g);

  // PLAYER
  // 40 Lines uses a fixed neutral setup: no character choice, skills or ultimate.
  const sprint = mode === "sprint";
  const ch = sprint ? 0 : S.ch;

  g.me = sprint
    ? player("Player", "#35e0c2", ch)
    : player(CH[ch].n, CH[ch].c, ch);

  g.me.order = sprint ? [] : [...(S.skills || [])];
  g.me.ult = sprint ? null : S.ult;

  // SECOND CHANCE: enabled only if selected
  g.me.extraLife = !sprint && g.me.ult === "secondChance";

  // OPPONENT
  g.foe = mode === "bot" ? player(CH[S.foe].n, CH[S.foe].c, S.foe) : null;

  if (g.foe) {
    const botConfig = BOTS[S.diff];

    if (!botConfig) {
      throw new Error(`Invalid bot difficulty: ${S.diff}`);
    }

    g.foe.bot = botConfig;
    g.foe.order = [...(S.foeSkills || [])];
    g.foe.ult = S.foeUlt;

    // AI SECOND CHANCE: enabled only if selected
    g.foe.extraLife = g.foe.ult === "secondChance";
  }

  g.wins = prev ? prev.wins : [0, 0];
  g.prior = prev ? prev.prior + prev.t : 0;
  g.round = prev ? prev.round + 1 : 1;
}

export function tick(dt) {
  if (!G || G.paused || G.over) return;

  if (G.shake > 0) G.shake -= dt;
  if (G.swap > 0) G.swap -= dt;

  update(dt);

  if (G.over) {
    const i = G.over === "VICTORY" || G.over === "COMPLETE" ? 0 : 1;

    if (G.foe) {
      G.wins[i]++;
      G.matchOver = G.wins[i] >= S.ft;

      if (!G.matchOver) {
        G.over = i ? "ROUND LOST" : "ROUND WON";
      }
    } else {
      G.matchOver = true;
    }

    if (G.matchOver) {
      io.announce(G.me, i ? "defeat" : "victory");
      io.fx(i ? "defeat" : "victory");
    }
  }
}

export function input(a) {
  if (!G || G.paused || G.over) return;

  const p = G.me;

  // No skills, ultimates, Surge or Block in 40 Lines (keyboard, touch and AI paths all end here).
  if (
    G.mode === "sprint" &&
    ["s1", "s2", "ult", "surge", "block"].includes(a)
  ) {
    return;
  }

  if (a === "left" || a === "right") {
    G.das = G.arr = 0;
    move(p, a === "left" ? -1 : 1, 0);
  } else if (a === "cw") {
    turn(p, 1);
  } else if (a === "ccw") {
    turn(p, -1);
  } else if (a === "r180") {
    turn(p, 2);
  } else if (a === "hard") {
    drop(p);
  } else if (a === "hold") {
    hold(p);
  } else if (a === "s1") {
    skill(p, 0);
  } else if (a === "s2") {
    skill(p, 1);
  } else if (a === "ult") {
    skill(p, 2);
  } else if (a === "surge") {
    surge(p);
  } else if (a === "block") {
    block(p);
  } else if (a === "doubleDamage") {
    skill(p, 4);
  }
}

export function drill() {
  if (!G || !G.me) return;

  const p = G.me;

  const row = (f) => Array.from({ length: 10 }, (_, x) => (f(x) ? 0 : 8));

  p.b = empty();

  p.b[21] = row((x) => x === 4 || x === 5);
  p.b[22] = row((x) => x > 2 && x < 6);
  p.b[23] = row((x) => x === 4);

  spawn(p, 2);
}
