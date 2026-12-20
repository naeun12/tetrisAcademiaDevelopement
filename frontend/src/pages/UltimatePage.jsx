/** @format */

import React from "react";
import "../../css/Ultimate.css";
import UltimatePick from "../components/UltimatePick.jsx";

export default function UltimatePage({
  playerUltimate,
  opponentUltimate,
  setPlayerUltimate,
  setOpponentUltimate,
  onBack,
  onContinue,
}) {
  const canContinue =
    playerUltimate !== null &&
    playerUltimate !== undefined &&
    playerUltimate !== "" &&
    opponentUltimate !== null &&
    opponentUltimate !== undefined &&
    opponentUltimate !== "";

  return (
    <section
      className='ta-mode-screen ta-ult-screen'
      aria-labelledby='ult-heading'>
      <header className='ta-header ta-ult-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>
        <h2 id='ult-heading' className='ta-title'>
          Choose Your Ultimate
        </h2>
        <div className='ta-divider' aria-hidden='true' />
        <p className='ta-ult-subtitle'>
          Select the ultimate ability for each fighter.
        </p>
      </header>

      <div
        className='ta-menu ta-menu--ult is-vs  '
        role='region'
        aria-label='Ultimate ability selection'>
        <UltimatePick
          title='Your Ultimate'
          selected={playerUltimate}
          onSelect={setPlayerUltimate}
        />

        <UltimatePick
          title="Opponent's Ultimate"
          selected={opponentUltimate}
          onSelect={setOpponentUltimate}
        />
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
