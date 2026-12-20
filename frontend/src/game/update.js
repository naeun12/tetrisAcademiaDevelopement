/** @format */

import { BX, BOTS } from "../characters.js";
import { hits } from "../rules.js";
import { G, S, R, bx, io, save, isActionDown, SURGE } from "./state.js";
import { height, topout } from "./player.js";
import { move, drop } from "./movement.js";
import { block, skill } from "./skills/index.js";
import { lockPiece } from "./board.js";
import { attack, hurt, land, surge } from "./combat.js";
import { botStep } from "./bot.js";

export function update(dt) {
  const p = G.me;
  const f = G.foe;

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
      "doubleDamageT",
      "doubleDamageCD",
      "frozen",
      "blackout",
      "earthquake",
      "jam",
      "ucd",
    ]) {
      q[k] = Math.max(0, q[k] - dt);
    }

    if (!q.shieldT) q.shield = 0;
  }

  const fast = p.ch == 2 && p.act > 0;
  const dir = isActionDown("left") ? -1 : isActionDown("right") ? 1 : 0;

  if (dir && !p.frozen) {
    G.das += dt;

    if (G.das > (fast ? 40 : S.das * (p.ch == 2 ? 0.8 : 1))) {
      G.arr += dt;
      const a = fast ? 0 : S.arr;

      if (!a) {
        while (move(p, dir, 0));
      } else {
        while (G.arr >= a) {
          G.arr -= a;
          move(p, dir, 0);
        }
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
              G.mode == "sprint"
                ? 0
                : G.mode == "solo"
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

  // SECOND CHANCE SAFETY: current piece may temporarily be null
  const c = p.cur;

  if (
    c &&
    hits(p.b, c.t, c.r, c.x, c.y + 1) &&
    G.mode != "practice" &&
    !p.frozen
  ) {
    p.lock += dt;

    if (p.lock > 500) lockPiece(p);
  }

  if (f && !f.dead) {
    if (!f.frozen) botStep(f, dt);

    for (const o of G.pr) {
      if (o.p == p && !o.seen && o.age > o.dur * 0.4) {
        o.seen = 1;

        if (R() < f.bot.power - 0.2) block(f);
      }
    }

    if (
      f.stack &&
      !f.dead &&
      (f.stack >= SURGE.botAt[S.diff] ||
        f.stack >= p.hp ||
        f.hp < 30 ||
        f.b[10].some((v) => v))
    ) {
      surge(f);
    }

    G.think += dt;

    if (G.think > BX[S.diff][1]) {
      G.think = 0;

      const threat = p.act > 0 || f.pend.length || G.pr.some((o) => o.p == p);

      // AI ULTIMATE
      if (
        f.energy >= 100 &&
        (f.ult == "frozen" ||
          f.ult === "blackout" ||
          f.ult === "earthquake" ||
          height(f.b) - height(p.b) >= 4)
      ) {
        skill(f, 2);
      } else {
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

      if (G.wave > 2) {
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
      }

      G.next = G.t + Math.max(2800, 7000 - G.wave * 500);
    }
  }

  p.maxCombo = Math.max(p.maxCombo || 0, p.combo);

  if (p.dead) {
    G.over = f ? "DEFEAT" : "GAME OVER";
  } else if (f && f.dead) {
    G.over = "VICTORY";
  } else if (G.mode === "sprint" && p.lines >= 40) {
    G.over = "COMPLETE";
  }

  if (G.over) {
    if (G.mode === "sprint" && G.over === "COMPLETE") {
      G.sprintTime = G.t;

      if (!S.bestSprint || G.t < S.bestSprint) {
        S.bestSprint = Math.round(G.t);
        G.newBest = true;
        save();
      }
    }

    if (G.mode == "solo" && p.score > S.best) {
      S.best = p.score;
      save();
    }

    io.fx(G.over === "COMPLETE" ? "victory" : "gameover");
  }
}
