/** @format */

import { SH, hits, rotate, place, damage } from "../rules.js";
import { G, R } from "./state.js";
import { height, spawn, topout } from "./player.js";
import { hold, move, turn, drop } from "./movement.js";
import { block, skill } from "./skills/index.js";
import { surge } from "./combat.js";

export function search(b, start) {
  const seen = new Set();
  const out = new Map();
  const Q = [{ ...start, s: false, path: "" }];

  const push = (n, s, op, from) => {
    const k = ((n.y * 14 + n.x + 2) * 4 + n.r) * 2 + s;

    if (!seen.has(k)) {
      seen.add(k);

      Q.push({
        t: n.t,
        r: n.r,
        x: n.x,
        y: n.y,
        k: n.k,
        s,
        path: from.path + op,
      });
    }
  };

  for (let i = 0; i < Q.length; i++) {
    const c = Q[i];

    for (const [op, dx, dy] of [
      ["L", -1, 0],
      ["R", 1, 0],
      ["D", 0, 1],
    ]) {
      if (!hits(b, c.t, c.r, c.x + dx, c.y + dy)) {
        push({ ...c, x: c.x + dx, y: c.y + dy }, false, op, c);
      }
    }

    for (const [op, d] of [
      ["C", 1],
      ["Z", -1],
      ["A", 2],
    ]) {
      const n = rotate(b, c, d);
      if (n) push(n, true, op, c);
    }

    let y = c.y;

    while (!hits(b, c.t, c.r, c.x, y + 1)) {
      y++;
    }

    const s = y == c.y && c.s;

    const k =
      SH[c.t][c.r]
        .map(([a, d]) => (y + d) * 10 + c.x + a)
        .sort()
        .join() + s;

    if (!out.has(k)) {
      out.set(k, {
        piece: { t: c.t, r: c.r, x: c.x, y },
        spun: s,
        path: c.path,
      });
    }
  }

  return [...out.values()];
}

export function evaluate(res, t, p, w, combo, b2b) {
  const b = res.b;

  let agg = 0;
  let holes = 0;
  let bump = 0;
  let max = 0;
  let prev = null;
  let slot = 0;

  for (let x = 0; x < 10; x++) {
    let h = 0;

    for (let y = 0; y < 24; y++) {
      if (b[y][x]) {
        if (!h) h = 24 - y;
      } else if (h) {
        holes++;
      }
    }

    agg += h;
    max = Math.max(max, h);

    if (prev != null) {
      bump += Math.abs(h - prev);
    }

    prev = h;
  }

  if (w.t) {
    for (let y = 5; y < 23; y++) {
      for (let x = 1; x < 9; x++) {
        if (
          !b[y][x] &&
          !b[y][x - 1] &&
          !b[y][x + 1] &&
          !b[y + 1][x] &&
          b[y + 1][x - 1] &&
          b[y + 1][x + 1] &&
          !b[y - 1][x - 1] != !b[y - 1][x + 1]
        ) {
          slot = 1;
        }
      }
    }
  }

  const d = damage(res, t, combo + 1, b2b);

  let v =
    -0.5 * agg -
    4.5 * holes -
    0.3 * bump -
    Math.max(0, max - 11) * 3 +
    d * w.a +
    res.lines * w.l +
    slot * w.t -
    b.reduce((n, q) => n + !!q[9], 0) * w.well * (max < 12);

  if (res.lines && d < 2 && max < 10) v -= w.s;

  if (p.ch == 0 && res.lines && max < 13) {
    v += res.spin ? 10 : res.lines == 4 ? 4 : -2;
  }

  if (res.out) v -= 999;

  return v;
}

export function think(p) {
  const w = p.bot.w;
  const opts = [];

  const h = p.hold ?? p.q[0];

  for (const [start, useHold] of [
    [p.cur, 0],
    [{ t: h, r: 0, x: h == 1 ? 4 : 3, y: 3 }, 1],
  ]) {
    if (useHold && (p.held || p.jam > 0 || hits(p.b, h, 0, start.x, 3))) {
      continue;
    }

    for (const m of search(p.b, start)) {
      const res = place(p.b, m.piece, m.spun);

      opts.push({
        ...m,
        res,
        useHold,
        v: evaluate(res, start.t, p, w, p.combo, p.b2b) + R() * p.bot.noise,
      });
    }
  }

  opts.sort((a, b) => b.v - a.v);

  if (p.bot.deep) {
    const top = opts.slice(0, 5);

    for (const o of top) {
      const t = o.useHold && p.hold == null ? p.q[1] : p.q[0];

      o.v2 =
        o.v * 0.4 +
        Math.max(
          -999,
          ...search(o.res.b, {
            t,
            r: 0,
            x: t == 1 ? 4 : 3,
            y: 3,
          }).map((m) =>
            evaluate(
              place(o.res.b, m.piece, m.spun),
              t,
              p,
              w,
              o.res.lines ? p.combo + 1 : -1,
              o.res.spin || o.res.lines == 4,
            ),
          ),
        );
    }

    top.sort((a, b) => b.v2 - a.v2);

    return top[0];
  }

  return opts[0];
}

export function botStep(p, dt) {
  if (!p.plan) {
    const o = think(p);

    if (!o) return topout(p);

    if (o.useHold) hold(p);
    if (p.dead) return;

    p.plan = o.path.split("");
    p.every = 1000 / p.bot.pps / (p.plan.length + 1);
    p.wait = 0;
  }

  p.wait += dt;

  while (p.wait >= p.every && p.plan) {
    p.wait -= p.every;

    const op = p.plan.shift();

    if (!op) {
      drop(p);
      return;
    }

    if (op == "L") move(p, -1, 0);
    else if (op == "R") move(p, 1, 0);
    else if (op == "D") move(p, 0, 1);
    else turn(p, op == "C" ? 1 : op == "A" ? 2 : -1);
  }
}
