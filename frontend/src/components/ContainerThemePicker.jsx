/** @format */

import React from "react";
import { CONTAINER_IMAGES, CONTAINER_THEMES } from "../data/containerThemes.js";
import { hexToRgba, resolveContainerTheme } from "../containers.js";

const swatchStyle = (t) => {
  const img = CONTAINER_IMAGES.find((i) => i.id === t.image);
  const ov = hexToRgba(t.overlay.color, t.overlay.opacity);
  return {
    backgroundColor: t.color,
    backgroundImage: `linear-gradient(${ov}, ${ov})${img?.src ? `, url("${img.src}")` : ""}`,
    borderColor: t.border,
    borderRadius: t.radius,
    boxShadow: t.shadow,
    color: t.tone === "dark" ? "#f2f4ee" : "#343d32",
  };
};

/** Pick a container theme, then optionally override its image, colors, overlay strength, corners and text tone. */
export default function ContainerThemePicker({ S, up }) {
  const o = S.containerOverrides || {};
  const cur = resolveContainerTheme(S);
  const setOverride = (patch) => up({ containerOverrides: { ...o, ...patch } });

  return (
    <div className='ct-picker'>
      <div className='ct-grid' role='group' aria-label='Container themes'>
        {CONTAINER_THEMES.map((t) => (
          <button
            key={t.id}
            type='button'
            className='ct-swatch'
            aria-pressed={S.containerTheme === t.id}
            style={swatchStyle(t)}
            onClick={() =>
              up({ containerTheme: t.id, containerOverrides: {} })
            }>
            {t.name}
            <small>{t.tone === "dark" ? "Dark" : "Light"}</small>
          </button>
        ))}
      </div>

      <div className='ct-controls'>
        <strong>Background image</strong>
        <div className='ct-images' role='group' aria-label='Background image'>
          {CONTAINER_IMAGES.map((img) => (
            <button
              key={img.id}
              type='button'
              className='ct-thumb'
              aria-pressed={cur.src === img.src}
              style={
                img.src ? { backgroundImage: `url("${img.src}")` } : undefined
              }
              onClick={() => setOverride({ image: img.id })}>
              {img.name}
            </button>
          ))}
        </div>

        <label>
          Base color
          <input
            type='color'
            value={cur.color}
            onChange={(e) => setOverride({ color: e.target.value })}
          />
        </label>
        <label>
          Overlay color
          <input
            type='color'
            value={cur.overlayColor}
            onChange={(e) => setOverride({ overlayColor: e.target.value })}
          />
        </label>
        <label>
          Overlay strength: {Math.round(cur.overlayOpacity * 100)}%
          <input
            type='range'
            min='0'
            max='0.9'
            step='0.05'
            value={cur.overlayOpacity}
            onChange={(e) => setOverride({ overlayOpacity: +e.target.value })}
          />
        </label>
        <label>
          Corner radius: {cur.radius}px
          <input
            type='range'
            min='0'
            max='32'
            step='2'
            value={cur.radius}
            onChange={(e) => setOverride({ radius: +e.target.value })}
          />
        </label>
        <label>
          Text tone
          <select
            value={o.tone || ""}
            onChange={(e) =>
              setOverride({ tone: e.target.value || undefined })
            }>
            <option value=''>Automatic</option>
            <option value='light'>Dark text</option>
            <option value='dark'>Light text</option>
          </select>
        </label>
        <button type='button' onClick={() => up({ containerOverrides: {} })}>
          Reset my changes
        </button>
      </div>
    </div>
  );
}
