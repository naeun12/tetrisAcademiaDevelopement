# Riftstack (React + PHP + MySQL)

* `frontend/`  React (Vite, JavaScript). Offline modes work without the backend.
* `backend/`   PHP 8.2+ REST API, PHP WebSocket server, MySQL schema.
* `docs/ARCHITECTURE.md`  how it fits together and what is not done.

## Local setup (XAMPP or Laragon)
1. Start Apache and MySQL/MariaDB. Create a database and user, e.g. in phpMyAdmin or `mysql`:
   `CREATE DATABASE riftstack CHARACTER SET utf8mb4; CREATE USER 'riftstack'@'localhost' IDENTIFIED BY 'your-password'; GRANT ALL ON riftstack.* TO 'riftstack'@'localhost';`
2. `cd backend && cp .env.example .env` and set `DB_PASS`. Set `ALLOWED_ORIGINS` to your frontend origin (for example `http://localhost:5173`).
3. `php migrate.php` creates the tables.
4. REST API: either put `backend/` under Apache (XAMPP: `htdocs/riftstack/backend`, API base `http://localhost/riftstack/backend/api`) or run `php -S 127.0.0.1:8000 -t backend` (API base `http://127.0.0.1:8000/api`).
5. WebSocket server (keep it running): `php backend/websocket/server.php` (default port 8081).
6. Frontend: `cd frontend && cp .env.example .env.local`, set `VITE_API_URL` and `VITE_WS_URL`, then `npm install && npm run dev`.
7. Open two browser windows, register two accounts, choose Online, Quick match.

Composer is not required (the WebSocket server uses plain PHP sockets). `backend/start-dev.sh` is a convenience script for Linux dev containers.

## Deployment
* Shared PHP hosting can run the REST API and MySQL, but usually cannot keep a WebSocket process alive. Run `websocket/server.php` on a VPS (systemd/Supervisor) behind a TLS reverse proxy, and point `VITE_WS_URL` at `wss://your-domain/ws`.
* Set `GRAVITY_MULT=1` (the default) and a strong `DB_PASS`; keep `.env` out of the web root and out of git. Use an explicit `ALLOWED_ORIGINS`, never `*`.

## Tests
`backend/tests/e2e_backend.py` (needs `pip install websockets`; resets the dev database) checks accounts, validation, rooms, quick match, synchronisation, damage, ranked ratings, duplicate results, reconnect/forfeit and rate limits. `two_browsers.py` drives two Chromium sessions with Playwright. The dev `.env` for these used `RECONNECT_GRACE=4` and `GRAVITY_MULT=40`.
