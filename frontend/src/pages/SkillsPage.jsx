/** @format */

import React from "react";
import "../../css/Skills.css";
import SkillPool from "../components/SkillPool.jsx";

export default function SkillsPage({
  bot,
  playerSkills,
  opponentSkills,
  onTogglePlayer,
  onToggleOpponent,
  onBack,
  onContinue,
}) {
  const canContinue =
    playerSkills.length === 2 && (!bot || opponentSkills.length === 2);

  return (
    <section
      className='ta-mode-screen ta-skills-screen'
      aria-labelledby='skills-heading'>
      <header className='ta-header ta-skills-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>
        <h2 id='skills-heading' className='ta-title'>
          Universal Skills
        </h2>
        <div className='ta-divider' aria-hidden='true' />

        <p className='ta-skills-subtitle'>
          Choose 2 skills for each fighter. Tap a selected skill again to remove
          it.
        </p>

        <div className='ta-skills-status ' aria-live='polite'>
          <span
            className={`ta-status-pill ${playerSkills.length === 2 ? "is-ready" : ""}`}>
            You: {playerSkills.length} / 2
          </span>
          {bot && (
            <span
              className={`ta-status-pill is-p2 ${opponentSkills.length === 2 ? "is-ready" : ""}`}>
              Opponent: {opponentSkills.length} / 2
            </span>
          )}
        </div>
      </header>

      <div
        className={`ta-menu ta-menu--skills  ${bot ? "is-vs" : "is-solo"}`}
        role='region'
        aria-label='Universal skills selection'>
        <SkillPool
          title='Your Skills'
          selected={playerSkills}
          onToggle={onTogglePlayer}
        />

        {bot && (
          <SkillPool
            title="Opponent's Skills"
            selected={opponentSkills}
            onToggle={onToggleOpponent}
          />
        )}
      </div>

      <footer className='ta-page-actions'>
        <button type='button' className='ta-back-btn' onClick={onBack}>
          ← Back
        </button>

        <button
          type='button'
          className='ta-back-btn ta-continue-btn'
          disabled={!canContinue}
          aria-disabled={!canContinue}
          onClick={onContinue}>
          Continue →
        </button>
      </footer>
    </section>
  );
}
