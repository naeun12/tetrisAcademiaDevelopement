# Riftstack (React, JavaScript)

npm install
npm run dev

Voices: public/sounds/characters/<name>/<clip>.mp3 (164 generated clips). Regenerate with python3 tools/build_voices.py (needs flite and ffmpeg), or replace any mp3 with a real recording of the same file name. src/audio.js is the audio manager; the engine reports events through io.announce, io.fx and io.combo.

src/: rules.js, game.js, characters.js (logic), render.js (canvas), App.jsx, Game.jsx (UI).
