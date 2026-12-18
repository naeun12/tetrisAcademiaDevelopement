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

export default function Roster({ k, title, selected, onSelect }) {
  return (
    <section>
      <h3>{title}</h3>

      <div className='roster'>
        {CH.map((c, i) => (
          <div className='cell' key={i}>
            <button
              aria-pressed={selected === i}
              className={"fighter" + (selected === i ? " on" : "")}
              style={{ "--c": c.c }}
              onClick={() => onSelect(i)}>
              <Portrait i={i} />

              <b>{c.n}</b>
              <p>{c.d}</p>
              <em>{PASSIVE(i)[0]}</em>
              <small>{PASSIVE(i)[1]}</small>
            </button>

            <button className='voice' onClick={() => preview(i)}>
              🔊 Voice preview
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
