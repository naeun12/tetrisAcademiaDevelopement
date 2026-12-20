/** @format */

import React, { useState } from "react";
import { SKILLS } from "../characters.js";
import SkillIcon from "./SkillIcon.jsx";

export default function SkillPool({ selected = [], title, onToggle }) {
  const safeSelected = Array.isArray(selected) ? selected : [];
  const [spinningIndex, setSpinningIndex] = useState(null);

  const handleClick = (j) => {
    setSpinningIndex(null);
    requestAnimationFrame(() => setSpinningIndex(j));
    onToggle(j);
  };

  return (
    <section className=' rs-container '>
      <h3 className='skill-pool-title'>{title}</h3>

      <div className='grid rs-container'>
        {SKILLS.map((s, j) => {
          const slot = safeSelected.indexOf(j);
          const isOn = slot >= 0;
          const isLocked = !isOn && safeSelected.length >= 2;

          return (
            <button
              key={j}
              type='button'
              className={`skill${isOn ? " on" : ""}${spinningIndex === j ? " is-spin" : ""}`}
              aria-pressed={isOn}
              disabled={isLocked}
              onClick={() => handleClick(j)}
              onAnimationEnd={() => {
                if (spinningIndex === j) setSpinningIndex(null);
              }}>
              <span className='skill-icon-wrap'>
                <SkillIcon index={j} />
              </span>

              <b className='skill-name'>{s[0]}</b>

              <small className='skill-desc'>
                {s[1]}. Cooldown {s[2]}s.
              </small>

              {isOn && <em className='skill-slot'>Skill {slot + 1}</em>}
            </button>
          );
        })}
      </div>

      <p className='chosen' aria-live='polite'>
        Equipped ({safeSelected.length}/2):{" "}
        {safeSelected
          .filter((j) => SKILLS[j])
          .map((j) => SKILLS[j][0])
          .join(" + ") || "none yet"}
      </p>
    </section>
  );
}
