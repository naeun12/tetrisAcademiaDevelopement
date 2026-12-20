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

    box(c, sx + 5, y + 25, width - 10, 1.5, 1, "#393347", null);

    box(c, sx + 5, y + 25, (width - 10) * clamp01(ratio), 1.5, 1, accent, null);
  }

  function keyCard(key) {
    box(c, x + 151, y + 3, 75, 24, 4, "#1d1929", rgba(accent, 0.25));

    text(c, "ACTIVATE", x + 156, y + 11, 6.5, "#89839e", "left", 700);

    box(c, x + 195, y + 7, 26, 16, 4, accent, accent);

    text(c, key, x + 208, y + 18.5, 9, "#17131f", "center", 700);
  }

  if (surgeHero) {
    stat("SURGE STACK", String(Math.floor(Number(q.stack) || 0)), x, 110);

    box(c, x + 116, y + 3, 110, 24, 4, "#282217", rgba("#ffe45c", 0.3));

    text(c, "ACTIVATE", x + 122, y + 11, 6.5, "#b6a34d", "left", 700);

    box(c, x + 191, y + 7, 29, 16, 4, "#ffe45c", "#ffe45c");

    text(c, "F", x + 205.5, y + 18.5, 9, "#211b0a", "center", 700);

    return;
  }

  const isTiny = q.ch === 1;

  const maxDuration = isTiny
    ? Number(hero?.pDuration ?? 2.5) * 1000
    : DOUBLE_DAMAGE_DURATION;

  const maxCooldown = isTiny
    ? Number(hero?.pCooldown ?? 30) * 1000
    : DOUBLE_DAMAGE_COOLDOWN;

  const durationLeft = Math.max(
    0,
    Number(isTiny ? q.block : q.doubleDamageT) || 0,
  );

  const cooldownLeft = isTiny
    ? Math.max(0, Number(q.bcd) || 0)
    : getDoubleDamageCooldown(q);

  const durationDisplay =
    durationLeft > 0 ? formatTime(durationLeft) : formatTime(maxDuration);

  const cooldownDisplay = cooldownLeft > 0 ? formatTime(cooldownLeft) : "READY";

  const durationProgress = durationLeft > 0 ? durationLeft / maxDuration : 1;

  const cooldownProgress = 1 - cooldownLeft / maxCooldown;

  stat("DURATION", durationDisplay, x, 72, durationProgress);

  stat("COOLDOWN", cooldownDisplay, x + 76, 72, cooldownProgress);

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

/*
  Keep the rest of your original render() function unchanged.
  The import fix above resolves the missing identifiers only if
  all three exports exist in doubleDamage.js.
*/

function render(dt) {
  // Paste your original render() function body here unchanged.
}

export { render, background, board };
