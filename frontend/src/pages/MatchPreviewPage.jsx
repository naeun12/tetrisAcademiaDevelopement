/** @format */

import React from "react";
import Flow from "../components/Flow.jsx";
import MatchPreview from "../components/MatchPreview.jsx";
import "../../css/MatchPrev.css";

const STEPS_VS = ["char", "skills", "ult", "ft", "preview"];
const STEPS_SOLO = ["char", "skills", "preview"];

const STEP_NAMES = {
  char: "Character",
  skills: "Skills",
  ult: "Ultimate",
  ft: "First To",
  preview: "Preview",
};

export default function MatchPreviewPage({
  screen,
  bot,
  ft,
  difficulty,
  mode,
  player,
  playerSkills,
  playerUltimate,
  opponent,
  opponentSkills,
  opponentUltimate,
  onBack,
  onStart,
}) {
  const isBot = Boolean(bot);
  const steps = isBot ? STEPS_VS : STEPS_SOLO;
  const modeLabel = typeof mode === "string" ? mode.trim() : "";

  return (
    <div className='ta-preview-wrap '>
      <Flow
        title='Match preview'
        body={
          <div className='ta-preview-body '>
            {(modeLabel || isBot) && (
              <div className='ta-preview-meta'>
                {modeLabel && <span className='ta-meta-chip'>{modeLabel}</span>}
                {isBot && (
                  <span className='ta-meta-chip is-gold'>
                    FT{ft ?? 1} · {difficulty || "normal"} bot
                  </span>
                )}
              </div>
            )}

            <MatchPreview
              bot={isBot}
              player={player}
              playerSkills={playerSkills}
              playerUltimate={playerUltimate}
              opponent={opponent}
              opponentSkills={opponentSkills}
              opponentUltimate={opponentUltimate}
            />
          </div>
        }
        screen={screen}
        steps={steps}
        names={STEP_NAMES}
        bot={isBot}
        canContinue={true}
        onBack={onBack}
        onContinue={onStart}
        onStart={onStart}
      />
    </div>
  );
}
