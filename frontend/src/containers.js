/** @format */

import {
  CONTAINER_IMAGES,
  CONTAINER_THEMES,
  DEFAULT_CONTAINER_THEME,
  TONES,
} from "./data/containerThemes.js";

export function hexToRgba(hex, alpha) {
  const h = String(hex || "#000000").replace("#", "");
  const full =
    h.length === 3 ? [...h].map((c) => c + c).join("") : h.padEnd(6, "0");

  const n = parseInt(full.slice(0, 6), 16);

  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Resolve selected theme and user overrides safely. */
export function resolveContainerTheme(S) {
  const themes = Array.isArray(CONTAINER_THEMES)
    ? CONTAINER_THEMES.filter(Boolean)
    : [];

  const images = Array.isArray(CONTAINER_IMAGES)
    ? CONTAINER_IMAGES.filter(Boolean)
    : [];

  const base = themes.find((t) => t.id === S?.containerTheme) ||
    themes.find((t) => t.id === DEFAULT_CONTAINER_THEME) ||
    themes[0] || {
      id: "default",
      name: "Default",
      image: null,
      color: "#e4e9da",
      overlay: {
        color: "#eef2e6",
        opacity: 0.4,
      },
      border: "rgba(120, 135, 100, 0.45)",
      radius: 16,
      shadow: "0 10px 26px rgba(70,80,55,.18)",
      tone: "light",
    };

  const o = S?.containerOverrides || {};

  const selectedImage = o.image ?? base.image ?? base.id;

  const image = images.find((i) => i.id === selectedImage);

  const overlay = base.overlay || {};

  return {
    id: base.id,
    src: image?.src || base.src || null,
    color: o.color ?? base.color ?? "#e4e9da",
    overlayColor: o.overlayColor ?? overlay.color ?? "#eef2e6",
    overlayOpacity: o.overlayOpacity ?? overlay.opacity ?? 0.4,
    border: base.border || "rgba(120,135,100,0.45)",
    radius: o.radius ?? base.radius ?? 16,
    shadow: base.shadow || "none",
    tone: o.tone || base.tone || "light",
  };
}

/** Apply resolved theme to CSS variables. */
export function applyContainerTheme(S, root = document.documentElement) {
  const t = resolveContainerTheme(S);
  const tone = TONES[t.tone] || TONES.light;

  const set = (k, v) => root.style.setProperty(k, v);

  set("--ct-image", t.src ? `url("${t.src}")` : "none");
  set("--ct-color", t.color);
  set("--ct-overlay", hexToRgba(t.overlayColor, t.overlayOpacity));
  set("--ct-border", t.border);
  set("--ct-radius", `${t.radius}px`);
  set("--ct-shadow", t.shadow);
  set("--ct-ink", tone.ink);
  set("--ct-muted", tone.muted);

  root.dataset.ctTone = t.tone;
}
