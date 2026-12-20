/** @format */

import React from "react";
import "../../css/FirstTo.css";

const OPTIONS = [1, 3, 5, 7, 10];

export default function FirstToPage({
  selected,
  onSelect,
  onBack,
  onContinue,
}) {
  const hasSelection = typeof selected === "number";

  return (
    <section
      className='ta-mode-screen ta-ft-screen'
      aria-labelledby='first-to-heading'>
      <header className='ta-header ta-ft-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>
        <h2 id='first-to-heading' className='ta-title'>
          First To How Many Wins?
        </h2>
        <div className='ta-divider' aria-hidden='true' />
      </header>

      <div
        className='ta-menu ta-menu--ft rs-container'
        role='region'
        aria-label='Match length'>
        <div className='fts' role='group' aria-label='First to options'>
          {OPTIONS.map((n) => {
            const isSelected = selected === n;

            return (
              <button
                key={n}
                type='button'
                className={`ta-card${isSelected ? " on" : ""}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(n)}>
                <span className='ta-glyph'>FT</span>

                <span className='ta-card-text'>
                  <span className='ta-card-label'>{n}</span>
                  <span className='ta-card-tag'>
                    {n === 1 ? "Single win" : `First to ${n} wins`}
                  </span>
                </span>

                <span className='ta-arrow' aria-hidden='true'>
                  {isSelected ? "✓" : "→"}
                </span>
              </button>
            );
          })}
        </div>

        <p className='hero' aria-live='polite'>
          {hasSelection
            ? `First to ${selected} ${selected === 1 ? "win" : "wins"}`
            : "Select a match length to continue"}
        </p>
      </div>

      <footer className='ta-page-actions'>
        <button type='button' className='ta-back-btn' onClick={onBack}>
          ← Back
        </button>

        <button
          type='button'
          className='ta-back-btn ta-continue-btn'
          disabled={!hasSelection}
          aria-disabled={!hasSelection}
          onClick={onContinue}>
          Continue →
        </button>
      </footer>
    </section>
  );
}
