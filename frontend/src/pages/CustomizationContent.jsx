/** @format */

import React, { useState } from "react";
import ContainerThemePicker from "../components/ContainerThemePicker.jsx";
import "../../css/Costumization.css";

export default function CustomizationContent({ Choice, Range, Flag, S, up }) {
  const [tab, setTab] = useState("Board");

  const tabs = [
    { name: "Board", icon: "▦" },
    { name: "Pieces", icon: "◈" },
    { name: "Theme", icon: "◐" },
    { name: "Effects", icon: "✦" },
    { name: "Containers", icon: "▣" },
  ];

  const options = (key, values) => (
    <div className='custom-option-grid'>
      {values.map((value) => (
        <button
          key={value}
          className={`custom-option ${S[key] === value ? "selected" : ""}`}
          onClick={() => up({ [key]: value })}>
          <span className='option-indicator'>
            {S[key] === value ? "✓" : ""}
          </span>
          <span>{value}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className='customization-content'>
      {/* TABS */}
      <div className='custom-tabs'>
        {tabs.map((item) => (
          <button
            key={item.name}
            className={`custom-tab ${tab === item.name ? "active" : ""}`}
            onClick={() => setTab(item.name)}>
            <span className='tab-icon'>{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>

      {/* BOARD */}
      {tab === "Board" && (
        <div className='custom-tab-content'>
          <div className='custom-heading'>
            <h3>Board Appearance</h3>
            <p>Customize your game board style.</p>
          </div>

          <div className='custom-group'>
            <label>Grid Style</label>
            {options("grid", ["lines", "dots", "none"])}
          </div>
        </div>
      )}

      {/* PIECES */}
      {tab === "Pieces" && (
        <div className='custom-tab-content'>
          <div className='custom-heading'>
            <h3>Piece Appearance</h3>
            <p>Customize your tetromino appearance.</p>
          </div>
          <div className='custom-group'>
            <label>Piece Style</label>
            {options("style", ["gradient", "flat", "neon", "bevel", "stripes"])}
          </div>
          <div className='custom-group'>
            <label>Ghost Piece</label>
            {options("ghost", ["outline", "dashed", "faded", "off"])}
          </div>
        </div>
      )}

      {/* THEME */}
      {tab === "Theme" && (
        <div className='custom-tab-content'>
          <div className='custom-heading'>
            <h3>Game Theme</h3>
            <p>Choose your preferred visual atmosphere.</p>
          </div>

          <div className='custom-group'>
            <label>Theme Presets</label>
            {options("theme", ["Rift", "Aurora", "Horizon", "Forge"])}
          </div>
        </div>
      )}

      {/* CONTAINERS */}
      {tab === "Containers" && (
        <div className='custom-tab-content'>
          <div className='custom-heading'>
            <h3>Container Appearance</h3>
            <p>Pick a look for panels and cards, then fine-tune the image and colors.</p>
          </div>

          <ContainerThemePicker S={S} up={up} />
        </div>
      )}

      {/* EFFECTS */}
      {tab === "Effects" && (
        <div className='custom-tab-content'>
          <div className='custom-heading'>
            <h3>Visual Effects</h3>
            <p>Adjust visual intensity and animations.</p>
          </div>

          <div className='custom-group'>
            <label>Glow Intensity</label>
            {Range("glow", "Glow", 0, 24)}
          </div>

          <div className='custom-group'>
            <label>Background Animation</label>
            {Flag("anim", "Animated background")}
          </div>
        </div>
      )}
    </div>
  );
}
