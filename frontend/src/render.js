/** @format */

import { G, S } from "./game/game.js";
import { CH, SKILLS } from "./characters.js";
import { SH, hits } from "./rules.js";

import {
  DOUBLE_DAMAGE_DURATION,
  DOUBLE_DAMAGE_COOLDOWN,
  getDoubleDamageCooldown,
} from "./game/skills/character/Daomingsi/doubleDamage.js";
const R = Math.random;

const W = 1000;
const H = 660;

const COLS = 10;
const ROWS = 20;
const CELL = 23;
const BW = COLS * CELL;
const BH = ROWS * CELL;
const BY = 132;

const THEME_TINTS = {
  Rift: {
    glow: "#7c5cff",
    bgTop: "#0e0c14",
    bgBot: "#141022",
    grid: "rgba(255,255,255,0.045)",
  },
  Aurora: {
    glow: "#26c6b0",
    bgTop: "#091316",
    bgBot: "#0d1f24",
    grid: "rgba(53,224,194,0.055)",
  },
  Horizon: {
    glow: "#e05284",
    bgTop: "#140914",
    bgBot: "#210e22",
    grid: "rgba(255,93,143,0.055)",
  },
  Forge: {
    glow: "#e07a3d",
    bgTop: "#140b09",
    bgBot: "#21120d",
    grid: "rgba(255,145,77,0.055)",
  },
};

const ULT_NAMES = {
  frozen: "Frozen",
  swap: "Swap Board",
  blackout: "Blackout",
  earthquake: "Earthquake",
};

const bx = (me) => (me ? 226 : 582);

let X;
export const setCtx = (c) => (X = c);

/* ---------- HELPERS ---------- */

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function rgba(hex, a) {
  if (!hex || typeof hex !== "string") {
    return `rgba(124,92,255,${a})`;
  }

  const h = hex.replace("#", "");

  if (h.length !== 6) {
    return `rgba(124,92,255,${a})`;
  }

  const n = parseInt(h, 16);

  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function pathRound(c, x, y, w, h, r) {
  c.beginPath();

  if (typeof c.roundRect === "function") {
    c.roundRect(x, y, w, h, r);
  } else {
    const rad = Math.min(r, w / 2, h / 2);

    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }
}

function box(
  c,
  x,
  y,
  w,
  h,
  r,
  fill,
  stroke = "rgba(255,255,255,0.09)",
  lw = 1,
) {
  c.save();

  pathRound(c, x, y, w, h, r);

  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }

  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }

  c.restore();
}

function text(c, s, x, y, sz = 13, col = "#f2effa", al = "left", weight = 600) {
  c.save();

  c.font = `${weight} ${sz}px "Chakra Petch", ui-sans-serif, system-ui, sans-serif`;
  c.fillStyle = col;
  c.textAlign = al;
  c.textBaseline = "alphabetic";
  c.fillText(String(s), x, y);

  c.restore();
}

function glowText(c, s, x, y, sz, col, al = "left", blur = 12) {
  c.save();

  c.font = `700 ${sz}px "Chakra Petch", ui-sans-serif, system-ui, sans-serif`;
  c.fillStyle = col;
  c.textAlign = al;
  c.textBaseline = "alphabetic";
  c.shadowColor = col;
  c.shadowBlur = blur;
  c.fillText(String(s), x, y);

  c.restore();
}

function keyBadge(keyCode) {
  if (!keyCode) return "-";
  if (keyCode.startsWith("Digit")) return keyCode;

  return keyCode.replace("Key", "");
}

/* ---------- BLOCKS ---------- */

function block(c, x, y, s, col, cfg, alpha = 1) {
  c.save();

  c.globalAlpha = alpha;

  const p = 1.25;
  const bx0 = x + p;
  const by0 = y + p;
  const bs = s - p * 2;

  if (cfg.style === "neon") {
    box(c, bx0, by0, bs, bs, 3.5, rgba(col, 0.22), col, 1.75);
  } else if (cfg.style === "gradient") {
    const g = c.createLinearGradient(bx0, by0, bx0 + bs, by0 + bs);

    g.addColorStop(0, rgba("#ffffff", 0.55));
    g.addColorStop(0.35, col);
    g.addColorStop(1, "#161322");

    box(c, bx0, by0, bs, bs, 3.5, g, rgba(col, 0.65), 1);
  } else {
    box(c, bx0, by0, bs, bs, 3.5, col, rgba("#ffffff", 0.22), 0.75);
  }

  c.fillStyle = "rgba(255,255,255,0.22)";
  c.fillRect(bx0 + 2, by0 + 1, bs - 4, 1.5);

  if (cfg.style === "stripes") {
    c.save();

    pathRound(c, bx0, by0, bs, bs, 3.5);
    c.clip();

    c.strokeStyle = "rgba(0,0,0,0.28)";
    c.lineWidth = 1.75;
    c.beginPath();

    for (let k = -bs; k < bs * 2; k += 6) {
      c.moveTo(bx0 + k, by0);
      c.lineTo(bx0 + k - bs, by0 + bs);
    }

    c.stroke();
    c.restore();
  }

  c.restore();
}

function mini(c, t, x, y, s, cfg) {
  const shape = SH[t]?.[0];

  if (!shape) return;

  const xs = shape.map(([a]) => a);
  const ys = shape.map(([, b]) => b);

  const cx = (Math.min(...xs) + Math.max(...xs) + 1) * s * 0.5;
  const cy = (Math.min(...ys) + Math.max(...ys) + 1) * s * 0.5;

  for (const [a, b] of shape) {
    block(c, x - cx + a * s, y - cy + b * s, s, cfg.colors[t], cfg);
  }
}

