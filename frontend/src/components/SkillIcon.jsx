/** @format */

import React from "react";
import { SKILLS } from "../characters.js";

const BASE = import.meta.env.BASE_URL;

const ICON = [
  `${BASE}skills/LineStrike.jpeg`,
  `${BASE}skills/HoldLock.jpeg`,
  `${BASE}skills/DamageShield.jpeg`,
  `${BASE}skills/BoardUndo.jpeg`,
  `${BASE}skills/DoubleDamage.jpeg`,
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
