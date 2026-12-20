/** @format */

import React from "react";
import { CH, SKILLS } from "../characters.js";
import { ULTIMATES } from "../data/ultimate.js";
import Portrait from "./Portrait.jsx";
import SkillIcon from "./SkillIcon.jsx";

const PASSIVE = (i) =>
  i === 1
    ? [
        "Block",
        "Press G to block skill damage, except Surge, for 2.5s (12s cooldown). Also takes 20% less skill damage.",
      ]
    : CH[i].p;

function Side({ who, sideClass, character, skills, ultimate, showUltimate }) {
  const c = CH[character];

  if (!c) return null;

  const [passiveName, passiveDesc] = PASSIVE(character);
  const ultEntry = ULTIMATES[ultimate];

  return (
    <article
      className={`panel  ${sideClass}`}
      style={{ "--c": c.c }}
      aria-label={`${who} loadout`}>
      <header className='side-head'>
        <span className='side-tag'>{who}</span>
      </header>

      <div className='side-portrait'>
        <Portrait i={character} big />
      </div>

      <h2 className='side-name'>{c.n}</h2>

      <p className='side-passive'>
        <b>Passive: {passiveName}</b>
        <span>{passiveDesc}</span>
      </p>

      <div className='side-skills'>
        {(skills || [])
          .filter((j) => SKILLS[j])
          .map((j, n) => (
            <div key={j} className='side-skill'>
              <span className='side-skill-icon'>
                <SkillIcon index={j} />
              </span>

              <span className='side-skill-text'>
                <b>
                  Skill {n + 1}: {SKILLS[j][0]}
                </b>
                <small>
                  {SKILLS[j][1]}. Cooldown {SKILLS[j][2]}s.
                </small>
              </span>
            </div>
          ))}
      </div>

      {showUltimate && (
        <div className='side-ult'>
          <span className='side-ult-label'>Ultimate</span>
          <b>{ultEntry?.[0] || "None"}</b>
          {ultEntry?.[1] && <small>{ultEntry[1]}</small>}
        </div>
      )}
    </article>
  );
}

export default function MatchPreview({
  bot,
  player,
  playerSkills,
  playerUltimate,
  opponent,
  opponentSkills,
  opponentUltimate,
}) {
  return (
    <div className={`versus ${bot ? "is-vs" : "is-solo"}`}>
      <Side
        who='Player'
        sideClass='is-p1'
        character={player}
        skills={playerSkills}
        ultimate={playerUltimate}
        showUltimate={bot}
      />

      {bot && (
        <>
          <div className='vs-badge' aria-hidden='true'>
            <strong>VS</strong>
          </div>

          <Side
            who='Opponent'
            sideClass='is-p2'
            character={opponent}
            skills={opponentSkills}
            ultimate={opponentUltimate}
            showUltimate
          />
        </>
      )}
    </div>
  );
}
