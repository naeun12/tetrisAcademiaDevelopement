/** @format */

//
/** @format */

/*
 * Container appearance data.
 * GitHub Pages compatible image paths.
 */

const BASE = import.meta.env.BASE_URL;

export const CONTAINER_IMAGES = [
  { id: "none", name: "None", src: null },
  {
    id: "sage",
    name: "Sage paper",
    src: `${BASE}containers/sage.jpg`,
  },
  {
    id: "christmas",
    name: "Christmas",
    src: `${BASE}containers/christmas.jpg`,
  },
  {
    id: "summer",
    name: "Summer",
    src: `${BASE}containers/summer.jpg`,
  },
];

export const CONTAINER_THEMES = [
  {
    id: "christmas",
    name: "Christmas",
    image: "christmas",
    color: "#F1E8E2",
    overlay: {
      color: "#173D32",
      opacity: 0.35,
    },
    border: "rgba(190, 45, 45, 0.45)",
    radius: 16,
    shadow: "0 10px 26px rgba(90, 35, 35, 0.20)",
    tone: "light",
  },
  {
    id: "summer",
    name: "Summer",
    image: "summer",
    color: "#FFF0D5",
    overlay: {
      color: "#FFD166",
      opacity: 0.25,
    },
    border: "rgba(240, 160, 50, 0.45)",
    radius: 16,
    shadow: "0 10px 26px rgba(220, 150, 50, 0.18)",
    tone: "light",
  },
];

export const TONES = {
  light: { ink: "#343d32", muted: "#5d6857" },
  dark: { ink: "#f2f4ee", muted: "#c4cabe" },
};

export const DEFAULT_CONTAINER_THEME = "sage";
