# Update: dynamic containers + direct 40 Lines mode

## 1. Data-driven container themes
* `frontend/src/data/containerThemes.js`  theme + image data (6 themes, 7 images). Add a theme by adding one object.
* `frontend/src/containers.js`  merges theme + user overrides and writes CSS variables (`--ct-*`).
* `frontend/css/Containers.css`  reusable `.rs-container` class (image as the element's own background, `cover`, clipped to rounded corners, auto height so it grows with content; overlay keeps text readable).
* `frontend/src/components/ContainerThemePicker.jsx` + new **Containers** tab in Customization: choose a theme, then override image, base color, overlay color/strength, corner radius and text tone. Saved in localStorage (`containerTheme`, `containerOverrides`).
* `frontend/public/containers/*.jpg`  new background images.
* Opted in with `rs-container`: Customization panel and preview, Character-select center panel, mode cards, 40 Lines results panel. To theme another panel, add the class to it.
  Not opted in (kept as-is): Settings, Online and Profile cards. Settings rows have light surfaces that were unreadable on dark themes and Online/Profile need the backend to check.

## 2. 40 Lines (`sprint`)
* `pages/ModePage.jsx`, `App.jsx`: choosing 40 Lines calls `start("sprint")` and opens the game immediately (no character, skills, ultimate, FT or preview screens).
* `game/game.js`: fixed neutral setup (no skills/ultimate, your saved selections untouched); `input()` ignores skill, ultimate, Surge and Block keys.
* `game/skills.js`, `combat.js`, `board.js`: defensive guards (no skills, no energy gain, no "ultimate ready" voice).
* `game/update.js`: constant gravity, ends at 40 lines (`COMPLETE`), records time and personal best (`bestSprint`), tracks max combo.
* `game/board.js`: per-run stats (pieces, T-Spins, Tetris clears).
* `render.js`: HUD shows lines `n/40`, progress bar, PPS, pieces, score and a centisecond timer; skill/character/surge/block HUD hidden in this mode.
* `components/SprintPanel.jsx` + `Game.jsx`: results (and pause) panel with time, stats, Retry and Mode select.
* Other modes unchanged. Note: your code has VS Bot, Solo, Survival, Practice (no Marathon/Blitz).

## Other
* `frontend/package.json`: added `sass` (devDependency). The project imports `GlobalCss.scss` but did not list it, so a fresh `npm install` could not build.
* `frontend/tests/`: Playwright scripts used to verify both features (they expect `npx vite --port 5175`).
