/** @format */

import React from "react";
import "../../css/Flow.css";

export default function Flow({
  title,
  body,
  steps = [],
  screen,
  names = {},
  bot,
  onBack,
  onContinue,
  onStart,
  canContinue = true,
}) {
  const n = steps.indexOf(screen);
  const isLast = steps.length > 0 && n === steps.length - 1;

  return (
    <section className='ta-flow rs-container' data-bot={bot ? "true" : "false"}>
      <ol className='steps ' aria-label='Setup steps'>
        {steps.map((s, i) => {
          const isNow = i === n;
          const isDone = i < n;

          return (
            <li
              key={s}
              className={isNow ? "now " : isDone ? "done" : ""}
              aria-current={isNow ? "step" : undefined}>
              {names[s] || s}
            </li>
          );
        })}
      </ol>

      <h2 className='ta-flow-title'>{title}</h2>

      <div className='ta-flow-body rs-container'>{body}</div>

      <footer>
        <button type='button' onClick={onBack}>
          Back
        </button>

        {!isLast ? (
          <button
            type='button'
            className='cta'
            disabled={!canContinue}
            aria-disabled={!canContinue}
            onClick={onContinue}>
            Continue
          </button>
        ) : (
          <button type='button' className='cta' onClick={onStart}>
            Start match
          </button>
        )}
      </footer>
    </section>
  );
}
