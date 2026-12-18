/** @format */

import React from "react";
import Preview from "../components/Preview.jsx";

export default function CustomizationPage({ go, children }) {
  return (
    <>
      <h2>Customization</h2>

      <Preview />

      <section className='customization'>{children}</section>

      <button onClick={() => go("menu")}>Back</button>
    </>
  );
}
