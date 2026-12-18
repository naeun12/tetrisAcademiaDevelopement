/** @format */

import { G, S } from "./game/game.js";
import { CH, SKILLS } from "./characters.js";
import { SH, hits } from "./rules.js";

const R = Math.random,
  THEMES = {
    Rift: ["#140f2b", "#3a1f66", "stars"],
    Aurora: ["#06202b", "#0f5257", "aurora"],
    Horizon: ["#1d0b33", "#7a2056", "grid"],
    Forge: ["#230b0b", "#6e2a12", "embers"],
  };

const ULT_NAMES = {
  frozen: "Frozen",
  swap: "Swap Board",
  blackout: "Blackout",
  earthquake: "Earthquake",
};

/* ---------- drawing ---------- */

const bx = (me) => (me ? 190 : 650),
  CO = ["#ff5d73"];

let X;

export const setCtx = (c) => (X = c);

function text(c, s, x, y, sz = 16, col = "#f1eeff", al = "left") {
  c.font = `700 ${sz}px "Chakra Petch",sans-serif`;
  c.fillStyle = col;
  c.textAlign = al;
  c.fillText(s, x, y);
}

function block(c, x, y, s, col, cfg, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.shadowColor = col;
  c.shadowBlur = cfg.style == "neon" ? cfg.glow + 6 : cfg.glow * 0.6;
  c.fillStyle = col;

  if (cfg.style == "gradient") {
    const g = c.createLinearGradient(x, y, x + s, y + s);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.35, col);
    g.addColorStop(1, "#241a4d");
    c.fillStyle = g;
  }

  if (cfg.style == "neon") {
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.strokeRect(x + 3, y + 3, s - 6, s - 6);
    c.globalAlpha = alpha * 0.25;
    c.fillRect(x + 3, y + 3, s - 6, s - 6);
  } else {
    c.fillRect(x + 1, y + 1, s - 2, s - 2);
  }

  c.shadowBlur = 0;

  if (cfg.style == "bevel") {
    c.fillStyle = "#fff7";
    c.fillRect(x + 1, y + 1, s - 2, 4);
    c.fillRect(x + 1, y + 1, 4, s - 2);
    c.fillStyle = "#0006";
    c.fillRect(x + 1, y + s - 5, s - 2, 4);
    c.fillRect(x + s - 5, y + 1, 4, s - 2);
  }

  if (cfg.style == "stripes") {
    c.strokeStyle = "#0005";
    c.lineWidth = 3;
    c.beginPath();

    for (let k = 8; k < s; k += 8) {
      c.moveTo(x + k, y + 1);
      c.lineTo(x + 1, y + k);
      c.moveTo(x + s - 1, y + k);
      c.lineTo(x + k, y + s - 1);
    }

    c.stroke();
  }

  c.restore();
}

function mini(c, t, x, y, s, cfg) {
  SH[t][0].forEach(([a, b]) =>
    block(c, x + a * s, y + b * s, s, cfg.colors[t], cfg),
  );
}

function board(c, p, x0, y0, s, cfg) {
  c.fillStyle = cfg.board + "e6";
  c.fillRect(x0, y0, s * 10, s * 20);

  c.fillStyle = c.strokeStyle = "#ffffff18";
  c.lineWidth = 1;

  if (cfg.grid == "lines") {
    c.beginPath();

    for (let i = 1; i < 10; i++) {
      c.moveTo(x0 + i * s, y0);
      c.lineTo(x0 + i * s, y0 + s * 20);
    }

    for (let j = 1; j < 20; j++) {
      c.moveTo(x0, y0 + j * s);
      c.lineTo(x0 + s * 10, y0 + j * s);
    }

    c.stroke();
  }

  if (cfg.grid == "dots")
    for (let i = 1; i < 10; i++)
      for (let j = 1; j < 20; j++)
        c.fillRect(x0 + i * s - 1, y0 + j * s - 1, 3, 3);

  const cell = (i, j, col, a) =>
    j >= 4 && block(c, x0 + i * s, y0 + (j - 4) * s, s, col, cfg, a);

  p.b.forEach((q, j) =>
    q.forEach(
      (v, i) => v && cell(i, j, v == 8 ? "#6d6787" : cfg.colors[v - 1]),
    ),
  );

  if (p.cur) {
    const { t, r, x, y } = p.cur;
    let gy = y;

    while (!hits(p.b, t, r, x, gy + 1)) gy++;

    SH[t][r].forEach(([a, d]) => {
      if (gy + d < 4) return;

      const px = x0 + (x + a) * s,
        py = y0 + (gy + d - 4) * s;

      if (cfg.ghost == "off") return;

      if (cfg.ghost == "faded") {
        block(c, px, py, s, cfg.colors[t], cfg, 0.25);
      } else {
        c.save();
        c.strokeStyle = cfg.colors[t];
        c.lineWidth = 2;

        if (cfg.ghost == "dashed") c.setLineDash([5, 4]);

        c.strokeRect(px + 3, py + 3, s - 6, s - 6);
        c.restore();
      }
    });

    SH[t][r].forEach(([a, d]) => cell(x + a, y + d, cfg.colors[t]));
  }

  c.save();
  c.strokeStyle = c.shadowColor = cfg.border;
  c.shadowBlur = cfg.glow * 2;
  c.lineWidth = 3;
  c.strokeRect(x0 - 2, y0 - 2, s * 10 + 4, s * 20 + 4);
  c.restore();
}

