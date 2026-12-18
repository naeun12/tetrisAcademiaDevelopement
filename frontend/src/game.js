/** @format */

import { TYPES, SH, empty, hits, rotate, place, damage } from "./rules.js";
import { CH, BOTS, BX, SKILLS } from "./characters.js";
const R = Math.random,
  SURGE = {
    perSpin: 1,
    b2bBonus: 0,
    botAt: { Easy: 2, Normal: 4, Hard: 6, Expert: 9 },
  };
export const S = {
  ft: 3,
  skills: [0, 1],
  foeSkills: [0, 1],
  ult: "frozen",
  foeUlt: "swap",
  ch: 0,
  foe: 1,
  diff: "Normal",
  das: 140,
  arr: 30,
  sdf: 35,
  best: 0,
  sfx: true,
  music: true,
  snd: {},
  ghost: true,
  pal: 0,
  bevel: true,
  board: "#0c0820",
  size: 58,
  opacity: 0.85,
  mirror: false,
  particles: false,
  shake: true,
  dmgText: true,
  keys: { left: "left", right: "right", soft: "soft" },
};
export const keys = {},
  io = { sound() {}, save() {}, announce() {}, fx() {}, combo() {} };
export let G = null;
const bx = (me) => (me ? 190 : 650),
  beep = () => {},
  save = () => io.save(),
  play = (k, pitch, wait) => {
    if (S.sfx && S.snd[k] !== false) io.sound(k, pitch, wait);
  };
export const isActionDown = (action) =>
  !!(keys[S.keys[action]] || (S.keys2?.[action] && keys[S.keys2[action]]));