/* ---------- BOARD ---------- */

function board(c, p, x0, y0, s, cfg) {
  const bw = s * COLS;
  const bh = s * ROWS;

  const tint = THEME_TINTS[cfg.theme] || THEME_TINTS.Rift;

  box(
    c,
    x0 - 4,
    y0 - 4,
    bw + 8,
    bh + 8,
    10,
    "#0b0a12",
    rgba(cfg.border || tint.glow, 0.32),
    1,
  );

  c.save();

  pathRound(c, x0, y0, bw, bh, 7);
  c.clip();

  c.fillStyle = "#0e0d16";
  c.fillRect(x0, y0, bw, bh);

  if (cfg.grid !== "off") {
    c.strokeStyle = tint.grid;
    c.lineWidth = 1;

    if (cfg.grid === "dots") {
      c.fillStyle = "rgba(255,255,255,0.16)";

      for (let i = 1; i < COLS; i++) {
        for (let j = 1; j < ROWS; j++) {
          c.fillRect(x0 + i * s - 1, y0 + j * s - 1, 2, 2);
        }
      }
    } else {
      c.beginPath();

      for (let i = 1; i < COLS; i++) {
        c.moveTo(x0 + i * s, y0);
        c.lineTo(x0 + i * s, y0 + bh);
      }

      for (let j = 1; j < ROWS; j++) {
        c.moveTo(x0, y0 + j * s);
        c.lineTo(x0 + bw, y0 + j * s);
      }

      c.stroke();
    }
  }

  for (let j = 0; j < p.b.length; j++) {
    const row = p.b[j];

    for (let i = 0; i < row.length; i++) {
      const v = row[i];

      if (!v || j < 4) continue;

      const col = v === 8 ? "#6d6787" : cfg.colors[v - 1];

      block(c, x0 + i * s, y0 + (j - 4) * s, s, col, cfg);
    }
  }

  if (p.cur) {
    const { t, r, x, y } = p.cur;
    const col = cfg.colors[t];

    let gy = y;

    while (gy < ROWS + 4 && !hits(p.b, t, r, x, gy + 1)) {
      gy++;
    }

    if (cfg.ghost !== "off") {
      for (const [a, d] of SH[t][r]) {
        if (gy + d < 4) continue;

        const px = x0 + (x + a) * s;
        const py = y0 + (gy + d - 4) * s;

        if (cfg.ghost === "faded") {
          block(c, px, py, s, col, cfg, 0.2);
        } else {
          c.save();

          if (cfg.ghost === "dashed") {
            c.setLineDash([4, 3]);
          }

          box(
            c,
            px + 1.5,
            py + 1.5,
            s - 3,
            s - 3,
            3.5,
            rgba(col, 0.08),
            rgba(col, 0.55),
            1.25,
          );

          c.restore();
        }
      }
    }

    for (const [a, d] of SH[t][r]) {
      if (y + d >= 4) {
        block(c, x0 + (x + a) * s, y0 + (y + d - 4) * s, s, col, cfg);
      }
    }
  }

  c.restore();

  box(c, x0, y0, bw, bh, 7, null, rgba(cfg.border || tint.glow, 0.42), 1);
}

/* ---------- BACKGROUND ---------- */

function background(c, w, h, cfg, T) {
  const tint = THEME_TINTS[cfg.theme] || THEME_TINTS.Rift;
  const t = cfg.anim ? T / 1000 : 0;

  const g = c.createLinearGradient(0, 0, 0, h);

  g.addColorStop(0, tint.bgTop);
  g.addColorStop(1, tint.bgBot);

  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  const glow = c.createRadialGradient(
    w * 0.5,
    h * 0.48,
    40,
    w * 0.5,
    h * 0.48,
    460,
  );

  glow.addColorStop(0, rgba(tint.glow, 0.08));
  glow.addColorStop(1, "rgba(0,0,0,0)");

  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);

  if (cfg.anim && tint.glow) {
    c.fillStyle = rgba(tint.glow, 0.14);

    for (let i = 0; i < 18; i++) {
      const x = (i * 173 + t * (4 + (i % 3) * 2)) % w;
      const y = (i * 97 + Math.sin(t + i) * 6) % h;

      c.fillRect(x, y, 2, 2);
    }
  }
}

/* ---------- AVATAR ---------- */

function avatar(c, x, y, size, col, letter) {
  box(c, x, y, size, size, 7, rgba(col, 0.14), rgba(col, 0.45), 1);

  text(
    c,
    letter,
    x + size / 2,
    y + size * 0.68,
    Math.round(size * 0.52),
    col,
    "center",
    700,
  );
}

const characterImages = new Map();

function characterPortrait(c, src, x, y, size, color, letter) {
  if (!src) {
    avatar(c, x, y, size, color, letter);
    return;
  }

  let img = characterImages.get(src);

  if (!img) {
    img = new Image();
    characterImages.set(src, img);

    img.onload = () => {};

    img.src = src;
  }

  if (!img.complete || !img.naturalWidth) {
    avatar(c, x, y, size, color, letter);
    return;
  }

  c.save();

  pathRound(c, x, y, size, size, 7);
  c.clip();

  c.drawImage(img, x, y, size, size);

  c.restore();

  box(c, x, y, size, size, 7, null, rgba(color, 0.65), 1);
}

