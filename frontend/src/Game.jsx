/** @format */

import React, { useEffect, useRef, useState } from "react";
import { G, S, keys, start, tick, input, drill } from "./game/game.js";
import { render, setCtx } from "./render.js";
import SprintPanel from "./components/SprintPanel.jsx";
import "../css/Game.css";

export default function Game({ onExit, onModes }) {
  const ref = useRef();
  const [, draw] = useState(0);

  useEffect(() => {
    setCtx(ref.current.getContext("2d"));

    let id;
    let last = 0;

    const loop = (t) => {
      const dt = Math.min(50, t - (last || t));
      last = t;

      tick(dt);
      render(dt);

      id = requestAnimationFrame(loop);
    };

    id = requestAnimationFrame(loop);

    const refresh = () => draw((n) => n + 1);

    let wait;

    const rounds = setInterval(() => {
      if (G.over && !G.matchOver && !wait) {
        wait = setTimeout(() => {
          wait = 0;

          if (G.over && !G.matchOver) {
            start(G.mode, true);
          }
        }, 2500);
      }
    }, 200);

    const down = (e) => {
      const k = e.code;

      const a = Object.keys(S.keys).find(
        (action) => S.keys[action] === k || S.keys2?.[action] === k,
      );

      if (a || k === "Backspace") e.preventDefault();

      if (e.repeat) return;

      keys[k] = true;

      if (k === "Backspace") {
        start(G.mode);
      } else if (k === "Escape" && !G.over) {
        G.paused = !G.paused;
      } else if (k === "KeyM" && (G.paused || G.over)) {
        onExit();
      } else if (a) {
        input(a);
      } else if (k === "KeyT" && G.mode === "practice") {
        drill();
      }

      refresh();
    };

    const up = (e) => {
      keys[e.code] = false;
    };

    const blur = () => {
      for (const k in keys) keys[k] = false;

      if (!G.over) {
        G.paused = true;
        refresh();
      }
    };

    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);

    const poll = setInterval(refresh, 100);

    return () => {
      cancelAnimationFrame(id);
      clearInterval(poll);
      clearInterval(rounds);
      clearTimeout(wait);

      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [onExit]);

  const card =
    G.skillCard && Date.now() < G.skillCard.expiresAt ? G.skillCard : null;

  return (
    <div className='arena ta-arena'>
      <div className='ta-canvas-frame'>
        <canvas ref={ref} width='1000' height='660' />

        {card && (
          <div className='ta-skill-card-layer'>
            <div
              key={card.id}
              className={`ta-skill-card ta-skill-${card.color}`}>
              <div className='ta-skill-card-top'>
                <span>{card.owner} ACTIVATED</span>
                <span>{card.category}</span>
              </div>

              <div className='ta-skill-card-icon'>{card.icon}</div>

              <h2>{card.title}</h2>

              <p>{card.description}</p>

              <div className='ta-skill-card-bottom'>
                Tetris Academia ABILITY
              </div>
            </div>
          </div>
        )}

        {G.mode === "sprint" && (G.paused || G.over) && (
          <SprintPanel
            G={G}
            S={S}
            onResume={() => {
              G.paused = false;
            }}
            onRetry={() => {
              start("sprint");
            }}
            onModes={() => (onModes || onExit)()}
          />
        )}
      </div>
    </div>
  );
}