function background(c, w, h, cfg, T) {
  const [a, b, kind] = THEMES[cfg.theme],
    g = c.createLinearGradient(0, 0, 0, h);

  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  const t = cfg.anim ? T / 1000 : 0;

  if (kind == "stars")
    for (let i = 0; i < 70; i++) {
      c.fillStyle = "#ffffff66";
      c.fillRect((i * 137 + t * (4 + (i % 5) * 3)) % w, (i * 89) % h, 2, 2);
    }

  if (kind == "aurora")
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = ["#35e0c233", "#9be56426", "#8b6dff33"][i];
      c.lineWidth = 50;
      c.beginPath();

      for (let x = 0; x <= w; x += 40)
        c.lineTo(x, h * (0.2 + i * 0.2) + Math.sin(x / 130 + t + i) * 40);

      c.stroke();
    }

  if (kind == "grid") {
    c.strokeStyle = "#ff5d7355";
    c.lineWidth = 1;
    c.beginPath();

    for (let i = 0; i < 12; i++) {
      const y = h * 0.6 + (((i + t) % 12) ** 2 * h) / 360;
      c.moveTo(0, y);
      c.lineTo(w, y);
    }

    for (let i = -10; i <= 10; i++) {
      c.moveTo(w / 2 + i * 20, h * 0.6);
      c.lineTo(w / 2 + i * 140, h);
    }

    c.stroke();
  }

  if (kind == "embers")
    for (let i = 0; i < 50; i++) {
      c.fillStyle = "#ff914d88";
      c.fillRect(
        ((i * 131) % w) + Math.sin(t + i) * 12,
        h - ((i * 67 + t * (20 + (i % 7) * 8)) % h),
        3,
        3,
      );
    }
}

function circle(x, y, r, col, letter) {
  X.beginPath();
  X.arc(x, y, r, 0, 7);
  X.fillStyle = "#0006";
  X.fill();
  X.strokeStyle = col;
  X.lineWidth = 3;
  X.stroke();
  text(X, letter, x, y + 7, 20, col, "center");
}