export function block(p) {
  if (!p || p.ch != 1 || G.over || G.paused || p.dead || p.bcd > 0) return;
  p.block = 2500;
  p.bcd = 12000;
  say(p, "BLOCK");
  io.fx("blockOn", p);
  io.announce(p, "block");
}
const height = (b) => {
  const i = b.findIndex((r) => r.some((v) => v));
  return i < 0 ? 0 : 24 - i;
};
export function setG(g) {
  G = g;
}
export function start(mode, next) {
  const prev = next ? G : null;
  for (const k in keys) keys[k] = 0;
  G = {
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
  G.me = player(CH[S.ch].n, CH[S.ch].c, S.ch);
  G.foe = mode == "bot" ? player(CH[S.foe].n, CH[S.foe].c, S.foe) : null;
  G.me.order = [...S.skills];
  G.me.ult = S.ult;
  if (G.foe) {
    G.foe.bot = BOTS[S.diff];
    G.foe.order = [...S.foeSkills];
    G.foe.ult = S.foeUlt;
  }
  G.wins = prev ? prev.wins : [0, 0];
  G.prior = prev ? prev.prior + prev.t : 0;
  G.round = prev ? prev.round + 1 : 1;
}
export function tick(dt) {
  if (!G || G.paused || G.over) return;
  if (G.shake > 0) G.shake -= dt;
  if (G.swap > 0) G.swap -= dt;
  update(dt);
  if (G.over) {
    const i = G.over == "VICTORY" ? 0 : 1;
    if (G.foe) {
      G.wins[i]++;
      G.matchOver = G.wins[i] >= S.ft;
      if (!G.matchOver) G.over = i ? "ROUND LOST" : "ROUND WON";
    } else G.matchOver = true;
    if (G.matchOver) {
      io.announce(G.me, i ? "defeat" : "victory");
      io.fx(i ? "defeat" : "victory");
    }
  }
}
export function input(a) {
  if (!G || G.paused || G.over) return;
  const p = G.me;
  if (a == "left" || a == "right") {
    G.das = G.arr = 0;
    move(p, a == "left" ? -1 : 1, 0);
  } else if (a == "cw") turn(p, 1);
  else if (a == "ccw") turn(p, -1);
  else if (a == "r180") turn(p, 2);
  else if (a == "hard") drop(p);
  else if (a == "hold") hold(p);
  else if (a == "s1") skill(p, 0);
  else if (a == "s2") skill(p, 1);
  else if (a == "ult") skill(p, 2);
  else if (a == "surge") surge(p);
  else if (a == "block") block(p);
}
export function drill() {
  const p = G.me,
    row = (f) => Array.from({ length: 10 }, (_, x) => (f(x) ? 0 : 8));
  p.b = empty();
  p.b[21] = row((x) => x == 4 || x == 5);
  p.b[22] = row((x) => x > 2 && x < 6);
  p.b[23] = row((x) => x == 4);
  spawn(p, 2);
}
/* ---------- players ---------- */

function refill(p) {
  while (p.q.length < 7) {
    const bag = [0, 1, 2, 3, 4, 5, 6];
    while (bag.length) p.q.push(bag.splice((R() * bag.length) | 0, 1)[0]);
  }
}
function player(name, color, ch) {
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
    frozen: 0,
    jam: 0,
    ucd: 0,
    pop: 0,
    brk: 0,
    msg: "",
    msgT: 0,
  };
  refill(p);
  spawn(p);
  return p;
}
function spawn(p, t) {
  if (t == null) {
    t = p.q.shift();
    refill(p);
    p.held = false;
  }
  p.cur = { t, r: 0, x: t == 1 ? 4 : 3, y: 3 };
  p.spun = false;
  p.lock = 0;
  p.resets = 0;
  p.fall = 0;
  p.plan = null;
  if (hits(p.b, t, 0, p.cur.x, 3)) topout(p);
}
function topout(p) {
  if (G && G.mode == "practice") {
    p.b = empty();
    p.pend = [];
    return;
  }
  p.dead = true;
}
function hold(p) {
  if (p.held || p.frozen > 0 || p.jam > 0) return;
  const t = p.cur.t,
    h = p.hold;
  p.hold = t;
  spawn(p, h == null ? undefined : h);
  p.held = true;
  beep(300);
}
function move(p, dx, dy) {
  if (p.frozen > 0) return false;
  const c = p.cur;
  if (hits(p.b, c.t, c.r, c.x + dx, c.y + dy)) return false;
  c.x += dx;
  c.y += dy;
  p.spun = false;
  reset(p);
  if (dx && p == G.me) io.fx("move");
  return true;
}
function turn(p, d) {
  if (p.frozen > 0) return;
  const n = rotate(p.b, p.cur, d);
  if (n) {
    p.cur = n;
    p.spun = true;
    reset(p);
    if (p == G.me) io.fx("rotate");
  }
}
function reset(p) {
  if (p.lock && p.resets < 15) {
    p.lock = 0;
    p.resets++;
  }
}
function drop(p) {
  if (p.frozen > 0) return;
  let n = 0;
  const c = p.cur;
  while (!hits(p.b, c.t, c.r, c.x, c.y + 1)) {
    c.y++;
    n++;
  }
  if (n) p.spun = false;
  p.score += n * 2;
  if (p == G.me) io.fx("harddrop");
  lockPiece(p);
}
function say(p, m) {
  p.msg = m;
  p.msgT = 1600;
}
function lockPiece(p) {
  if (p.frozen > 0) return;
  const t = p.cur.t,
    previousBoard = p.b.map((row) => [...row]),
    res = place(p.b, p.cur, p.spun),
    l = res.lines,
    me = p == G.me,
    foe = me ? G.foe : G.me;
  p.undoBoard = previousBoard;
  p.undoUsed = false;
  p.b = res.b;
  p.times.push(G.t);
  while (p.times[0] < G.t - 10000) p.times.shift();
  if (me) io.fx("lock");
  if (!l && res.spin && me) play(res.mini ? "tmini" : "tspin");
  if (!l && res.spin && t == 2)
    io.announce(p, res.mini ? "tspin-mini" : "tspin");
  if (p.ch == 0 && res.spin && (t == 2 || l)) {
    p.stack += SURGE.perSpin + (l && p.b2b ? SURGE.b2bBonus : 0);
    p.pop = 400;
    if (me) play("sgain", 1 + Math.min(p.stack, 30) / 30, 90);
  }
  if (l) {
    p.combo++;
    let d = damage(res, t, p.combo, p.b2b),
      hard = res.spin || l == 4;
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
    const T = res.spin && t == 2,
      chain = hard ? p.chain + 1 : -1,
      broke = !hard && p.chain > 0;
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
      if (chain > 0)
        io.announce(p, l == 4 ? "b2b-tetris" : res.spin ? "b2b-tspin" : "b2b");
      if ([2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20].includes(p.combo))
        io.combo(p, p.combo);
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
    for (const j of res.rows)
      if (S.particles)
        for (let i = 0; i < 30; i++)
          G.fx.push({
            x: bx(me) + R() * 280,
            y: 70 + (j - 4) * 28 + 14,
            vx: (R() - 0.5) * 0.5,
            vy: (R() - 0.7) * 0.4,
            life: 600,
            c: p.color,
          });
    while (d && p.pend.length) {
      const k = Math.min(d, p.pend[0].n);
      d -= k;
      if (!(p.pend[0].n -= k)) p.pend.shift();
    }
    if (d) {
      p.sent += d;
      if (foe) attack(p, foe, d);
    } else if (p.ch == 1) gain(p, 4);
  } else {
    p.combo = -1;
    let cap = 8;
    while (cap && p.pend.length && p.pend[0].at <= G.t) {
      const a = p.pend[0],
        k = Math.min(cap, a.n),
        hole = (R() * 10) | 0;
      for (let i = 0; i < k; i++) {
        if (p.b.shift().some((v) => v)) p.dead = G.mode != "practice";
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
    if (p.hp <= 0) p.dead = true;
  }
  if (!l && res.out) topout(p);
  if (!p.dead) spawn(p);
}
const gain = (p, e) => {
  if (p.act <= 0) {
    const was = p.energy;
    p.energy = Math.min(100, p.energy + e);
    if (was < 100 && p.energy >= 100) {
      io.announce(p, "ult-ready");
      io.fx("ultready", p);
    }
  }
};
function attack(from, to, d) {
  if (to.guard > 0) {
    gain(to, d * 2);
    d = Math.floor(d / 2);
  }

  if (d <= 0) return;

  to.pend.push({ n: d, at: G.t + 900 });

  if (from)
    G.fx.push({
      orb: 1,
      n: d,
      x0: bx(from == G.me) + 140,
      x1: bx(to == G.me) + 140,
      x: 0,
      y: 300,
      life: 500,
      c: from.color,
    });
}
function toss(p, n, dmg, size, dur, gapMs, garb = 0) {
  const me = p == G.me;
  for (let i = 0; i < n; i++)
    G.pr.push({
      p,
      dmg: dmg * (me ? 1 : p.bot.power),
      size,
      dur,
      age: -i * gapMs,
      x0: bx(me) + 140,
      x1: bx(!me) + 60 + R() * 160,
      y1: 260 + R() * 240,
      rain: dur > 800,
      garb: i ? 0 : garb,
    });
}
function hurt(p, d) {
  let k =
    p.immune > 0 || p.block > 0 || p.shieldT > 0
      ? 0
      : d * (p.ch == 1 ? 0.8 : 1);

  const a = Math.min(p.shield, k);
  p.shield -= a;
  k = Math.round(k - a);

  if (p.ch == 1) gain(p, (d - k) * 0.8);
  if (G.mode != "practice") p.hp -= k;
  if (p.hp <= 0) p.dead = true;

  return k;
}
function land(o) {
  const to = o.p == null || o.p != G.me ? G.me : G.foe;
  if (!to) return;
  let k = o.surge;
  if (k) {
    if (G.mode != "practice") to.hp -= k;
    if (to.hp <= 0) to.dead = true;
  } else k = hurt(to, o.dmg);
  if (!o.surge && to.block > 0) {
    io.fx("blocked");
    io.announce(to, "defended");
  } else io.fx("hit");
  if (o.p) o.p.hpDealt += k;
  if (o.surge) {
    say(o.p, k + " DAMAGE DEALT!");
  }
  const x = o.x1,
    y = o.y1;
  beep(k ? 70 + 600 / o.size : 700, 0.2, "sawtooth");
  if (S.shake) G.shake = Math.max(G.shake, o.size * 12);
  if (o.garb && o.p) attack(o.p, to, o.garb);
  if (S.dmgText)
    G.fx.push({
      text: k ? "-" + k : "Blocked",
      x,
      y: y + 60,
      life: 900,
      c: k ? "#ff914d" : "#4d8dff",
    });
  if (S.particles)
    for (let i = 0; i < o.size; i++)
      G.fx.push({
        x,
        y,
        vx: (R() - 0.5) * 0.6,
        vy: (R() - 0.6) * 0.5,
        life: 500,
        c: "#c9a78a",
      });
}
function surge(p) {
  if (p.ch != 0 || G.over || G.paused || p.dead) return;
  const n = p.stack,
    me = p == G.me;
  if (!n) {
    if (me) say(p, "NO SURGE STACK");
    return;
  }
  p.stack = 0;
  p.surgeT = 1500;
  io.announce(p, "surge");
  io.fx("surge", p);
  G.pr.push({
    p,
    dmg: n,
    surge: n,
    size: Math.min(56, 14 + n),
    dur: 900,
    age: 0,
    x0: bx(me) + 140,
    x1: bx(!me) + 140,
    y1: 340,
  });
  if (!G.foe) say(p, n + " DAMAGE DEALT!");
}
function skill(p, i) {
  if (G.over || G.paused || p.dead) return;

  if (i < 2) {
    if (p.cd[i] > 0) return;

    const k = p.order[i];
    const o = p == G.me ? G.foe : G.me;

    if (k === 3) {
      if (!p.undoBoard || p.undoUsed) {
        say(p, "NO BOARD TO UNDO!");
        return;
      }

      p.b = p.undoBoard.map((row) => [...row]);
      p.undoUsed = true;
      p.plan = null;
      say(p, "BOARD RESTORED!");
    } else {
      if (!o) {
        say(p, "NO TARGET");
        return;
      }

      if (k === 0) {
        attack(p, o, 5);
      } else if (k === 1) {
        o.jam = 3000;
      } else if (k === 2) {
        p.shieldT = 5000;
        say(p, "DAMAGE SHIELD!");
      } else {
        return;
      }
    }

    p.cd[i] = SKILLS[k][2] * 1000;
    say(p, SKILLS[k][0]);

    io.fx("skill", p);
    io.announce(p, "skill");
  } else {
    const o = p == G.me ? G.foe : G.me;

    if (p.energy < 100) return;

    if (!o) {
      say(p, "NO TARGET");
      return;
    }

    if (p.ucd > 0 || o.frozen > 0 || p.frozen > 0) return;

    p.energy = 0;

    if (p.ult == "frozen") {
      o.frozen = 3000;
      p.ucd = 20000;
      say(p, "FROZEN!");
      io.fx("ult", p);
      io.fx("freeze", p);
      io.announce(p, "ult");
      io.announce(p, "frozen");
    } else {
      [p.b, o.b] = [o.b, p.b];

      for (const q of [p, o]) {
        const held = q.held;
        q.plan = null;
        spawn(q, q.cur.t);
        q.held = held;
        say(q, "BOARDS SWAPPED!");
      }

      io.fx("ult", p);
      io.fx("swap", p);
      io.announce(p, "ult");
      io.announce(p, "swap");

      p.ucd = 30000;
      G.swap = 900;
    }

    if (S.shake) G.shake = 400;
  }
}
/* ---------- bot ---------- */
function search(b, start) {
  const seen = new Set(),
    out = new Map(),
    Q = [{ ...start, s: false, path: "" }];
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
    ])
      if (!hits(b, c.t, c.r, c.x + dx, c.y + dy))
        push({ ...c, x: c.x + dx, y: c.y + dy }, false, op, c);
    for (const [op, d] of [
      ["C", 1],
      ["Z", -1],
      ["A", 2],
    ]) {
      const n = rotate(b, c, d);
      if (n) push(n, true, op, c);
    }
    let y = c.y;
    while (!hits(b, c.t, c.r, c.x, y + 1)) y++;
    const s = y == c.y && c.s,
      k =
        SH[c.t][c.r]
          .map(([a, d]) => (y + d) * 10 + c.x + a)
          .sort()
          .join() + s;
    if (!out.has(k))
      out.set(k, {
        piece: { t: c.t, r: c.r, x: c.x, y },
        spun: s,
        path: c.path,
      });
  }
  return [...out.values()];
}
function evaluate(res, t, p, w, combo, b2b) {
  const b = res.b;
  let agg = 0,
    holes = 0,
    bump = 0,
    max = 0,
    prev = null,
    slot = 0;
  for (let x = 0; x < 10; x++) {
    let h = 0;
    for (let y = 0; y < 24; y++) {
      if (b[y][x]) {
        if (!h) h = 24 - y;
      } else if (h) holes++;
    }
    agg += h;
    max = Math.max(max, h);
    if (prev != null) bump += Math.abs(h - prev);
    prev = h;
  }
  if (w.t)
    for (let y = 5; y < 23; y++)
      for (let x = 1; x < 9; x++)
        if (
          !b[y][x] &&
          !b[y][x - 1] &&
          !b[y][x + 1] &&
          !b[y + 1][x] &&
          b[y + 1][x - 1] &&
          b[y + 1][x + 1] &&
          !b[y - 1][x - 1] != !b[y - 1][x + 1]
        )
          slot = 1;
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
  if (p.ch == 0 && res.lines && max < 13)
    v += res.spin ? 10 : res.lines == 4 ? 4 : -2;
  if (res.out) v -= 999;
  return v;
}
function think(p) {
  const w = p.bot.w,
    opts = [];
  const h = p.hold ?? p.q[0];
  for (const [start, useHold] of [
    [p.cur, 0],
    [{ t: h, r: 0, x: h == 1 ? 4 : 3, y: 3 }, 1],
  ]) {
    if (useHold && (p.held || p.jam > 0 || hits(p.b, h, 0, start.x, 3)))
      continue;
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
          ...search(o.res.b, { t, r: 0, x: t == 1 ? 4 : 3, y: 3 }).map((m) =>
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
function botStep(p, dt) {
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

function update(dt) {
  const p = G.me,
    f = G.foe;
  G.t += dt;
  for (const q of [p, f]) {
    if (!q) continue;
    const fast = q.ch == 2 && q.act > 0 ? 2 : 1;
    q.cd = q.cd.map((v) => Math.max(0, v - dt * fast));
    for (const k of [
      "act",
      "guard",
      "immune",
      "shieldT",
      "msgT",
      "surgeT",
      "pop",
      "brk",
      "block",
      "bcd",
      "frozen",
      "jam",
      "ucd",
    ])
      q[k] = Math.max(0, q[k] - dt);
    if (!q.shieldT) q.shield = 0;
  }
  const fast = p.ch == 2 && p.act > 0,
    dir = isActionDown("left") ? -1 : isActionDown("right") ? 1 : 0;
  if (dir && !p.frozen) {
    G.das += dt;
    if (G.das > (fast ? 40 : S.das * (p.ch == 2 ? 0.8 : 1))) {
      G.arr += dt;
      const a = fast ? 0 : S.arr;
      if (!a) while (move(p, dir, 0));
      else
        while (G.arr >= a) {
          G.arr -= a;
          move(p, dir, 0);
        }
    }
  }
  let g =
    G.mode == "practice"
      ? 1e9
      : Math.max(
          60,
          900 *
            Math.pow(
              0.86,
              G.mode == "solo"
                ? p.lines / 10
                : G.mode == "survival"
                  ? G.wave - 1
                  : G.t / 30000,
            ),
        );
  if (fast) g *= 3.3;
  const soft = isActionDown("soft");
  if (soft) g = Math.min(g, S.sdf);
  if (!p.frozen) p.fall += dt;
  while (p.fall >= g) {
    p.fall -= g;
    if (move(p, 0, 1)) {
      if (soft) {
        p.score++;
        io.fx("softdrop");
      }
    } else {
      p.fall = 0;
      break;
    }
  }
  const c = p.cur;
  if (hits(p.b, c.t, c.r, c.x, c.y + 1) && G.mode != "practice" && !p.frozen) {
    p.lock += dt;
    if (p.lock > 500) lockPiece(p);
  }
  if (f && !f.dead) {
    if (!f.frozen) botStep(f, dt);
    for (const o of G.pr)
      if (o.p == p && !o.seen && o.age > o.dur * 0.4) {
        o.seen = 1;
        if (R() < f.bot.power - 0.2) block(f);
      }
    if (
      f.stack &&
      !f.dead &&
      (f.stack >= SURGE.botAt[S.diff] ||
        f.stack >= p.hp ||
        f.hp < 30 ||
        f.b[10].some((v) => v))
    )
      surge(f);
    G.think += dt;
    if (G.think > BX[S.diff][1]) {
      G.think = 0;
      const threat = p.act > 0 || f.pend.length || G.pr.some((o) => o.p == p);
      if (
        f.energy >= 100 &&
        (f.ult == "frozen" || height(f.b) - height(p.b) >= 4)
      )
        skill(f, 2);
      else {
        const i = [0, 1].find(
          (i) => f.cd[i] <= 0 && (threat || ![2, 3].includes(f.order[i])),
        );
        if (i != null) skill(f, i);
      }
    }
  }
  for (const o of G.pr) {
    o.age += dt;
    if (o.age >= o.dur) land(o);
  }
  G.pr = G.pr.filter((o) => o.age < o.dur);
  if (G.mode == "survival") {
    G.wave = 1 + Math.floor(G.t / 20000);
    if (G.t > G.next) {
      attack(null, p, 1 + Math.floor(G.wave / 3));
      if (G.wave > 2)
        G.pr.push({
          p: null,
          dmg: 3 + G.wave,
          size: 14 + G.wave,
          dur: 900,
          age: 0,
          x0: 790,
          x1: 330,
          y1: 400,
        });
      G.next = G.t + Math.max(2800, 7000 - G.wave * 500);
    }
  }
  if (p.dead) G.over = f ? "DEFEAT" : "GAME OVER";
  else if (f && f.dead) G.over = "VICTORY";
  if (G.over) {
    if (G.mode == "solo" && p.score > S.best) {
      S.best = p.score;
      save();
    }
    beep(G.over == "VICTORY" ? 900 : 120, 0.7, "triangle");
  }
}
