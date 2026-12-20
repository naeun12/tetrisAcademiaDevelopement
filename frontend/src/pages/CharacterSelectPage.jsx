/** @format */

import React, { useState } from "react";
import "../../css/CharacterSelect.css";
import { CH } from "../characters.js";
import { preview } from "../audio.js";
import Portrait from "../components/Portrait.jsx";

const PASSIVE = (i) =>
  i === 1
    ? [
        "Block",
        "Press G to block skill damage, except Surge, for 2.5s (12s cooldown). Also takes 20% less skill damage.",
      ]
    : CH[i].p;

function FighterShowcase({ side, label, index, badgeClass }) {
  const fighter = index !== null && index !== undefined ? CH[index] : null;
  const [passiveName, passiveDesc] = fighter ? PASSIVE(index) : ["", ""];

  return (
    <aside
      className={`tk-showcase   tk-showcase--${side}`}
      style={{ "--c": fighter?.c || "var(--gold-primary, #c49324)" }}
      aria-label={`${label} showcase`}>
      <div className='tk-showcase-portrait'>
        <div className='tk-showcase-top'>
          <div className='tk-showcase-label'>
            <span className={`tk-slot-badge ${badgeClass}`}>{label}</span>
            <span className='tk-showcase-status'>
              {fighter ? "FIGHTER SELECTED" : "AWAITING FIGHTER"}
            </span>
          </div>

          {fighter && (
            <button
              type='button'
              className='tk-voice-btn'
              onClick={() => preview(index)}
              aria-label={`Preview voice for ${fighter.n}`}>
              <span aria-hidden='true'>🔊</span>
              Voice
            </button>
          )}
        </div>

        <div className='tk-showcase-art'>
          {fighter ? (
            <Portrait i={index} />
          ) : (
            <div className='tk-empty-state'>
              <span className='tk-empty-mark'>?</span>
              <span>Select a fighter</span>
            </div>
          )}
        </div>

        <div className='tk-showcase-info '>
          <div className='tk-showcase-heading'>
            <span className='tk-showcase-eyebrow'>CHARACTER PROFILE</span>
            <h3 className='tk-fighter-name'>
              {fighter ? fighter.n : "Awaiting Selection"}
            </h3>
            {fighter && <span className='tk-fighter-role'>{fighter.role}</span>}
          </div>

          {fighter ? (
            <>
              <p className='tk-fighter-desc'>{fighter.d}</p>

              <div className='tk-passive-box'>
                <div className='tk-passive-heading'>
                  <span className='tk-passive-indicator' />
                  <span className='tk-passive-title'>{passiveName}</span>
                  <span className='tk-passive-tag'>PASSIVE</span>
                </div>
                <p className='tk-passive-text'>{passiveDesc}</p>
              </div>
            </>
          ) : (
            <p className='tk-fighter-desc'>
              Select a fighter from the character roster to view their profile.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function CharacterSelectPage({
  bot,
  player,
  opponent,
  setPlayer,
  setOpponent,
  onContinue,
  onBack,
}) {
  const [activeSlot, setActiveSlot] = useState("player");

  const hasPlayer = player !== null && player !== undefined;
  const hasOpponent = opponent !== null && opponent !== undefined;
  const canContinue = hasPlayer && (!bot || hasOpponent);

  const handleTileClick = (index) => {
    if (!bot) {
      setPlayer(index);
      return;
    }

    if (activeSlot === "player") {
      setPlayer(index);
      if (!hasOpponent) setActiveSlot("opponent");
    } else {
      setOpponent(index);
    }
  };

  return (
    <section
      className='ta-mode-screen ta-char-screen tk-select-screen'
      aria-labelledby='char-select-heading'>
      <header className='ta-header tk-header'>
        <span className='ta-eyebrow'>Tetra Academia</span>
        <h2 id='char-select-heading' className='ta-title'>
          Choose Your Fighter
        </h2>
        <div className='ta-divider' aria-hidden='true' />
      </header>

      <div className={`tk-stage  ${bot ? "is-vs" : "is-solo"}`}>
        <FighterShowcase
          side='left'
          label='P1'
          index={player}
          badgeClass='is-p1'
        />

        <div className='tk-center-panel rs-container '>
          {bot && (
            <div
              className='tk-slot-tabs'
              role='tablist'
              aria-label='Target slot'>
              <button
                type='button'
                role='tab'
                aria-selected={activeSlot === "player"}
                className={`tk-slot-tab is-p1 ${activeSlot === "player" ? "is-active" : ""}`}
                onClick={() => setActiveSlot("player")}>
                P1 · You
              </button>
              <span className='tk-vs-divider' aria-hidden='true'>
                VS
              </span>
              <button
                type='button'
                role='tab'
                aria-selected={activeSlot === "opponent"}
                className={`tk-slot-tab is-p2 ${activeSlot === "opponent" ? "is-active" : ""}`}
                onClick={() => setActiveSlot("opponent")}>
                P2 · Opponent
              </button>
            </div>
          )}

          <div className='tk-grid' role='group' aria-label='Fighter roster'>
            {CH.map((c, i) => {
              const isP1 = player === i;
              const isP2 = bot && opponent === i;

              return (
                <button
                  key={i}
                  type='button'
                  className={`tk-tile ${isP1 ? "is-p1" : ""} ${isP2 ? "is-p2" : ""}`}
                  style={{ "--c": c.c }}
                  aria-pressed={isP1 || isP2}
                  onClick={() => handleTileClick(i)}>
                  <span className='tk-tile-portrait'>
                    <Portrait i={i} />
                  </span>
                  <span className='tk-tile-name'>{c.n}</span>

                  {isP1 && <span className='tk-tag tk-tag--p1'>P1</span>}
                  {isP2 && <span className='tk-tag tk-tag--p2'>P2</span>}
                </button>
              );
            })}
          </div>
        </div>

        {bot && (
          <FighterShowcase
            side='right'
            label='P2'
            index={opponent}
            badgeClass='is-p2'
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
          onClick={onContinue}
          disabled={!canContinue}
          aria-disabled={!canContinue}>
          Continue →
        </button>
      </footer>
    </section>
  );
}
