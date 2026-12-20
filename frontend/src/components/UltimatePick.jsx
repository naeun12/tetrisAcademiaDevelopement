/** @format */

import React, { useState } from "react";
import { ULTIMATES } from "../data/ultimate.js";
import Demo from "./Demo.jsx";

export default function UltimatePick({ selected, title, onSelect }) {
  const [spinningKey, setSpinningKey] = useState(null);

  const handleSelect = (v) => {
    setSpinningKey(null);
    requestAnimationFrame(() => setSpinningKey(v));
    onSelect(v);
  };

  return (
    <section className='ult-pool rs-container'>
      <h3 className='ult-pool-title'>{title}</h3>

      <div className='grid'>
        {Object.entries(ULTIMATES).map(([v, [n, d, art]]) => {
          const isSelected = selected === v;
          const isSpinning = spinningKey === v;

          return (
            <button
              key={v}
              type='button'
              aria-pressed={isSelected}
              className={`skill ult-card${isSelected ? " on" : ""}${isSpinning ? " is-spin" : ""}`}
              onClick={() => handleSelect(v)}
              onAnimationEnd={() => {
                if (spinningKey === v) setSpinningKey(null);
              }}>
              {art && (
                <img
                  src={art}
                  alt={`${n} artwork`}
                  className='ult-art'
                  loading='lazy'
                />
              )}
              <b className='ult-name'>{n}</b>
              <small className='ult-desc'>{d}</small>

              {isSelected && <em className='ult-badge'>Selected</em>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
