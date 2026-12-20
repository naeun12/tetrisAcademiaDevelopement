/** @format */

import React from "react";
import Preview from "../components/Preview.jsx";
import "../../css/Costumization.css";

export default function CustomizationPage({ go, children, S }) {
  return (
    <main className='customization-page'>
      <header className='customization-header'>
        <div>
          <span className='custom-eyebrow'>RIFTSTACK / SETTINGS</span>
          <h2>Customization</h2>
          <p>Make your game look the way you want.</p>
        </div>

        <button className='custom-back' onClick={() => go("menu")}>
          ← Back
        </button>
      </header>

      <div className='customization-layout'>
        <section className='customization-left'>
          <div className='custom-panel rs-container'>{children}</div>
        </section>

        <aside className='customization-right'>
          <div className='preview-panel rs-container'>
            <div className='preview-canvas'>
              <Preview S={S} />
            </div>

            <p className='preview-description'>
              Your customization changes appear here.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
