/** @format */

import { TYPES, place, damage } from "../rules.js";
import { S, G, R, bx, io, play } from "./state.js";
import { spawn, topout } from "./player.js";
import { attack } from "./combat.js";

export function say(p, m) {
  p.msg = m;
  p.msgT = 1600;
}

export function gain(p, e) {
  if (G.mode === "sprint") return;

  if (p.act <= 0) {
    const was = p.energy;
    p.energy = Math.min(100, p.energy + e);

    if (was < 100 && p.energy >= 100) {
      io.announce(p, "ult-ready");
      io.fx("ultready", p);
    }
  }
}

export function lockPiece(p) {
  if (p.frozen > 0) return;

  const t = p.cur.t;
  const previousBoard = p.b.map((row) => [...row]);
  const res = place(p.b, p.cur, p.spun);
  const l = res.lines;
  const me = p == G.me;
  const foe = me ? G.foe : G.me;

  let garbageOverflow = false;
  let revived = false;
  p.undoBoard = previousBoard;
  p.undoUsed = false;
  p.b = res.b;

  p.times.push(G.t);

  // run statistics (used by the 40 Lines results screen)
  p.pieces = (p.pieces || 0) + 1;
  if (res.spin && t == 2) p.tspins = (p.tspins || 0) + 1;
  if (l === 4) p.tetrises = (p.tetrises || 0) + 1;

  while (p.times[0] < G.t - 10000) {
    p.times.shift();
  }

  if (me) io.fx("lock");

  if (!l && res.spin && me) {
    play(res.mini ? "tmini" : "tspin");
  }

  if (!l && res.spin && t == 2) {
    io.announce(p, res.mini ? "tspin-mini" : "tspin");
  }

  if (p.ch == 0 && res.spin && (t == 2 || l)) {
    p.stack += 1 + (l && p.b2b ? 0 : 0);

    p.pop = 400;

    if (me) {
      play("sgain", 1 + Math.min(p.stack, 30) / 30, 90);
    }
  }

  if (l) {
    p.combo++;

    let d = damage(res, t, p.combo, p.b2b);
    const hard = res.spin || l == 4;

    p.score +=
      Math.round(
        (res.spin ? [0, 800, 1200, 1600, 2000] : [0, 100, 300, 500, 800])[l] *
          (p.b2b && hard ? 1.5 : 1),
      ) +
      50 * p.combo +
      (res.pc ? 3000 : 0);

    let e = l * 6 + (res.spin ? 10 : 0) + p.combo * 2;

    if (p.ch == 2) e += 4;
    if (p.ch == 3 && (res.spin || l == 4)) e += 8;
    if (p.ch == 2 && p.act > 0) d++;

    const T = res.spin && t == 2;
    const chain = hard ? p.chain + 1 : -1;
    const broke = !hard && p.chain > 0;

    gain(p, e);

    {
      const key = res.pc
        ? T
          ? "tspin-pc"
          : (p.pcs = (p.pcs | 0) + 1) > 1
            ? "all-clear"
            : "perfect-clear"
        : T
          ? res.mini
            ? "tspin-mini"
            : ["", "tspin-single", "tspin-double", "tspin-triple"][l]
          : res.spin
            ? "tspin"
            : ["", "single", "double", "triple", "tetris"][l];

      io.announce(p, key);

      if (chain > 0) {
        io.announce(p, l == 4 ? "b2b-tetris" : res.spin ? "b2b-tspin" : "b2b");
      }

      if ([2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20].includes(p.combo)) {
        io.combo(p, p.combo);
      }
    }

    if (me) {
      play(
        T
          ? res.mini
            ? "tmini"
            : ["", "tspin", "tsd", "tst"][l]
          : res.spin
            ? "tspin"
            : ["", "single", "double", "triple", "quad"][l],
      );

      if (chain > 0) play("b2b", 1 + chain * 0.08, 200);
      if (p.combo) play("combo", 1 + p.combo * 0.1, 330);
      if (res.pc) play("pc", 1, 450);
    }

    p.chain = chain;
    p.best = Math.max(p.best, chain);

    if (chain > 0) p.pop = 400;

    if (broke) {
      p.brk = 1500;
      if (me) play("bbreak", 1, 200);
    }

    p.atk += d;

    say(
      p,
      (res.pc ? "PERFECT CLEAR " : "") +
        (p.b2b && hard ? "B2B " : "") +
        (res.mini ? "MINI " : "") +
        (res.spin ? TYPES[t] + "-SPIN " : "") +
        ["", "SINGLE", "DOUBLE", "TRIPLE", "QUAD"][l] +
        (p.combo ? "  x" + p.combo : ""),
    );

    p.b2b = hard;
    p.lines += l;

    for (const j of res.rows) {
      if (S.particles) {
        for (let i = 0; i < 30; i++) {
          G.fx.push({
            x: bx(me) + R() * 280,
            y: 70 + (j - 4) * 28 + 14,
            vx: (R() - 0.5) * 0.5,
            vy: (R() - 0.7) * 0.4,
            life: 600,
            c: p.color,
          });
        }
      }
    }

    while (d && p.pend.length) {
      const k = Math.min(d, p.pend[0].n);
      d -= k;

      if (!(p.pend[0].n -= k)) {
        p.pend.shift();
      }
    }

    if (d) {
      p.sent += d;
      if (foe) attack(p, foe, d);
    } else if (p.ch == 1) {
      gain(p, 4);
    }
  } else {
    p.combo = -1;

    let cap = 8;

    // INCOMING GARBAGE

    // INCOMING GARBAGE
    while (cap && p.pend.length && p.pend[0].at <= G.t) {
      const a = p.pend[0];
      const k = Math.min(cap, a.n);
      const hole = (R() * 10) | 0;

      for (let i = 0; i < k; i++) {
        if (p.b.shift().some((v) => v)) {
          garbageOverflow = true;
        }

        const row = Array(10).fill(8);
        row[hole] = 0;
        p.b.push(row);
      }

      cap -= k;
      a.n -= k;
      p.got += k;

      if (!a.n) p.pend.shift();

      if (me) {
        if (S.shake) G.shake = 300;
        G.flash = 300;
        io.fx("garbage");
      }

      G.fx.push({
        text: "-" + k,
        x: bx(me) + 140,
        y: 420,
        life: 900,
        c: "#ff5d73",
      });
    }
  }

  // HANDLE TOP-OUT ONCE ONLY
  if (garbageOverflow || (!l && res.out)) {
    revived = topout(p);
  }

  // SPAWN NEXT PIECE
  if (!p.dead && !revived) {
    spawn(p);
  }
}
