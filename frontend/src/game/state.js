/** @format */

export const R = Math.random;

export const SURGE = {
  perSpin: 1,
  b2bBonus: 0,
  botAt: {
    Easy: 2,
    Normal: 4,
    Hard: 6,
    Expert: 9,
  },
};

export const S = {
  ft: 3,
  skills: [0, 1],
  foeSkills: [0, 1],
  ult: "frozen",
  foeUlt: "swap",
  ch: 0,
  foe: 1,
  diff: "Normal",
  das: 140,
  arr: 30,
  sdf: 35,
  best: 0,
  bestSprint: 0,
  containerTheme: "sage",
  containerOverrides: {},
  sfx: true,
  music: true,
  snd: {},
  ghost: true,
  pal: 0,
  bevel: true,
  username: "Player",
  board: "#0c0820",
  size: 58,
  opacity: 0.85,
  mirror: false,
  particles: false,
  shake: true,
  dmgText: true,
  keys: {
    left: "left",
    right: "right",
    soft: "soft",
  },
};

export const keys = {};

export const io = {
  sound() {},
  save() {},
  announce() {},
  fx() {},
  combo() {},
};

export let G = null;

export function setG(g) {
  G = g;
}

export const bx = (me) => (me ? 190 : 650);

export const beep = () => {};

export const save = () => io.save();

export const play = (k, pitch, wait) => {
  if (S.sfx && S.snd[k] !== false) {
    io.sound(k, pitch, wait);
  }
};

export const isActionDown = (action) =>
  !!(keys[S.keys[action]] || (S.keys2?.[action] && keys[S.keys2[action]]));
