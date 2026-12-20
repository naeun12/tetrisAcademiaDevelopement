/** @format */

/*
 * Container appearance data. Everything visual about a panel lives here, so adding a design means adding
 * one object (and, if needed, one image in /public/containers). No CSS edits required.
 *
 * Theme fields: id, name, image (an id from CONTAINER_IMAGES), color (base color behind the image),
 * overlay {color, opacity} (tint between image and content, keeps text readable), border, radius (px),
 * shadow, tone ("light" = dark text, "dark" = light text).
 */

export const CONTAINER_IMAGES = [
  { id: "none", name: "None", src: null },
  { id: "sage", name: "Sage paper", src: "/containers/sage.jpg" },
  { id: "christmas", name: "Christmas", src: "/containers/christmas.jpg" },
  { id: "summer", name: "Summer", src: "/containers/summer.jpg" },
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
