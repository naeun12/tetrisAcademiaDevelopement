/** @format */

import React from "react";
import { SKILLS } from "../characters.js";

const ICON = [
  "/skills/LineStrike.jpeg",
  "/skills/HoldLock.jpeg",
  "/skills/DamageShield.jpeg",
  "/skills/BoardUndo.jpeg",
  "/skills/DoubleDamage.jpeg",
];

export default function SkillIcon({ index }) {
  return (
    <img
      className='skill-icon'
      src={ICON[index]}
      alt={SKILLS[index]?.[0] || "Skill"}
    />
  );
}
