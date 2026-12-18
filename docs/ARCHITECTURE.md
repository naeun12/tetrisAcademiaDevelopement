# Riftstack online: architecture

## What existed before
React/Vite client only: `rules.js` + `game.js` (engine), `characters.js`, `render.js` (canvas), `audio.js` (announcer and effects), bot AI inside `game.js`. No backend, no accounts. Offline modes are untouched and do not import any network code.

## What was added
```
React (frontend/src)                         PHP (backend/)
  services/*.js  --- fetch (REST) --------->  api/**.php  -> models/*.php -> MySQL
  Online.jsx     --- WebSocket ------------>  websocket/server.php
                                               handlers: room, matchmaking, game
                                               models/Sim.php  (authoritative engine)
```
* **MySQL** is the source of truth: accounts, stats, rooms, queue, matches, ratings, leaderboards (`migrations/001_schema.sql`, 14 tables, InnoDB, foreign keys, unique constraints).
* **REST (PHP, PDO prepared statements)**: register/login/logout (bcrypt via `password_hash`, random 256-bit bearer tokens stored as SHA-256 hashes), profile/statistics, leaderboards, rooms (create/join/leave with row locks), quick-match queue (unique per user), rating history. Rate limits are stored in MySQL.
* **WebSocket server (PHP, no Composer packages)**: authenticates each socket with the same token, holds live rooms, pairs queued players (rating window 100 + 25 per second waited; casual ignores rating), runs the match.
* **Authoritative simulation**: `Sim.php` is a PHP port of the game rules, skills, ultimates, Surge and Block. Clients send *inputs only* (`left`, `hard`, `s1`, ...). The server applies them, runs gravity, lock delay, garbage, projectiles and HP, and broadcasts 20 snapshots/second. Both players receive the same state, including the events that trigger announcer voices (`me`/`foe` is resolved per viewer, so each voice plays for the right character).
* **Ordering/duplicates**: input messages carry a sequence number (stale or repeated ones are ignored; 240 inputs/second cap); snapshots carry a number and server timestamp and the client drops old ones.
* **Results**: only the server calls `Matches::finish()`. It runs in one transaction, locks the match row and only proceeds if `status='playing'`, so a second call is rejected as a duplicate. Ratings (Elo, K=32) change only for ranked matchmaking games. There is no endpoint that accepts a result from a client.
* **Disconnects**: the simulation keeps running; the player has `RECONNECT_GRACE` seconds to reconnect (the client reconnects automatically and resumes). After that the match is a forfeit loss, counted in `abandons`. If both leave, the match is abandoned with no rating change. Matches orphaned by a server crash are closed without rating changes at startup. Ranked games exist only through matchmaking (private rooms are casual), which prevents rating farming between friends.

## Not included (be aware)
* No client-side prediction: online input latency is your network round trip (fine on LAN/good connections).
* Single PHP process; not load tested. Put TLS in front (nginx/Caddy `wss://`) and run it under systemd or Supervisor.
* Seasons table and per-season `leaderboard_entries` are written after ranked matches, but there is no season rollover job or season tab in the UI yet.
* "Invite friend" is an invite link (`?room=CODE`), not a friends list.
