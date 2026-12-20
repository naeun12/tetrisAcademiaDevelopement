/** @format */

import { S, io } from "./game/game.js";
export const PALS = {
  Prism: [
    "#35e0c2",
    "#ffc857",
    "#8b6dff",
    "#9be564",
    "#ff5d73",
    "#4d8dff",
    "#ff914d",
  ],
  Colorblind: [
    "#56b4e9",
    "#f0e442",
    "#cc79a7",
    "#009e73",
    "#d55e00",
    "#0072b2",
    "#e69f00",
  ],
  Frost: [
    "#d6f6ff",
    "#b8e0ff",
    "#9ac4ff",
    "#c2fff0",
    "#e0d4ff",
    "#86a8e7",
    "#f0faff",
  ],
};
export const KEYS = {
  left: "ArrowLeft",
  right: "ArrowRight",
  soft: "ArrowDown",
  hard: "Space",
  cw: "ArrowUp",
  ccw: "KeyZ",
  r180: "KeyA",
  hold: "KeyC",
  s1: "KeyQ",
  s2: "KeyE",
  ult: "KeyR",
  surge: "KeyF",
  block: "KeyG",
  doubleDamage: "KeyP",
};
export const KEYS2 = {
  left: "",
  right: "",
  soft: "",
  hard: "",
  cw: "",
  ccw: "",
  r180: "",
  hold: "",
  s1: "",
  s2: "",
  ult: "",
  surge: "",
  block: "",
};
export const PRESETS = {
  Default: [140, 30, 35],
  Competitive: [100, 0, 5],
  Beginner: [200, 60, 60],
};
Object.assign(S, {
  vol: 0.3,
  theme: "Rift",
  palette: "Prism",
  colors: [...PALS.Prism],
  style: "gradient",
  ghost: "outline",
  grid: "lines",
  border: "#8b6dff",
  glow: 8,
  anim: true,
  showHold: true,
  nextN: 5,
  fps: false,
  particles: true,
  mv: 0.5,
  sv: 0.8,
  av1: 1,
  av2: 0.8,
  vo1: true,
  vo2: true,
  sfx: true,
  music: true,
  cd: 600,
  tts: true,
  keys: { ...KEYS },
  keys2: { ...KEYS2 },
});
try {
  const v = JSON.parse(localStorage.getItem("riftstack-react"));

  if (v) {
    Object.assign(S, v, {
      keys: { ...KEYS, ...v.keys },
      keys2: { ...KEYS2, ...v.keys2 },
    });
  }
} catch (e) {}
io.save = () => {
  try {
    localStorage.setItem("riftstack-react", JSON.stringify(S));
  } catch (e) {}
};
