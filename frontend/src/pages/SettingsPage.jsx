/** @format */

import React from "react";

export default function SettingsPage({ go, children }) {
  return (
    <>
      <h2>Settings</h2>

      <section className='settings'>{children}</section>

      <button onClick={() => go("menu")}>Back</button>
    </>
  );
}
