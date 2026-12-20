/** @format */

import { empty, hits } from "../rules.js";
import { R, G } from "./state.js";

export const height = (b) => {
  const i = b.findIndex((r) => r.some((v) => v));
  return i < 0 ? 0 : 24 - i;
};

export function refill(p) {
  while (p.q.length < 7) {
    const bag = [0, 1, 2, 3, 4, 5, 6];

    while (bag.length) {
      p.q.push(bag.splice((R() * bag.length) | 0, 1)[0]);
    }
  }
}

export function player(name, color, ch, bot = null) {
  const p = {
    name,
    color,
    ch,
    b: empty(),
    undoBoard: null,
    undoUsed: false,
    q: [],
    hold: null,
    combo: -1,
    b2b: false,
    score: 0,
    hp: 100,
    pend: [],
    sent: 0,
    got: 0,
    lines: 0,
    cd: [0, 0, 0],
    act: 0,
    guard: 0,
    shield: 0,
    shieldT: 0,
    immune: 0,
    energy: 0,
    stack: 0,
    surgeT: 0,
    chain: -1,
    best: 0,
    atk: 0,
    times: [],
    hpDealt: 0,
    block: 0,
    bcd: 0,
    doubleDamageT: 0,
    doubleDamageCD: 0,
    frozen: 0,
    blackout: 0,
    earthquake: 0,
    jam: 0,
    ucd: 0,
    pop: 0,
    brk: 0,
    msg: "",
    msgT: 0,
    extraLife: false,
  };

  refill(p);
  spawn(p);

  return p;
}

export function spawn(p, t) {
  if (t == null) {
    t = p.q.shift();
    refill(p);
    p.held = false;
  }

  p.cur = {
    t,
    r: 0,
    x: t == 1 ? 4 : 3,
    y: 3,
  };

  p.spun = false;
  p.lock = 0;
  p.resets = 0;
  p.fall = 0;
  p.plan = null;

  if (hits(p.b, t, 0, p.cur.x, 3)) {
    topout(p);
  }
}

export function topout(p) {
  if (G && G.mode == "practice") {
    p.b = empty();
    p.pend = [];
    return false;
  }

  // SECOND CHANCE: revive once
  if (p.extraLife) {
    p.extraLife = false;
    p.dead = false;

    // Clear the entire board and incoming garbage
    p.b = empty();
    p.pend = [];

    p.undoBoard = null;
    p.undoUsed = false;

    p.combo = -1;
    p.b2b = false;
    p.chain = -1;

    // Preserve score, lines, energy, HP and match progress
    p.cur = null;

    p.msg = "SECOND CHANCE!";
    p.msgT = 2500;

    // Immediately create a fresh falling piece
    spawn(p);

    return true;
  }

  p.dead = true;
  return false;
}
