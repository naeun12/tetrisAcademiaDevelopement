/** @format */

import React from "react";
import Flow from "../components/Flow.jsx";
import Roster from "../components/Roster.jsx";
import SkillPool from "../components/SkillPool.jsx";
import UltimatePick from "../components/UltimatePick.jsx";

export default function PickingPage({
  screen,
  mode,
  view,
  setView,
  go,
  steps,
  names,
  bot,
  toggle,
  canContinue,
  start,
}) {
  const title = names[screen];

  const content = {
    char: <Roster />,
    skills: <SkillPool />,
    ult: <UltimatePick />,
    ft: (
      <div className='menu'>
        {[1, 3, 5, 7, 10].map((n) => (
          <button key={n} onClick={() => setView(n)}>
            FT{n}
          </button>
        ))}
      </div>
    ),
  };

  return (
    <Flow
      title={title}
      step={steps.indexOf(screen)}
      total={steps.length}
      onBack={() => go(steps[steps.indexOf(screen) - 1] || "menu")}
      onContinue={() => {
        if (screen === "ft") {
          start(mode);
          go("game");
        } else {
          go(steps[steps.indexOf(screen) + 1]);
        }
      }}
      canContinue={canContinue}>
      {content[screen]}
    </Flow>
  );
}
