/** @format */

import React from "react";

export default function SettingsPage({ go, children }) {
  return (
    <>
      <div className='settings-header'>
        <h2>Settings</h2>
        <button onClick={() => go("menu")}>Back</button>
      </div>

      <section className='settings'>{children}</section>
    </>
  );
}
