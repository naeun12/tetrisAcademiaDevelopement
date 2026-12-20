/** @format */

import React, { useEffect, useState } from "react";

import { S, io, start } from "./game/game.js";
import { CH, BOTS } from "./characters.js";
import { PALS, KEYS, KEYS2, PRESETS } from "./settings.js";
import { SFX, play, testVoice } from "./audio.js";

import Game from "./Game.jsx";
import { applyContainerTheme } from "./containers.js";
import Online from "./Online.jsx";
import Leaderboards from "./Leaderboards.jsx";

import Profile from "./components/Profile.jsx";
import Flow from "./components/Flow.jsx";
import DifficultyPage from "./pages/DifficultyPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ModePage from "./pages/ModePage.jsx";
import CustomizationPage from "./pages/CustomizationPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import CharacterSelectPage from "./pages/CharacterSelectPage.jsx";
import SkillsPage from "./pages/SkillsPage.jsx";
import UltimatePage from "./pages/UltimatePage.jsx";
import FirstToPage from "./pages/FirstToPage.jsx";
import MatchPreviewPage from "./pages/MatchPreviewPage.jsx";
import SettingsContent from "./pages/SettingsContent.jsx";
import CustomizationContent from "./pages/CustomizationContent.jsx";
export default function App() {
  const [screen, go] = useState("menu");
  const [, set] = useState(0);
  const [mode, setMode] = useState("bot");
  const [view, setView] = useState(0);
  const [bind, setBind] = useState(null);

  const up = (o) => {
    Object.assign(S, o);
    io.save();

    if ("containerTheme" in o || "containerOverrides" in o) {
      applyContainerTheme(S);
    }

    set((n) => n + 1);
  };

  useEffect(() => {
    if (!bind) return;

    const f = (e) => {
      e.preventDefault();

      const v = e.code;

      if (v === "Escape") {
        setBind(null);
        return;
      }

      if (
        [
          "ShiftLeft",
          "ShiftRight",
          "AltLeft",
          "AltRight",
          "Backspace",
          "KeyM",
        ].includes(v)
      ) {
        return;
      }

      const keys = { ...S.keys };
      const keys2 = { ...S.keys2 };

      const secondary = e.shiftKey;
      const value = v === "Delete" ? "" : v;

      for (const a in keys) {
        if (keys[a] === v) keys[a] = "";
        if (keys2[a] === v) keys2[a] = "";
      }

      if (secondary) {
        keys2[bind] = value;
      } else {
        keys[bind] = value;
      }

      up({ keys, keys2 });
      setBind(null);
    };

    addEventListener("keydown", f);

    return () => removeEventListener("keydown", f);
  }, [bind]);

  const Nav = (t, to) => (
    <button key={t} onClick={() => go(to)}>
      {t}
    </button>
  );

  const Choice = (k, list) => (
    <div className='row'>
      {list.map((v) => (
        <button
          key={v}
          className={S[k] == v ? "on" : ""}
          onClick={() => up({ [k]: v })}>
          {v}
        </button>
      ))}
    </div>
  );

  const Range = (k, n, min, max, step = 1) => (
    <label key={k}>
      {n}: {S[k]}
      <input
        type='range'
        min={min}
        max={max}
        step={step}
        value={S[k]}
        onChange={(e) => up({ [k]: +e.target.value })}
      />
    </label>
  );

  const Color = (k, n) => (
    <label key={k}>
      {n}
      <input
        type='color'
        value={S[k]}
        onChange={(e) => up({ [k]: e.target.value })}
      />
    </label>
  );

  const Flag = (k, n) => (
    <label key={k}>
      {n}
      <input
        type='checkbox'
        checked={!!S[k]}
        onChange={(e) => up({ [k]: e.target.checked })}
      />
    </label>
  );

  const bot = mode === "bot";

  const steps = bot
    ? ["char", "skills", "ult", "ft", "preview"]
    : ["char", "skills", "preview"];

  const names = {
    char: "Character",
    skills: "Skills",
    ult: "Ultimate",
    ft: "First To",
    preview: "Preview",
  };

  const renderFlow = (title, body, canContinue = true) => {
    const n = steps.indexOf(screen);

    return (
      <Flow
        title={title}
        body={body}
        screen={screen}
        steps={steps}
        names={names}
        bot={bot}
        canContinue={canContinue}
        onBack={() => go(n > 0 ? steps[n - 1] : bot ? "diff" : "modes")}
        onContinue={() => go(steps[n + 1])}
        onStart={() => {
          document.activeElement?.blur();
          start(mode);
          go("game");
        }}
      />
    );
  };

  const toggle = (k, j) => {
    const selected = S[k] || [];

    up({
      [k]: selected.includes(j)
        ? selected.filter((x) => x !== j)
        : selected.length < 2
          ? [...selected, j]
          : selected,
    });
  };

  if (screen === "game") {
    return <Game onExit={() => go("menu")} onModes={() => go("modes")} />;
  }

  const pages = {
    menu: () => <HomePage go={go} />,

    modes: () => (
      <ModePage
        go={go}
        setMode={setMode}
        onSprint={() => {
          setMode("sprint");
          document.activeElement?.blur();
          start("sprint");
          go("game");
        }}
      />
    ),

    diff: () => (
      <DifficultyPage
        go={go}
        setDifficulty={(difficulty) => up({ diff: difficulty })}
      />
    ),

    char: () => (
      <CharacterSelectPage
        bot={bot}
        player={S.ch}
        opponent={S.foe}
        setPlayer={(i) => up({ ch: i })}
        setOpponent={(i) => up({ foe: i })}
        onBack={() => go(bot ? "diff" : "modes")}
        onContinue={() => go("skills")}
      />
    ),
    skills: () => (
      <SkillsPage
        bot={bot}
        playerSkills={S.skills || []}
        opponentSkills={S.foeSkills || []}
        onTogglePlayer={(j) => toggle("skills", j)}
        onToggleOpponent={(j) => toggle("foeSkills", j)}
        onBack={() => go("char")}
        onContinue={() => go(bot ? "ult" : "preview")}
      />
    ),
    ult: () => (
      <UltimatePage
        playerUltimate={S.ult}
        opponentUltimate={S.foeUlt}
        setPlayerUltimate={(v) => up({ ult: v })}
        setOpponentUltimate={(v) => up({ foeUlt: v })}
        onBack={() => go("skills")}
        onContinue={() => go("ft")}
      />
    ),

    ft: () => (
      <FirstToPage
        selected={S.ft}
        onSelect={(n) => up({ ft: n })}
        onBack={() => go("ult")}
        onContinue={() => go("preview")}
      />
    ),

    preview: () => (
      <MatchPreviewPage
        screen={screen}
        bot={bot}
        ft={S.ft}
        difficulty={S.diff}
        mode={mode}
        player={S.ch}
        playerSkills={S.skills}
        playerUltimate={S.ult}
        opponent={S.foe}
        opponentSkills={S.foeSkills}
        opponentUltimate={S.foeUlt}
        onBack={() => go(bot ? "ft" : "skills")}
        onStart={() => {
          document.activeElement?.blur();
          start(mode);
          go("game");
        }}
      />
    ),

    online: () => <Online onBack={() => go("menu")} />,

    boards: () => <Leaderboards onBack={() => go("menu")} />,

    book: () => (
      <>
        <h2>Characters</h2>

        <div className='row'>
          {CH.map((c, i) => (
            <button
              key={i}
              className={view === i ? "on" : ""}
              onClick={() => setView(i)}>
              {c.n}
            </button>
          ))}
        </div>

        <Profile i={view} />

        {Nav("Back", "menu")}
      </>
    ),

    custom: () => (
      <CustomizationPage go={go} S={S}>
        <CustomizationContent
          Choice={Choice}
          Color={Color}
          Range={Range}
          Flag={Flag}
          PALS={PALS}
          S={S}
          up={up}
        />
      </CustomizationPage>
    ),

    settings: () => (
      <SettingsPage go={go}>
        <SettingsContent
          KEYS={KEYS}
          KEYS2={KEYS2}
          PRESETS={PRESETS}
          S={S}
          SFX={SFX}
          bind={bind}
          setBind={setBind}
          up={up}
          Range={Range}
          Flag={Flag}
          testVoice={testVoice}
          play={play}
        />
      </SettingsPage>
    ),
  };

  return <main key={screen}>{pages[screen]?.() || <HomePage go={go} />}</main>;
}