function render(dt) {
  const p = G.me,
    f = G.foe,
    cfg = S;

  if (!p) return;

  X.save();
  background(X, 1000, 660, cfg, G.t);

  if (G.shake > 0) {
    G.shake -= dt;
    X.translate((R() - 0.5) * 12, (R() - 0.5) * 12);
  }

  for (const [q, me] of [
    [p, 1],
    [f, 0],
  ]) {
    if (!q) continue;

    const x = bx(me);

    circle(x + 24, 34, 24, q.color, q.name[0]);
    text(X, q.name + (me || G.online ? "" : "  " + S.diff), x + 58, 26, 18);

    // BOARD + EARTHQUAKE EFFECT
    X.save();

    if (q.earthquake > 0) {
      const intensity = Math.min(7, (q.earthquake / 4000) * 7);

      X.translate(
        Math.sin(G.t / 22) * intensity,
        Math.cos(G.t / 17) * intensity,
      );
    }

    board(
      X,
      q,
      x,
      70,
      28,
      q.stack || q.surgeT
        ? {
            ...cfg,
            glow: Math.min(24, cfg.glow + q.stack * 2),
            style: q.surgeT ? "neon" : cfg.style,
            border: "#ffe45c",
          }
        : cfg,
    );

    // BLACKOUT ULTIMATE
    if (q.blackout > 0) {
      X.fillStyle = "#000000";
      X.fillRect(x, 70, 280, 560);

      text(X, "BLACKOUT", x + 140, 340, 28, "#ffffff", "center");

      text(
        X,
        (q.blackout / 1000).toFixed(1) + "s",
        x + 140,
        375,
        20,
        "#a9a1cc",
        "center",
      );
    }

    // FROZEN ULTIMATE
    if (q.frozen > 0) {
      X.fillStyle = "#bfe9ff66";
      X.fillRect(x, 70, 280, 560);

      text(
        X,
        "❄ FROZEN " + (q.frozen / 1000).toFixed(1) + "s",
        x + 140,
        340,
        30,
        "#10233f",
        "center",
      );
    }

    X.restore();

    // EARTHQUAKE LABEL
    if (q.earthquake > 0) {
      text(X, "EARTHQUAKE!", x + 140, 95, 20, "#ffe45c", "center");
    }

    if (q.surgeT > 0) {
      const w = Math.sin(G.t / 80);

      X.save();
      X.shadowColor = X.strokeStyle = "#ffe45c";
      X.shadowBlur = 30;
      X.lineWidth = 4 + w * 2;
      X.strokeRect(x - 8, 62, 296, 576);

      X.beginPath();
      X.arc(x + 24, 34, 29 + w * 3, 0, 7);
      X.stroke();
      X.restore();

      text(X, "SURGE ATTACK!", x + 140, 95, 20, "#ffe45c", "center");
    }

    if (q.brk > 0) text(X, "B2B BREAK", x + 140, 150, 26, "#ff5d73", "center");

    if (q.act > 0 || q.shield || q.immune || q.block) {
      X.strokeStyle = q.color;
      X.lineWidth = 6 + Math.sin(G.t / 90) * 3;
      X.strokeRect(x - 6, 64, 292, 572);
    }

    const n = q.pend.reduce((s, a) => s + a.n, 0);

    X.fillStyle = "#ff5d73";
    X.fillRect(x - 12, 630 - Math.min(20, n) * 28, 6, Math.min(20, n) * 28);

    if (q.msgT > 0) text(X, q.msg, x + 140, 120, 22, q.color, "center");
  }

  text(X, "Hold", 30, 90);

  if (S.showHold && p.hold != null) mini(X, p.hold, 35, 105, 22, cfg);

  text(X, "Next", 490, 90);

  p.q
    .slice(0, S.nextN)
    .forEach((t, i) => mini(X, t, 495, 108 + i * 62, i ? 18 : 22, cfg));

  [
    ["Score", p.score],
    ["Combo", Math.max(0, p.combo)],
    ["Sent", p.sent],
    ["Taken", p.got],
  ].forEach(([k, v], i) =>
    text(X, k + " " + v, 560, 420 + i * 18, 13, "#a9a1cc", "center"),
  );

  const D = G.disp,
    ease = Math.min(1, dt / 150),
    secs = Math.max(1, Math.min(10, G.t / 1000));

  D.pps +=
    (p.times.filter((v) => v > G.t - 10000).length / secs - D.pps) * ease;

  D.apm += ((p.atk * 60000) / Math.max(5000, G.t) - D.apm) * ease;
  D.stack += (p.stack - D.stack) * ease;

  X.fillStyle = "#0009";
  X.fillRect(20, 162, 154, 292);

  const n = Math.max(0, p.chain),
    hot = ["#35e0c2", "#35e0c2", "#8b6dff", "#ff914d", "#ffe45c"][
      Math.min(4, n)
    ];

  text(X, "⏱ PPS", 30, 184, 12, "#a9a1cc");
  text(X, D.pps.toFixed(2), 30, 216, 32, "#35e0c2");
  text(X, "⚔ APM", 30, 240, 12, "#a9a1cc");
  text(X, Math.round(D.apm), 30, 272, 32, "#ff914d");
  text(X, "Skill damage " + p.hpDealt, 30, 290, 11, "#a9a1cc");
  text(X, "⛓ B2B", 30, 316, 12, "#a9a1cc");

  X.save();
  X.shadowColor = hot;
  X.shadowBlur = n * 5;

  text(X, "x" + n, 30, 354, 34 + p.pop / 30, hot);

  for (let i = 0; i < Math.min(10, n); i++) {
    X.fillStyle = hot;
    X.fillRect(140, 362 - i * 7, 22, 5);
  }

  X.restore();

  text(X, "Best x" + p.best, 30, 374, 11, "#a9a1cc");

  // SECOND CHANCE INDICATOR
  text(
    X,
    p.extraLife !== false ? "SECOND CHANCE: READY" : "SECOND CHANCE: USED",
    30,
    458,
    10,
    p.extraLife !== false ? "#35e0c2" : "#a9a1cc",
  );

  if (p.ch == 0) {
    text(X, "⚡ SURGE", 30, 400, 12, "#ffe45c");

    X.save();
    X.shadowColor = "#ffe45c";
    X.shadowBlur = Math.min(30, p.stack * 2);
    text(X, Math.round(D.stack), 30, 432, 34 + p.pop / 25, "#ffe45c");
    X.restore();

    text(
      X,
      (S.keys.surge || "unbound").replace("Key", "") +
        ": " +
        p.stack +
        " damage",
      30,
      449,
      11,
      "#a9a1cc",
    );
  } else {
    text(X, "Surge: Chuknak only", 30, 416, 12, "#a9a1cc");
  }

  const c = CH[p.ch];

  circle(52, 480, 22, c.c, c.n[0]);
  text(X, c.p[0], 30, 646, 11, c.c);

  [0, 1, 2].forEach((i) => {
    const y = 510 + i * 40,
      u = i == 2,
      fill = u ? p.energy / 100 : 1 - p.cd[i] / (SKILLS[p.order[i]][2] * 1000),
      ready = fill >= 1;

    X.fillStyle = "#0008";
    X.fillRect(20, y, 155, 34);
    X.fillStyle = c.c + (ready ? "aa" : "44");
    X.fillRect(20, y, 155 * fill, 34);

    text(
      X,
      (S.keys[["s1", "s2", "ult"][i]] || "-").replace("Key", "") +
        "  " +
        (u ? ULT_NAMES[p.ult] || "Ultimate" : SKILLS[p.order[i]][0]),
      26,
      y + 22,
      13,
    );

    if (!ready)
      text(
        X,
        u ? (p.energy | 0) + "%" : Math.ceil(p.cd[i] / 1000) + "s",
        170,
        y + 22,
        12,
        "#f1eeff",
        "right",
      );
  });

  text(
    X,
    {
      bot: "VS",
      solo: "Level " + (1 + ((p.lines / 10) | 0)),
      survival: "Wave " + G.wave,
      practice: "Practice",
    }[G.mode],
    560,
    500,
    28,
    "#ffc857",
    "center",
  );

  if (f)
    text(
      X,
      "FIRST TO " + (G.ft || S.ft) + "   " + G.wins[0] + " - " + G.wins[1],
      560,
      64,
      14,
      "#ffc857",
      "center",
    );

  X.fillStyle = "#000a";
  X.fillRect(498, 14, 124, 34);

  text(
    X,
    "FT: " +
      String(((G.prior + G.t) / 60000) | 0).padStart(2, "0") +
      ":" +
      String((((G.prior + G.t) / 1000) | 0) % 60).padStart(2, "0"),
    560,
    38,
    19,
    "#f1eeff",
    "center",
  );

  if (p.ch == 1) {
    X.fillStyle = "#000a";
    X.fillRect(84, 464, 92, 34);

    text(
      X,
      (S.keys.block || "-").replace("Key", "") +
        " Block " +
        (p.bcd > 0 ? Math.ceil(p.bcd / 1000) + "s" : ""),
      130,
      486,
      12,
      "#4d8dff",
      "center",
    );
  }

  text(X, G.online ? "" : "Esc pauses", 560, 556, 12, "#a9a1cc", "center");

  if (S.fps)
    text(
      X,
      Math.round(1000 / Math.max(1, dt)) + " fps",
      990,
      655,
      11,
      "#a9a1cc",
      "right",
    );

  if (f) {
    text(X, "Bot score " + f.score, 940, 90, 0);
    text(X, "Score", 940, 200, 13, "#a9a1cc");
    text(X, f.score, 940, 220, 14);
    text(X, "Sent", 940, 260, 13, "#a9a1cc");
    text(X, f.sent, 940, 282, 18);

    text(
      X,
      f.dead
        ? "Out"
        : f.pend.length
          ? "Under fire"
          : f.combo > 0
            ? "Combo"
            : "Stacking",
      940,
      330,
      11,
    );

    const b = CH[f.ch];

    text(X, b.role, 940, 380, 13, b.c);

    text(X, ULT_NAMES[f.ult] || "Ultimate", 940, 485, 12, "#bfe9ff");

    text(X, "Ult " + (f.energy | 0) + "%", 940, 405, 13);

    if (f.ch == 0) text(X, "⚡" + f.stack, 940, 510, 14, "#ffe45c");

    f.order.forEach((j, i) =>
      text(
        X,
        f.cd[i] > 0 ? Math.ceil(f.cd[i] / 1000) + "s" : "Ready",
        940,
        430 + i * 24,
        12,
        "#a9a1cc",
      ),
    );
  } else {
    text(X, "Lines cleared", 650, 100);
    text(X, p.lines, 650, 150, 44);

    if (G.mode == "solo") text(X, "Personal best " + S.best, 650, 240);

    text(X, "Time " + ((G.t / 1000) | 0) + "s", 650, 200);

    if (G.mode == "practice") {
      text(X, "T: load T-spin drill (skills do no harm here)", 650, 260);
      text(X, "Backspace: restart with an empty board", 650, 290);
      text(X, "Gravity is off. Space places a piece.", 650, 320);
      text(X, "Drill: rotate right once, move to the", 650, 370, 14);
      text(X, "open column, soft drop, rotate again.", 650, 390, 14);
    }
  }

  for (const o of G.pr) {
    if (o.age < 0) continue;

    const k = o.age / o.dur,
      x = o.rain ? o.x1 : o.x0 + (o.x1 - o.x0) * k,
      y = o.rain
        ? -40 + (o.y1 + 40) * k * k
        : 300 + (o.y1 - 300) * k - Math.sin(k * 3.14) * 170;

    X.save();
    X.translate(x, y);
    X.rotate(k * 9);
    X.fillStyle = "#9c7b66";
    X.strokeStyle = o.p ? o.p.color : "#ff914d";
    X.lineWidth = 2;
    X.shadowColor = X.strokeStyle;
    X.shadowBlur = S.glow;
    X.beginPath();

    for (let i = 0; i < 7; i++) {
      const q = o.size * (0.75 + (i % 3) * 0.18);
      X.lineTo(Math.cos(i * 0.9) * q, Math.sin(i * 0.9) * q);
    }

    X.closePath();
    X.fill();
    X.stroke();
    X.restore();
  }

  G.fx = G.fx.filter((e) => (e.life -= dt) > 0);

  for (const e of G.fx) {
    if (e.orb) {
      const k = 1 - e.life / 500,
        x = e.x0 + (e.x1 - e.x0) * k,
        y = 300 - Math.sin(k * 3.14) * 180;

      X.shadowColor = e.c;
      X.shadowBlur = 25;
      circle(x, y, 14 + e.n, e.c, e.n);
      X.shadowBlur = 0;
    } else if (e.text) {
      text(X, e.text, e.x, e.y - (900 - e.life) / 15, 40, e.c, "center");
    } else {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      X.fillStyle = e.c;
      X.fillRect(e.x, e.y, 4, 4);
    }
  }

  if (G.flash > 0) {
    G.flash -= dt;
    X.fillStyle = `rgba(255,93,115,${G.flash / 900})`;
    X.fillRect(0, 0, 1000, 660);
  }

  if (G.over || G.paused) {
    X.fillStyle = "#0c0820dd";
    X.fillRect(0, 0, 1000, 660);

    text(X, G.over || "Paused", 500, 280, 64, "#f1eeff", "center");

    text(
      X,
      G.over
        ? (G.matchOver ? "Backspace: rematch" : "Next round starts shortly") +
            "     M: main menu"
        : "Esc: resume     Backspace: restart match     M: main menu",
      500,
      340,
      20,
      "#35e0c2",
      "center",
    );

    if (G.over)
      text(
        X,
        `Score ${p.score}   Lines ${p.lines}   Damage ${p.sent}`,
        500,
        385,
        18,
        "#a9a1cc",
        "center",
      );
  }

  if (G.swap > 0) {
    X.fillStyle = `rgba(139,109,255,${G.swap / 1800})`;
    X.fillRect(0, 0, 1000, 660);
    text(X, "⇄ BOARD SWAP", 500, 330, 48, "#fff", "center");
  }

  X.restore();
}

export { render, background, board };
