/** @format */

import React from "react";
import "../../css/Homepage.css";

export default function HomePage({ go }) {
  const menuItems = [
    { id: "modes", label: "Play", primary: true },
    { id: "online", label: "Online Arena" },
    { id: "boards", label: "Leaderboards" },
    { id: "book", label: "Characters" },
    { id: "custom", label: "Customization" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <main className='academy-container'>
      {/* Subtle Academy Emblem / Crest Backdrop */}
      <div className='academy-crest-bg' aria-hidden='true' />

      <div className='academy-content'>
        <header className='academy-header'>
          <div className='academy-badge'>EST. 2026 • Tetris ARENA</div>
          <h1 className='academy-title'>
            Tetra<span className='academy-title-accent'> Acadmia</span>
          </h1>
          <div className='academy-divider'>
            <span className='diamond' />
          </div>
          <p className='academy-subtitle'>Competitive Block Arena</p>
        </header>

        <nav className='academy-menu' aria-label='Main Menu'>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={`academy-btn rs-container ${item.primary ? "academy-btn-primary" : ""}`}>
              <span className='btn-text'>{item.label}</span>
              <span className='btn-arrow'>→</span>
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
