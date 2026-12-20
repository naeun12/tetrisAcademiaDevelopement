/** @format */

import React from "react";
import "../../css/Settings.css";

export default function SettingsContent({
  KEYS,
  KEYS2,
  PRESETS,
  S,
  SFX,
  bind,
  setBind,
  up,
  Range,
  Flag,
  testVoice,
  play,
}) {
  return (
    <>
      {/* CONTROLS */}
      <div className='card rs-container'>
        <h2>Controls</h2>
        <p className='hint'>
          Click a binding, then press a key. Hold Shift to set the secondary
          key.
        </p>

        {Object.keys(KEYS).map((a) => (
          <label key={a}>
            {a}

            <button
              className={`key-btn${bind === a ? " listening" : ""}`}
              onClick={() => setBind(a)}>
              {bind === a ? (
                "Press a key…"
              ) : (
                <>
                  <kbd className={S.keys[a] ? "" : "unbound"}>
                    {S.keys[a] || "—"}
                  </kbd>
                  <kbd className={S.keys2?.[a] ? "" : "unbound"}>
                    {S.keys2?.[a] || "—"}
                  </kbd>
                </>
              )}
            </button>
          </label>
        ))}

        <button
          className='btn-reset'
          onClick={() =>
            up({
              keys: { ...KEYS },
              keys2: { ...KEYS2 },
            })
          }>
          Reset keys
        </button>
        <h2>Handling</h2>

        <div className='row'>
          {Object.entries(PRESETS).map(([n, [das, arr, sdf]]) => (
            <button key={n} onClick={() => up({ das, arr, sdf })}>
              {n}
            </button>
          ))}
        </div>

        {Range("das", "Move delay ms", 40, 300)}
        {Range("arr", "Repeat rate ms", 0, 100, 5)}
        {Range("sdf", "Soft drop ms per row", 5, 100, 5)}

        {Flag("shake", "Screen shake")}
        {Flag("particles", "Particles")}
        {Flag("showHold", "Show hold")}

        {Range("nextN", "Next pieces", 0, 5)}
        {Flag("fps", "FPS counter")}
        <h2>Audio</h2>

        {Range("vol", "Master volume", 0, 1, 0.1)}
        {Range("mv", "Music volume", 0, 1, 0.1)}
        {Range("sv", "Sound effects volume", 0, 1, 0.1)}
        {Range("av1", "Character announcer volume", 0, 1, 0.1)}
        {Range("av2", "Opponent announcer volume", 0, 1, 0.1)}
        {Range("cd", "Voice cooldown ms", 0, 2000, 100)}

        {Flag("sfx", "Sound effects")}
        {Flag("music", "Background music")}
        {Flag("vo1", "Character voices")}
        {Flag("vo2", "Opponent voices")}
        {Flag("tts", "Speech fallback if a clip is missing")}

        <div className='row'>
          <button onClick={() => testVoice(S.ch, true)}>
            Test my announcer
          </button>
          <button onClick={() => testVoice(S.foe, false)}>
            Test opponent announcer
          </button>
        </div>

        {Object.entries(SFX).map(([k, v]) => (
          <label key={k}>
            <span>
              <input
                type='checkbox'
                checked={S.snd[k] !== false}
                onChange={(e) =>
                  up({
                    snd: {
                      ...S.snd,
                      [k]: e.target.checked,
                    },
                  })
                }
              />
              {v[0]}
            </span>

            <button onClick={() => play(k)}>Play</button>
          </label>
        ))}
      </div>

      {/* HANDLING */}
      {/* <div className='card'></div> */}

      {/* AUDIO */}
      {/* <div className='card'>
       
      </div> */}
    </>
  );
}
