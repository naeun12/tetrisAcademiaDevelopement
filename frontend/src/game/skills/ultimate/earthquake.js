/** @format */

import { io } from "../../state.js";
import { say } from "../../board.js";

export function useEarthquake(p, o, config, cancelled) {
  if (!p || !o || !config) return;

  if (cancelled) {
    say(p, "EARTHQUAKE CANCELLED!");
  } else {
    o.earthquake = config.duration;
    say(o, "EARTHQUAKE!");
  }

  io.fx("ult", p);
}
