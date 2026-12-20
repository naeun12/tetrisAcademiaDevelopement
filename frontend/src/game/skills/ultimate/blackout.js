/** @format */

import { io } from "../../state.js";
import { say } from "../../board.js";

export function useBlackout(p, o, config, cancelled) {
  if (!p || !o || !config) return;

  if (cancelled) {
    say(p, "BLACKOUT CANCELLED!");
  } else {
    o.blackout = config.duration;
    say(o, "BLACKOUT!");
  }

  io.fx("ult", p);
}
