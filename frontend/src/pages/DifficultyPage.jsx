/** @format */

import React from "react";
import "../../css/Diffilculty.css";

const DIFFICULTIES = [
  {
    key: "easy",
    label: "Easy",
    tag: "Gentle fall speed & forgiving AI",
    rank: "I",
  },
  {
    key: "normal",
    label: "Normal",
    tag: "Balanced arena cadence",
    rank: "II",
  },
  {
    key: "hard",
    label: "Hard",
    tag: "Relentless pressure & combos",
    rank: "III",
  },
  {
    key: "expert",
    label: "Expert",
    tag: "Grandmaster bot execution",
    rank: "IV",
  },
];

export default function DifficultyPage({ go, setDifficulty, selected }) {
  const handleSelect = (key) => {
    setDifficulty(key);
    go("char");
  };

  return (
    <section className='ta-mode-screen' aria-labelledby='difficulty-heading'>
      <header className='ta-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>

        <h2 id='difficulty-heading' className='ta-title'>
          Select Difficulty
        </h2>

        <div className='ta-divider' aria-hidden='true' />
      </header>

      <nav className='ta-menu' aria-label='Difficulty selection'>
        {DIFFICULTIES.map(({ key, label, tag, rank }) => (
          <button
            key={key}
            type='button'
            className={`ta-card rs-container ${selected === key ? "active" : ""}`}
            aria-pressed={selected === key}
            onClick={() => handleSelect(key)}>
            <span className='ta-glyph' aria-hidden='true'>
              {rank}
            </span>

            <span className='ta-card-text'>
              <span className='ta-card-label'>{label}</span>
              <span className='ta-card-tag'>{tag}</span>
            </span>

            <span className='ta-arrow' aria-hidden='true'>
              →
            </span>
          </button>
        ))}
      </nav>

      <button type='button' className='ta-back-btn' onClick={() => go("modes")}>
        ← Back to Modes
      </button>
    </section>
  );
}
