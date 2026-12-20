/** @format */

import { G, S, R, io, play } from "./state.js";
import { gain, say } from "./board.js";
import { topout } from "./player.js";
import { consumeSurge } from "./skills/character/chuknak/surge.js";
import { isDoubleDamageActive } from "./skills/character/Daomingsi/doubleDamage.js";
export function attack(from, to, d) {
  if (!to || to.dead || d <= 0) return;

  // DAOMINGSI - DOUBLE DAMAGE
  if (from && from.ch === 2 && isDoubleDamageActive(from)) {
    d *= 2;
  }

  if (to.guard > 0) {
    const blocked = Math.min(d, to.guard);
    to.guard -= blocked;
    d -= blocked;
  }

  if (d <= 0) return;

  to.pend.push({
    n: d,
    at: G.t + 1000,
  });

  if (to == G.me) {
    io.fx("incoming");
    if (S.shake) G.shake = 250;
  }

  say(to, "INCOMING +" + d);
}

export function hurt(p, d) {
  if (!p || p.dead || d <= 0) return;

  if (p.immune > 0) return;

  if (p.shieldT > 0) {
    const blocked = Math.min(d, p.shield);
    p.shield -= blocked;
    d -= blocked;

    if (d <= 0) return;
  }

  if (p.guard > 0) {
    const blocked = Math.min(d, p.guard);
    p.guard -= blocked;
    d -= blocked;
  }

  if (d <= 0) return;

  p.hp = Math.max(0, p.hp - d);
  p.hpDealt += d;

  if (p.hp <= 0) {
    const revived = topout(p);

    if (!revived) {
      say(p, "KNOCKOUT");
    }
  }
  if (p == G.me) {
    io.fx("hurt");
    if (S.shake) G.shake = 350;
  }
}

export function land(p, n) {
  if (!p || p.dead || n <= 0) return;

  if (p.immune > 0) return;

  let d = n;

  if (p.shieldT > 0 && p.shield > 0) {
    const blocked = Math.min(d, p.shield);
    p.shield -= blocked;
    d -= blocked;
  }

  if (d <= 0) return;

  hurt(p, d);
}
export function surge(p) {
  if (G.mode === "sprint") return;
  if (!p || p.dead || G.over || G.paused) return;

  const damage = consumeSurge(p);

  if (damage <= 0) {
    if (p === G.me) say(p, "NO STACK DAMAGE!");
    return;
  }

  const foe = p === G.me ? G.foe : G.me;
  if (!foe) return;

  p.surgeT = 1500;

  attack(p, foe, damage);

  say(p, damage + " STACK DAMAGE SENT!");

  io.announce(p, "surge");
  io.fx("surge", p);
}