/* ---------- CHARACTER COMBAT INFO ---------- */

function isSurgeHero(q) {
  const c = CH[q?.ch];

  const passive = Array.isArray(c?.p) ? c.p.join(" ") : String(c?.p || "");

  return [q?.ch, c?.n, c?.role, passive].some((value) =>
    String(value || "")
      .toLowerCase()
      .includes("surge"),
  );
}
/* ---------- CHARACTER SKILL HUD ---------- */
/* ---------- CHARACTER SKILL HUD ---------- */

function combatInfo(c, q, x) {
  const hero = CH[q.ch];
  const surgeHero = isSurgeHero(q);

  const y = BY + BH + 4;
  const h = 30;

  const accent = surgeHero ? "#ffe45c" : hero?.c || q.color || "#7c5cff";

  box(c, x - 4, y, BW + 8, h, 7, "#12101c", rgba(accent, 0.4));

  const formatTime = (ms) => `${Math.ceil(Math.max(0, ms) / 1000)}s`;

  function stat(label, value, sx, width, ratio = 1) {
    box(c, sx, y + 3, width, 24, 4, "#1d1929", rgba(accent, 0.2));

    text(c, label, sx + 5, y + 11, 6.5, "#89839e", "left", 700);

    text(c, value, sx + 5, y + 22, 10, "#f5f3ff", "left", 700);

    // Live progress bar
    box(c, sx + 5, y + 25, width - 10, 1.5, 1, "#393347", null);

    box(c, sx + 5, y + 25, (width - 10) * clamp01(ratio), 1.5, 1, accent, null);
  }

  function keyCard(key) {
    box(c, x + 151, y + 3, 75, 24, 4, "#1d1929", rgba(accent, 0.25));

    text(c, "ACTIVATE", x + 156, y + 11, 6.5, "#89839e", "left", 700);

    box(c, x + 195, y + 7, 26, 16, 4, accent, accent);

    text(c, key, x + 208, y + 18.5, 9, "#17131f", "center", 700);
  }

  // =====================================
  // CHUKNAK - SURGE
  // =====================================

  if (surgeHero) {
    stat("SURGE STACK", String(Math.floor(Number(q.stack) || 0)), x, 110);

    box(c, x + 116, y + 3, 110, 24, 4, "#282217", rgba("#ffe45c", 0.3));

    text(c, "ACTIVATE", x + 122, y + 11, 6.5, "#b6a34d", "left", 700);

    box(c, x + 191, y + 7, 29, 16, 4, "#ffe45c", "#ffe45c");

    text(c, "F", x + 205.5, y + 18.5, 9, "#211b0a", "center", 700);

    return;
  }

  // =====================================
  // TINY / DAOMINGSI
  // =====================================

  const isTiny = q.ch === 1;

  const maxDuration = isTiny
    ? Number(hero?.pDuration ?? 2.5) * 1000
    : DOUBLE_DAMAGE_DURATION;

  const maxCooldown = isTiny
    ? Number(hero?.pCooldown ?? 30) * 1000
    : DOUBLE_DAMAGE_COOLDOWN;

  // Actual remaining duration
  const durationLeft = Math.max(
    0,
    Number(isTiny ? q.block : q.doubleDamageT) || 0,
  );

  // Actual Tiny cooldown / tracked Daomingsi cooldown
  const cooldownLeft = isTiny
    ? Math.max(0, Number(q.bcd) || 0)
    : getDoubleDamageCooldown(q);

  const durationDisplay =
    durationLeft > 0 ? formatTime(durationLeft) : formatTime(maxDuration);

  const cooldownDisplay = cooldownLeft > 0 ? formatTime(cooldownLeft) : "READY";

  const durationProgress = durationLeft > 0 ? durationLeft / maxDuration : 1;

  const cooldownProgress = 1 - cooldownLeft / maxCooldown;

  // Duration
  stat("DURATION", durationDisplay, x, 72, durationProgress);

  // Cooldown
  stat("COOLDOWN", cooldownDisplay, x + 76, 72, cooldownProgress);

  // Activation key
  keyCard(isTiny ? "G" : "P");
}
/* ---------- OPPONENT SKILL ROW ---------- */

function opponentSkillRow(c, skillId, cooldown, index, x, y, w) {
  const skill = SKILLS[skillId];

  if (!skill) {
    box(c, x, y, w, 48, 7, "#171424", "rgba(255,255,255,0.07)");

    text(c, `SKILL ${index + 1}`, x + 10, y + 20, 10, "#8f89ab", "left", 700);

    text(c, "UNAVAILABLE", x + w - 10, y + 20, 8, "#6d6787", "right", 600);

    return;
  }

  const skillName = skill[0] || `Skill ${index + 1}`;
  const maxCooldown = Math.max(1, (Number(skill[2]) || 0) * 1000);
  const currentCooldown = Math.max(0, Number(cooldown) || 0);

  const fill = clamp01(1 - currentCooldown / maxCooldown);
  const ready = currentCooldown <= 0;

  const accent = ready ? "#35e0c2" : "#e06c88";

  box(c, x, y, w, 48, 7, "#171424", rgba(accent, ready ? 0.4 : 0.18));

  box(c, x + 8, y + 9, 25, 25, 5, "#231f33", "rgba(255,255,255,0.08)");

  text(c, String(index + 1), x + 20.5, y + 26, 10, "#d4cde8", "center", 700);

  text(c, skillName, x + 40, y + 19, 9.5, "#f5f3ff", "left", 700);

  text(
    c,
    ready ? "READY" : `${Math.ceil(currentCooldown / 1000)}s`,
    x + w - 9,
    y + 19,
    9,
    accent,
    "right",
    700,
  );

  box(c, x + 40, y + 29, w - 49, 4, 2, "rgba(255,255,255,0.08)", null);

  box(c, x + 40, y + 29, (w - 49) * fill, 4, 2, accent, null);
}

