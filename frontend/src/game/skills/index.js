/** @format */

import { SKILLS, ULTIMATES } from "../../characters.js";
import { G, S, io } from "../state.js";
import { say } from "../board.js";

// Helpers
import {
  consumeSkillCooldown,
  canUseUltimate,
  consumeUltimate,
  showUltimateCard,
  isSkillDeflected,
} from "./helpers.js";

import { ULT_CONFIG } from "./config.js";

// Universal skills
import { useLineStrike } from "./universal/lineStrike.js";
import { useHoldLock } from "./universal/holdLock.js";
import { useDamageShield } from "./universal/damageShield.js";
import { useBoardUndo } from "./universal/boardUndo.js";

// Character skills
import { block } from "./character/tiny/skillDeflect.js";
import { useDoubleDamage } from "./character/Daomingsi/doubleDamage.js";

// Ultimates
import { useFrozen } from "./ultimate/frozen.js";
import { useSwapBoard } from "./ultimate/swapBoard.js";
import { useBlackout } from "./ultimate/blackout.js";
import { useEarthquake } from "./ultimate/earthquake.js";

// =====================================
// GET OPPONENT
// =====================================

function getOpponent(p) {
  return p === G.me ? G.foe : G.me;
}

// =====================================
// NORMAL SKILL DISPATCHER
// =====================================

function useNormalSkill(p, i) {
  if (!p.cd || p.cd[i] > 0) return;

  const k = p.order?.[i];
  const o = getOpponent(p);

  if (k == null || !SKILLS[k]) return;

  let cancelled = false;
  let success = false;

  if (k === 0 || k === 1) {
    if (!o) return;
    cancelled = isSkillDeflected(o, p);
  }

  switch (k) {
    case 0:
      success = useLineStrike(p, o, cancelled);
      break;

    case 1:
      success = useHoldLock(p, o, cancelled);
      break;

    case 2:
      success = useDamageShield(p);
      break;

    case 3:
      success = useBoardUndo(p);
      break;

    default:
      return;
  }

  if (!success) return;

  consumeSkillCooldown(p, i, k);

  if (!cancelled) {
    say(p, SKILLS[k][0]);
  }

  io.fx("skill", p);
  io.announce(p, "skill");
}

// =====================================
// CHARACTER SKILL
// =====================================

function useCharacterSkill(p) {
  if (p.ch === 2) {
    return useDoubleDamage(p);
  }
}

// =====================================
// ULTIMATE DISPATCHER
// =====================================

function useUltimate(p) {
  const o = getOpponent(p);
  const ultId = p.ult;

  const ult = ULTIMATES.find((u) => u.id === ultId);
  const config = ULT_CONFIG[ultId];

  if (!canUseUltimate(p, o, ult, config)) return;

  const cancelled = isSkillDeflected(o, p);

  consumeUltimate(p, config);

  switch (ultId) {
    case "frozen":
      useFrozen(p, o, config, cancelled);
      break;

    case "swap":
      useSwapBoard(p, o, config, cancelled);
      break;

    case "blackout":
      useBlackout(p, o, config, cancelled);
      break;

    case "earthquake":
      useEarthquake(p, o, config, cancelled);
      break;

    default:
      return;
  }

  showUltimateCard(p, ultId);

  io.announce(p, "ult");

  if (S.shake) G.shake = 400;
}

// =====================================
// MAIN SKILL ENTRY
// =====================================

export function skill(p, i) {
  if (G.mode === "sprint") return;
  if (!p || G.over || G.paused || p.dead) return;

  // Universal skill slots
  if (i === 0 || i === 1) {
    useNormalSkill(p, i);
    return;
  }

  // Daomingsi character skill
  if (i === 4) {
    useCharacterSkill(p);
    return;
  }

  // Ultimate key
  if (i >= 2 && i !== 4) {
    useUltimate(p);
  }
}

// =====================================
// EXPORTS
// =====================================

export { block };
