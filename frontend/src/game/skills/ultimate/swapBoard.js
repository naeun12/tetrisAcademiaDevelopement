/** @format */

import { G, io } from "../../state.js";
import { say } from "../../board.js";
import { spawn } from "../../player.js";

export function useSwapBoard(p, o, config, cancelled) {
  if (!p || !o || !config) return;

  if (cancelled) {
    say(p, "SWAP BOARD CANCELLED!");
    io.fx("ult", p);
    return;
  }

  [p.b, o.b] = [o.b, p.b];

  for (const q of [p, o]) {
    const held = q.held;

    q.plan = null;
    spawn(q, q.cur.t);
    q.held = held;

    say(q, "BOARDS SWAPPED!");
  }

  G.swap = config.duration;

  io.fx("ult", p);
  io.fx("swap", p);
  io.announce(p, "swap");
}
