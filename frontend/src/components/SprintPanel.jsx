/** @format */

import React from "react";

export const formatTime = (ms) => {
  const t = Math.max(0, ms || 0);
  return (
    String(Math.floor(t / 60000)).padStart(2, "0") +
    ":" +
    String(Math.floor(t / 1000) % 60).padStart(2, "0") +
    "." +
    String(Math.floor((t % 1000) / 10)).padStart(2, "0")
  );
};

/** Results (and pause) panel for the 40 Lines mode. Uses the shared container theme. */
export default function SprintPanel({ G, S, onRetry, onModes, onResume }) {
  const p = G.me;
  const done = G.over === "COMPLETE";
  const pieces = p.pieces || 0;
  const pps = pieces / Math.max(0.001, G.t / 1000);

  const stats = [
    ["Lines", `${Math.min(p.lines, 40)}/40`],
    ["Pieces", pieces],
    ["Pieces / sec", pps.toFixed(2)],
    ["Score", p.score],
    ["T-Spins", p.tspins || 0],
    ["Tetris clears", p.tetrises || 0],
    ["Highest combo", p.maxCombo || 0],
    ["Best time", S.bestSprint ? formatTime(S.bestSprint) : "none yet"],
  ];

  return (
    <div
      className='rs-sprint-overlay'
      role='dialog'
      aria-modal='true'
      aria-label='40 Lines'>
      <div className='rs-container rs-sprint-panel'>
        <h2>{done ? "40 Lines complete" : G.over ? "Run ended" : "Paused"}</h2>

        {G.over ? (
          <>
            {done ? (
              <div className='rs-sprint-time' aria-label='Completion time'>
                {formatTime(G.t)}
              </div>
            ) : (
              <p>You reached {Math.min(p.lines, 40)} of 40 lines.</p>
            )}
            {done && G.newBest && (
              <span className='rs-sprint-badge'>NEW BEST</span>
            )}
          </>
        ) : (
          <div className='rs-sprint-time'>{formatTime(G.t)}</div>
        )}

        <div className='rs-sprint-stats'>
          {stats.map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>

        <div className='rs-sprint-actions'>
          {!G.over && <button onClick={onResume}>Resume</button>}
          <button className={G.over ? "" : "secondary"} onClick={onRetry}>
            Retry
          </button>
          <button className='secondary' onClick={onModes}>
            Mode select
          </button>
        </div>
      </div>
    </div>
  );
}
