/** @format */

import { hits, rotate } from "../rules.js";
import { G, io, beep } from "./state.js";
import { spawn } from "./player.js";
import { lockPiece } from "./board.js";

export function hold(p) {
  if (p.held || p.frozen > 0 || p.jam > 0) return;

  const t = p.cur.t;
  const h = p.hold;

  p.hold = t;
  spawn(p, h == null ? undefined : h);
  p.held = true;

  beep(300);
}

export function move(p, dx, dy) {
  if (p.frozen > 0) return false;

  const c = p.cur;

  if (hits(p.b, c.t, c.r, c.x + dx, c.y + dy)) {
    return false;
  }

  c.x += dx;
  c.y += dy;

  p.spun = false;
  reset(p);

  if (dx && p == G.me) {
    io.fx("move");
  }

  return true;
}

export function turn(p, d) {
  if (p.frozen > 0) return;

  const n = rotate(p.b, p.cur, d);

  if (n) {
    p.cur = n;
    p.spun = true;
    reset(p);

    if (p == G.me) {
      io.fx("rotate");
    }
  }
}

export function reset(p) {
  if (p.lock && p.resets < 15) {
    p.lock = 0;
    p.resets++;
  }
}

export function drop(p) {
  if (p.frozen > 0) return;

  let n = 0;
  const c = p.cur;

  while (!hits(p.b, c.t, c.r, c.x, c.y + 1)) {
    c.y++;
    n++;
  }

  if (n) p.spun = false;

  p.score += n * 2;

  if (p == G.me) {
    io.fx("harddrop");
  }

  lockPiece(p);
}
