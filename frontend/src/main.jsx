/** @format */

import React from "react";
import { createRoot } from "react-dom/client";
import "./settings.js";
import App from "./App.jsx";
import "../css/GlobalCss.scss";
import "../css/Containers.css";
import { S } from "./game/game.js";
import { applyContainerTheme } from "./containers.js";

applyContainerTheme(S);
createRoot(document.getElementById("root")).render(<App />);
