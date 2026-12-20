/** @format */

import { io } from "../../state.js";
import { say } from "../../board.js";

export function useFrozen(p, o, config, cancelled) {
  if (!p || !o || !config) return;

  if (cancelled) {
    say(p, "FROZEN CANCELLED!");
  } else {
    o.frozen = config.duration;

    say(o, "FROZEN!");

    io.fx("freeze", o);
    io.announce(p, "frozen");
  }

  io.fx("ult", p);
}
