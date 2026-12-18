/** @format */

import React from "react";
import { CH } from "../characters.js";
import { preview } from "../audio.js";
import Portrait from "./Portrait.jsx";

const PASSIVE = (i) =>
  i == 1
    ? [
        "Block",
        "Press G to block skill damage, except Surge, for 2.5s (12s cooldown). Also takes 20% less skill damage.",
      ]
    : CH[i].p;

export default function Profile({ i }) {
  const c = CH[i];

  if (!c) return null;

  return (
    <div className='panel' style={{ "--c": c.c }}>
      <Portrait i={i} big />

      <h2>{c.n}</h2>

      <b className='tag'>{c.role} Type</b>

      <p>{c.d}</p>

      <p>
        <b>Passive: {PASSIVE(i)[0]}</b>
        <br />
        {PASSIVE(i)[1]}
      </p>

      <small>Active skills and ultimates are shared by every character.</small>

      <button className='voice' onClick={() => preview(i)}>
        🔊 Voice preview
      </button>
    </div>
  );
}
