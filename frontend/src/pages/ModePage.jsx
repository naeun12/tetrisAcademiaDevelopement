/** @format */

import React from "react";
import "../../css/Modepage.css";

const MODES = [
  { key: "bot", label: "VS Bot", tag: "Duel an AI tactician", shape: "T" },
  { key: "solo", label: "Solo", tag: "Standard academic run", shape: "L" },
  {
    key: "sprint",
    label: "40 Lines",
    tag: "Clear 40 lines, fastest time",
    shape: "I",
  },
  { key: "survival", label: "Survival", tag: "Endurance trial", shape: "Z" },
  { key: "practice", label: "Practice", tag: "Ungraded sandbox", shape: "O" },
];

export default function ModePage({ go, setMode, onSprint }) {
  const handleSelect = (mode) => {
    if (mode === "sprint") {
      onSprint();
      return;
    }

    setMode(mode);
    go(mode === "bot" ? "diff" : "char");
  };

  return (
    <section className='ta-mode-screen' aria-labelledby='mode-heading'>
      <header className='ta-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>
        <h2 id='mode-heading' className='ta-title'>
          Select Trial Mode
        </h2>
        <div className='ta-divider' aria-hidden='true' />
      </header>

      <nav className='ta-menu' aria-label='Game mode selection'>
        {MODES.map(({ key, label, tag, shape }) => (
          <button
            key={key}
            type='button'
            className='ta-card rs-container'
            onClick={() => handleSelect(key)}>
            <span className='ta-glyph' aria-hidden='true'>
              {shape}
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

      <button type='button' className='ta-back-btn' onClick={() => go("menu")}>
        ← Return to Hall
      </button>
    </section>
  );
}