/* ---------- OPPONENT ULTIMATE ROW ---------- */

function opponentUltimateRow(c, energy, x, y, w) {
  const charge = clamp01((Number(energy) || 0) / 100);
  const ready = charge >= 1;

  const accent = "#7c5cff";

  box(c, x, y, w, 48, 7, "#171424", rgba(accent, ready ? 0.55 : 0.2));

  box(c, x + 8, y + 9, 25, 25, 5, "#231f33", "rgba(255,255,255,0.08)");

  text(c, "U", x + 20.5, y + 26, 10, "#b9a5ff", "center", 700);

  text(c, "ULTIMATE", x + 40, y + 19, 9.5, "#f5f3ff", "left", 700);

  text(
    c,
    ready ? "READY" : `${Math.floor(charge * 100)}%`,
    x + w - 9,
    y + 19,
    9,
    ready ? "#35e0c2" : "#b9a5ff",
    "right",
    700,
  );

  box(c, x + 40, y + 29, w - 49, 4, 2, "rgba(255,255,255,0.08)", null);

  box(
    c,
    x + 40,
    y + 29,
    (w - 49) * charge,
    4,
    2,
    ready ? "#35e0c2" : accent,
    null,
  );
}

/* ---------- RENDER ---------- */

function render(dt) {
  const p = G.me;
  const f = G.foe;
  const cfg = S;

  if (!p || !X) return;

  X.save();

  background(X, W, H, cfg, G.t);

  if (G.shake > 0) {
    G.shake -= dt;
    X.translate((R() - 0.5) * 9, (R() - 0.5) * 9);
  }

  /* TOP BAR */

  box(X, 0, 0, W, 52, "#0c0a13", "rgba(255,255,255,0.08)", 1);

  const logoCol = "#7c5cff";
  const lx0 = 18;
  const ly0 = 16;
  const ls = 6;

  [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 2],
  ].forEach(([a, b]) =>
    box(
      X,
      lx0 + a * (ls + 1),
      ly0 + b * (ls + 1),
      ls,
      ls,
      1.5,
      rgba(logoCol, 0.85),
      null,
    ),
  );

  text(X, "RIFTSTACK", 46, 32, 16, "#f5f3ff", "left", 700);
  text(X, "/", 138, 32, 14, "#5d5875", "left", 500);

  const topMode =
    {
      bot: "VERSUS",
      sprint: "40 LINES",
      solo: "SOLO",
      survival: "SURVIVAL",
      practice: "PRACTICE",
    }[G.mode] || "MATCH";

  text(X, topMode, 152, 32, 12, "#8f89ab", "left", 600);

  if (f) {
    text(X, `FIRST TO ${G.ft || S.ft}`, 445, 31, 12, "#e5b84b", "center", 700);

    text(X, String(G.wins[0]), 496, 33, 20, "#ff5d73", "center", 700);
    text(X, "-", 515, 32, 16, "#8f89ab", "center", 600);
    text(X, String(G.wins[1]), 534, 33, 20, "#5b9eff", "center", 700);
  } else {
    text(X, G.mode.toUpperCase(), 500, 32, 13, "#e5b84b", "center", 700);
  }

  const totalMs = G.prior + G.t;

  const mm = String((totalMs / 60000) | 0).padStart(2, "0");
  const ss = String(((totalMs / 1000) | 0) % 60).padStart(2, "0");
  const cs = String(Math.floor((totalMs % 1000) / 10)).padStart(2, "0");

  text(X, "MATCH TIME", 914, 31, 11, "#8f89ab", "right", 600);

  text(
    X,
    G.mode === "sprint" ? `${mm}:${ss}.${cs}` : `${mm}:${ss}`,
    982,
    32,
    16,
    "#f5f3ff",
    "right",
    700,
  );

  /* LEFT RAIL */

  const rxL = 16;
  const rwL = 192;

  const D = G.disp;
  const ease = Math.min(1, dt / 150);
  const secs = Math.max(1, Math.min(10, G.t / 1000));

  D.pps +=
    (p.times.filter((v) => v > G.t - 10000).length / secs - D.pps) * ease;

  D.apm += ((p.atk * 60000) / Math.max(5000, G.t) - D.apm) * ease;

  if (G.mode === "sprint") {
    box(X, rxL, 68, rwL, 250, 12, "#12101c", "rgba(255,255,255,0.09)");

    text(X, "40 LINES", rxL + 14, 92, 11, "#9c96b8", "left", 700);
    text(X, "SPRINT", rxL + rwL - 14, 92, 10, "#6d6787", "right", 600);

    text(
      X,
      `${Math.min(p.lines, 40)}/40`,
      rxL + 14,
      134,
      30,
      "#35e0c2",
      "left",
      700,
    );

    box(X, rxL + 14, 148, rwL - 28, 6, 3, "rgba(255,255,255,0.08)", null);

    box(
      X,
      rxL + 14,
      148,
      (rwL - 28) * clamp01(p.lines / 40),
      6,
      3,
      "#35e0c2",
      null,
    );

    text(X, "PPS", rxL + 14, 184, 10, "#8f89ab");

    text(X, D.pps.toFixed(2), rxL + 14, 210, 22, "#35e0c2", "left", 700);

    text(X, "PIECES", rxL + 108, 184, 10, "#8f89ab");

    text(X, String(p.pieces || 0), rxL + 108, 210, 22, "#f5f3ff", "left", 700);

    text(X, "SCORE", rxL + 14, 254, 10, "#8f89ab");

    text(X, String(p.score), rxL + rwL - 14, 254, 14, "#f5f3ff", "right", 700);
  } else {
    box(X, rxL, 68, rwL, 250, 12, "#12101c", "rgba(255,255,255,0.09)");

    text(X, "PERFORMANCE", rxL + 14, 92, 11, "#e06c88", "left", 700);
    text(X, "P1", rxL + rwL - 14, 92, 10, "#6d6787", "right", 600);

    box(X, rxL + 14, 104, 78, 66, 8, "#171424", "rgba(255,255,255,0.08)");

    text(X, "PPS", rxL + 24, 122, 10, "#9c96b8");

    text(X, D.pps.toFixed(2), rxL + 24, 154, 24, "#35e0c2", "left", 700);

    box(X, rxL + 100, 104, 78, 66, 8, "#171424", "rgba(255,255,255,0.08)");

    text(X, "APM", rxL + 110, 122, 10, "#9c96b8");

    text(
      X,
      String(Math.round(D.apm)),
      rxL + 110,
      154,
      24,
      "#e5b84b",
      "left",
      700,
    );

    text(X, "DAMAGE", rxL + 14, 198, 10, "#8f89ab");

    text(
      X,
      String(p.hpDealt),
      rxL + rwL - 14,
      198,
      13,
      "#f5f3ff",
      "right",
      700,
    );

    const n = Math.max(0, p.chain);

    const hot = ["#35e0c2", "#35e0c2", "#8b6dff", "#ff914d", "#ffe45c"][
      Math.min(4, n)
    ];

    text(X, "B2B", rxL + 14, 228, 10, "#8f89ab");

    text(X, `x${n}`, rxL + 14, 256, 24, hot, "left", 700);

    box(X, rxL + 116, 236, 62, 22, 6, "#171424", "rgba(255,255,255,0.09)");

    text(X, `BEST x${p.best}`, rxL + 147, 251, 10, "#9c96b8", "center", 600);

    // Character + Skills card
    const c = CH[p.ch];

    box(X, rxL, 330, rwL, 280, 12, "#12101c", "rgba(255,255,255,0.09)");

    characterPortrait(
      X,
      c?.art,
      rxL + 14,
      340,
      42,
      c?.c || p.color || "#7c5cff",
      c?.n?.charAt(0) || "?",
    );

    const heroName = c?.n || "Unknown Hero";

    text(X, heroName, rxL + 66, 367, 14, "#f5f3ff", "left", 700);

    text(X, c?.p?.[0] || "PASSIVE", rxL + 14, 392, 10, "#e06c88", "left", 600);

    // Universal skills and ultimate remain unchanged
    [0, 1, 2].forEach((i) => {
      const sy = 396 + i * 66;
      const isUlt = i === 2;

      const skill = SKILLS[p.order?.[i]];

      const fill = isUlt
        ? p.energy / 100
        : skill
          ? 1 - p.cd[i] / (skill[2] * 1000)
          : 0;

      const ready = fill >= 1;

      const kLabel = keyBadge(S.keys[["s1", "s2", "ult"][i]]);

      const sName = isUlt
        ? ULT_NAMES[p.ult] || "Ultimate"
        : skill?.[0] || "Skill";

      const accent = isUlt ? "#7c5cff" : "#e06c88";

      box(
        X,
        rxL + 12,
        sy,
        rwL - 24,
        60,
        8,
        "#171424",
        rgba(accent, ready ? 0.45 : 0.14),
      );

      box(X, rxL + 20, sy + 8, 44, 18, 4, "#231f33", "rgba(255,255,255,0.08)");

      text(X, kLabel, rxL + 42, sy + 21, 9, "#d4cde8", "center", 700);

      text(X, sName, rxL + 72, sy + 21, 11, "#f5f3ff", "left", 700);

      text(X, "CHARGE", rxL + 20, sy + 39, 8.5, "#7c7696", "left", 600);

      text(
        X,
        ready
          ? "READY"
          : isUlt
            ? `${p.energy | 0}%`
            : `${Math.ceil(p.cd[i] / 1000)}s`,
        rxL + rwL - 20,
        sy + 39,
        9.5,
        ready ? "#35e0c2" : "#9c96b8",
        "right",
        700,
      );

      box(X, rxL + 20, sy + 46, rwL - 40, 4, 2, "rgba(255,255,255,0.08)", null);

      box(
        X,
        rxL + 20,
        sy + 46,
        (rwL - 40) * clamp01(fill),
        4,
        2,
        ready ? "#35e0c2" : accent,
        null,
      );
    });
  }

  /* PLAYER BOARDS + HEADERS */

  for (const [q, me] of [
    [p, 1],
    [f, 0],
  ]) {
    if (!q) continue;

    const x = bx(me);

    const displayName = me ? S.username || "Player" : q.username || "Opponent";

    box(X, x - 4, 68, BW + 8, 52, 12, "#12101c", rgba(q.color, 0.25));

    avatar(X, x + 8, 78, 32, q.color, displayName.charAt(0).toUpperCase());

    text(X, displayName, x + 48, 99, 15, "#f5f3ff", "left", 700);

    text(
      X,
      me ? "P1" : G.online ? "ONLINE" : `AI · ${S.diff}`,
      x + BW - 6,
      99,
      10,
      "#8f89ab",
      "right",
      700,
    );

    const pending = q.pend.reduce((s, a) => s + a.n, 0);

    if (pending > 0) {
      const barH = Math.min(BH, pending * (BH / 20));

      box(X, x - 8, BY + BH - barH, 4, barH, 2, "#ff5d73", null);
    }

    X.save();

    if (q.earthquake > 0) {
      // EARTHQUAKE: CRAZY SPINNING BOARD
      const elapsed = Math.max(0, 4000 - q.earthquake);

      // Board center
      const centerX = x + BW / 2;
      const centerY = BY + BH / 2;

      // Strong random-looking movement
      const shakeX = Math.sin(G.t / 8) * 9;
      const shakeY = Math.cos(G.t / 10) * 9;

      // Continuous spinning + unstable wobble
      const spin = elapsed * 0.0035;
      const wobble = Math.sin(G.t / 35) * 0.25;

      // Board size pulse
      const scale = 1 + Math.sin(G.t / 30) * 0.035;

      X.translate(shakeX, shakeY);

      // Rotate around board center
      X.translate(centerX, centerY);
      X.rotate(spin + wobble);
      X.scale(scale, scale);
      X.translate(-centerX, -centerY);
    }

    const bCfg =
      q.stack || q.surgeT
        ? {
            ...cfg,
            style: q.surgeT ? "neon" : cfg.style,
            border: "#ffe45c",
          }
        : cfg;

    board(X, q, x, BY, CELL, bCfg);

    // Overlays clipped to board
    X.save();

    pathRound(X, x, BY, BW, BH, 7);
    X.clip();

    if (q.blackout > 0) {
      X.fillStyle = "rgba(5,5,10,0.96)";
      X.fillRect(x, BY, BW, BH);

      glowText(X, "BLACKOUT", x + BW / 2, BY + 220, 24, "#ffffff", "center");

      text(
        X,
        `${(q.blackout / 1000).toFixed(1)}s`,
        x + BW / 2,
        BY + 250,
        16,
        "#9c96b8",
        "center",
      );
    }

    if (q.frozen > 0) {
      X.fillStyle = "rgba(191,233,255,0.28)";
      X.fillRect(x, BY, BW, BH);

      box(
        X,
        x + 22,
        BY + 202,
        BW - 44,
        54,
        9,
        "rgba(14,28,48,0.9)",
        "#bfe9ff",
        1.25,
      );

      text(
        X,
        `❄ FROZEN ${(q.frozen / 1000).toFixed(1)}s`,
        x + BW / 2,
        BY + 236,
        18,
        "#dff4ff",
        "center",
        700,
      );
    }

    X.restore();
    X.restore();

    if (q.earthquake > 0) {
      glowText(X, "EARTHQUAKE!", x + BW / 2, BY + 24, 15, "#ffe45c", "center");
    } else if (q.surgeT > 0) {
      box(X, x - 5, BY - 5, BW + 10, BH + 10, 10, null, "#ffe45c", 2.5);

      glowText(
        X,
        "SURGE ATTACK!",
        x + BW / 2,
        BY + 24,
        15,
        "#ffe45c",
        "center",
      );
    }

    if (q.brk > 0) {
      glowText(X, "B2B BREAK", x + BW / 2, BY + 64, 19, "#ff5d73", "center");
    }

    if (q.act > 0 || q.shield || q.immune || q.block) {
      box(X, x - 2, BY - 2, BW + 4, BH + 4, 9, null, q.color, 2.5);
    }

    if (q.msgT > 0) {
      glowText(X, q.msg, x + BW / 2, BY + 44, 16, q.color, "center");
    }

    // Combat info directly below each board
    combatInfo(X, q, x);
  }

  /* CENTER RAIL */

  const cx = 468;
  const cw = 102;

  // HOLD
  box(X, cx, 68, cw, 92, 12, "#12101c", "rgba(255,255,255,0.09)");

  text(X, "HOLD", cx + cw / 2, 86, 10, "#8f89ab", "center", 700);

  box(X, cx + 8, 94, cw - 16, 58, 8, "#0e0c16", "rgba(255,255,255,0.06)");

  if (S.showHold && p.hold != null) {
    mini(X, p.hold, cx + cw / 2, 123, 12.5, cfg);
  } else {
    text(X, "EMPTY", cx + cw / 2, 127, 9.5, "#645f7a", "center", 600);
  }

  // NEXT (01..05)
  const nextCount = Math.min(5, S.nextN || 5);

  box(X, cx, 170, cw, 344, 12, "#12101c", "rgba(255,255,255,0.09)");

  text(X, "NEXT", cx + cw / 2, 188, 10, "#8f89ab", "center", 700);

  p.q.slice(0, nextCount).forEach((t, i) => {
    const sy = 198 + i * 61;

    box(X, cx + 8, sy, cw - 16, 54, 8, "#171424", "rgba(255,255,255,0.08)");

    text(
      X,
      String(i + 1).padStart(2, "0"),
      cx + 14,
      sy + 18,
      9,
      "#6d6787",
      "left",
      700,
    );

    mini(X, t, cx + cw / 2 + 6, sy + 30, i === 0 ? 12 : 10, cfg);
  });

  // VS / MODE BADGE
  const modeBadge =
    {
      bot: "VS",
      sprint: "40L",
      solo: "SOLO",
      survival: `W${G.wave}`,
      practice: "PRAC",
    }[G.mode] || "VS";

  const modeSub =
    {
      bot: "PLAYER VS AI",
      sprint: `${Math.min(p.lines, 40)} / 40 LINES`,
      solo: `LEVEL ${1 + ((p.lines / 10) | 0)}`,
      survival: `WAVE ${G.wave}`,
      practice: "T-SPIN DRILL",
    }[G.mode] || "";

  box(X, cx, 524, cw, 86, 12, "#161321", "rgba(229,184,75,0.28)");

  text(X, modeBadge, cx + cw / 2, 562, 24, "#e5b84b", "center", 700);

  text(X, modeSub, cx + cw / 2, 588, 8.5, "#9c96b8", "center", 600);

  /* RIGHT RAIL - OPPONENT INFORMATION + SKILLS */

  const rxR = 824;
  const rwR = 160;

  if (f) {
    box(X, rxR, 68, rwR, 532, 12, "#12101c", "rgba(255,255,255,0.09)");

    box(X, rxR + 18, 68, 42, 3, 2, "#7c5cff", null);

    text(
      X,
      G.online ? "OPPONENT" : "AI OPPONENT",
      rxR + 14,
      92,
      9.5,
      "#8f89ab",
      "left",
      700,
    );

    if (!G.online) {
      box(X, rxR + rwR - 54, 79, 40, 18, 4, "#1b172b", "rgba(255,255,255,0.1)");

      text(
        X,
        String(S.diff || "EASY").toUpperCase(),
        rxR + rwR - 34,
        91,
        8.5,
        "#b6b0cf",
        "center",
        700,
      );
    }

    // Opponent identity
    avatar(X, rxR + 14, 108, 34, f.color, f.name[0]);

    text(X, f.name, rxR + 56, 131, 14, "#f5f3ff", "left", 700);

    const status = f.dead
      ? "OUT"
      : f.pend.length
        ? "UNDER FIRE"
        : f.combo > 0
          ? "COMBO"
          : "STACKING";

    const statusCol = f.dead
      ? "#ff5d73"
      : f.pend.length
        ? "#ff914d"
        : "#35e0c2";

    box(
      X,
      rxR + 14,
      154,
      rwR - 28,
      28,
      7,
      rgba(statusCol, 0.12),
      rgba(statusCol, 0.35),
    );

    text(X, "STATUS", rxR + 22, 172, 8.5, "#8f89ab", "left", 700);

    text(X, `• ${status}`, rxR + rwR - 22, 172, 9.5, statusCol, "right", 700);

    // Score
    box(X, rxR + 14, 194, 63, 62, 8, "#171424", "rgba(255,255,255,0.08)");

    text(X, "SCORE", rxR + 22, 212, 8.5, "#8f89ab");

    text(X, String(f.score), rxR + 22, 242, 20, "#f5f3ff", "left", 700);

    // Sent
    box(X, rxR + 83, 194, 63, 62, 8, "#171424", "rgba(255,255,255,0.08)");

    text(X, "SENT", rxR + 91, 212, 8.5, "#8f89ab");

    text(X, String(f.sent), rxR + 91, 242, 20, "#f5f3ff", "left", 700);

    // Character and ultimate information
    box(
      X,
      rxR + 14,
      268,
      rwR - 28,
      108,
      9,
      "#171424",
      "rgba(255,255,255,0.08)",
    );

    const b = CH[f.ch];

    text(X, "ARCHETYPE", rxR + 22, 288, 8.5, "#7c7696");

    text(
      X,
      b?.role || "UNKNOWN",
      rxR + rwR - 22,
      288,
      10,
      "#7b9cff",
      "right",
      700,
    );

    text(X, "ULTIMATE", rxR + 22, 312, 8.5, "#7c7696");

    text(
      X,
      ULT_NAMES[f.ult] || "Ultimate",
      rxR + rwR - 22,
      312,
      10.5,
      "#f5f3ff",
      "right",
      700,
    );

    text(X, "ENERGY", rxR + 22, 336, 8.5, "#7c7696");

    text(
      X,
      `${f.energy | 0}%`,
      rxR + rwR - 22,
      336,
      10.5,
      "#d4cde8",
      "right",
      700,
    );

    box(X, rxR + 22, 344, rwR - 44, 4, 2, "rgba(255,255,255,0.08)", null);

    box(
      X,
      rxR + 22,
      344,
      (rwR - 44) * clamp01(f.energy / 100),
      4,
      2,
      "#7c5cff",
      null,
    );

    // Opponent skills section
    text(X, "OPPONENT ABILITIES", rxR + 14, 400, 9, "#b6b0cf", "left", 700);

    opponentSkillRow(X, f.order?.[0], f.cd?.[0], 0, rxR + 12, 410, rwR - 24);

    opponentSkillRow(X, f.order?.[1], f.cd?.[1], 1, rxR + 12, 465, rwR - 24);

    opponentUltimateRow(X, f.energy, rxR + 12, 520, rwR - 24);

    const opponentSkills = f.order || [];

    const readyCount = opponentSkills.filter(
      (_, i) => (f.cd?.[i] || 0) <= 0,
    ).length;

    text(
      X,
      `${readyCount}/2 SKILLS READY`,
      rxR + rwR / 2,
      585,
      9,
      readyCount === 2 ? "#35e0c2" : "#8f89ab",
      "center",
      700,
    );
  } else {
    // Solo mode panel
    box(X, rxR, 68, rwR, 260, 12, "#12101c", "rgba(255,255,255,0.09)");

    text(
      X,
      G.mode === "sprint" ? "LINES LEFT" : "LINES CLEARED",
      rxR + 14,
      94,
      9.5,
      "#8f89ab",
      "left",
      700,
    );

    text(
      X,
      String(G.mode === "sprint" ? Math.max(0, 40 - p.lines) : p.lines),
      rxR + 14,
      138,
      34,
      "#35e0c2",
      "left",
      700,
    );

    text(X, "TIME", rxR + 14, 178, 9.5, "#8f89ab");

    text(X, `${(G.t / 1000) | 0}s`, rxR + 14, 206, 22, "#f5f3ff", "left", 700);

    if (G.mode === "sprint") {
      const bt = S.bestSprint;

      text(X, "PERSONAL BEST", rxR + 14, 248, 9.5, "#8f89ab");

      text(
        X,
        bt ? `${(bt / 1000).toFixed(2)}s` : "--",
        rxR + 14,
        276,
        18,
        "#e5b84b",
        "left",
        700,
      );
    } else if (G.mode === "solo") {
      text(X, "PERSONAL BEST", rxR + 14, 248, 9.5, "#8f89ab");

      text(X, String(S.best), rxR + 14, 276, 18, "#e5b84b", "left", 700);
    } else if (G.mode === "practice") {
      text(X, "DRILL", rxR + 14, 248, 9.5, "#35e0c2");

      text(X, "T · T-spin drill", rxR + 14, 272, 11, "#f5f3ff", "left", 600);
    }
  }

  /* PARTICLES */

  for (const o of G.pr) {
    if (o.age < 0) continue;

    const k = o.age / o.dur;

    const x = o.rain ? o.x1 : o.x0 + (o.x1 - o.x0) * k;

    const y = o.rain
      ? -40 + (o.y1 + 40) * k * k
      : 300 + (o.y1 - 300) * k - Math.sin(k * Math.PI) * 170;

    X.save();

    X.translate(x, y);
    X.rotate(k * 9);

    X.fillStyle = "#9c7b66";
    X.strokeStyle = o.p ? o.p.color : "#ff914d";
    X.lineWidth = 1.75;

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

  /* FX */

  G.fx = G.fx.filter((e) => (e.life -= dt) > 0);

  for (const e of G.fx) {
    if (e.orb) {
      const k = 1 - e.life / 500;

      const x = e.x0 + (e.x1 - e.x0) * k;
      const y = 300 - Math.sin(k * Math.PI) * 180;

      avatar(X, x - 14, y - 14, 28, e.c, e.n);
    } else if (e.text) {
      glowText(
        X,
        e.text,
        e.x,
        e.y - (900 - e.life) / 15,
        30,
        e.c,
        "center",
        12,
      );
    } else {
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      box(X, e.x, e.y, 4, 4, 1.5, e.c, null);
    }
  }

  /* FLASH */

  if (G.flash > 0) {
    G.flash -= dt;

    X.fillStyle = `rgba(255,93,115,${clamp01(G.flash / 900) * 0.45})`;
    X.fillRect(0, 0, W, H);
  }

  /* BOTTOM BAR */

  box(X, 0, H - 30, W, 30, "#0c0a13", "rgba(255,255,255,0.08)", 1);

  text(X, "07   /   MATCH HUD", 18, H - 10, 10, "#6d6787", "left", 600);

  if (!G.online) {
    box(X, 466, H - 24, 34, 18, 4, "#1b172b", "rgba(255,255,255,0.12)");

    text(X, "ESC", 483, H - 11, 9, "#e5b84b", "center", 700);

    text(X, "PAUSE", 508, H - 11, 10, "#9c96b8", "left", 700);
  }

  text(
    X,
    S.fps
      ? `${Math.round(1000 / Math.max(1, dt))} FPS`
      : f
        ? "PLAYER VS AI"
        : G.mode.toUpperCase(),
    982,
    H - 10,
    10,
    "#e06c88",
    "right",
    700,
  );

  /* PAUSE / GAME OVER */

  if ((G.over || G.paused) && G.mode !== "sprint") {
    X.fillStyle = "rgba(8,7,14,0.84)";
    X.fillRect(0, 0, W, H);

    box(X, 240, 195, 520, 260, 14, "#12101c", "rgba(124,92,255,0.45)", 1.25);

    glowText(X, G.over || "Paused", W / 2, 272, 46, "#f5f3ff", "center", 12);

    text(
      X,
      G.over
        ? `${G.matchOver ? "Backspace · Rematch" : "Next round starts shortly"}   ·   M · Main Menu`
        : "Esc · Resume   ·   Backspace · Restart   ·   M · Main Menu",
      W / 2,
      332,
      13,
      "#35e0c2",
      "center",
      600,
    );

    if (G.over) {
      text(
        X,
        `Score ${p.score}   ·   Lines ${p.lines}   ·   Damage ${p.sent}`,
        W / 2,
        382,
        16,
        "#b6b0cf",
        "center",
        600,
      );
    }
  }

  /* BOARD SWAP */

  if (G.swap > 0) {
    X.fillStyle = `rgba(124,92,255,${clamp01(G.swap / 1800) * 0.55})`;
    X.fillRect(0, 0, W, H);

    glowText(X, "⇄ BOARD SWAP", W / 2, H / 2, 44, "#ffffff", "center", 16);
  }

  X.restore();
}

export { render, background, board };
