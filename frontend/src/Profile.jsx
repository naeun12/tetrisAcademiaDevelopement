/** @format */

import React, { useEffect, useState } from "react";
import * as players from "./services/playerService.js";
import { CH } from "./characters.js";
import { Tier } from "./Leaderboards.jsx";
const AVATARS = ["🙂", "😎", "🦊", "🐺", "🐉", "🤖", "👾", "🔥"];
export default function Profile({ onBack }) {
  const [d, setD] = useState(null),
    [err, setErr] = useState("");
  const load = () =>
    players
      .statistics()
      .then(setD)
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);
  if (err)
    return (
      <>
        <p className='banner bad'>{err}</p>
        <button onClick={onBack}>Back</button>
      </>
    );
  if (!d) return <p>Loading…</p>;
  const s = d.statistics;
  return (
    <>
      <h2>
        {s.avatar} {s.username}
      </h2>
      <p>
        <Tier t={s.tier} /> · {s.rating} rating · favorite{" "}
        {s.favorite_character == null ? "none yet" : CH[s.favorite_character].n}
      </p>
      <div className='grid'>
        {[
          ["Matches", s.matches],
          ["Wins", s.wins],
          ["Losses", s.losses],
          ["Win rate", s.win_rate + "%"],
          ["Highest score", s.high_score],
          ["Highest combo", s.highest_combo],
          ["Tetris clears", s.tetris_clears],
          ["T-Spins", s.tspins],
        ].map(([k, v]) => (
          <div className='card' key={k}>
            <small>{k}</small>
            <b style={{ fontSize: 26 }}>{v}</b>
          </div>
        ))}
      </div>
      <div className='row'>
        {AVATARS.map((a) => (
          <button
            key={a}
            className={s.avatar == a ? "on" : ""}
            aria-label={"Avatar " + a}
            onClick={() => players.setAvatar(a).then(load)}>
            {a}
          </button>
        ))}
      </div>
      <h3>Recent rating changes</h3>
      {d.history.length ? (
        <ul>
          {d.history.slice(0, 10).map((h) => (
            <li key={h.match_id}>
              {h.delta > 0 ? "+" : ""}
              {h.delta} → {h.rating_after}
            </li>
          ))}
        </ul>
      ) : (
        <p>No ranked matches yet.</p>
      )}
      <div className='row'>
        <button onClick={onBack}>Back</button>
      </div>
    </>
  );
}
