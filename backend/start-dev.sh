#!/bin/bash
# Local dev helper: starts MariaDB (if not running), the PHP REST API (port 8000) and the WebSocket server (port 8081).
cd "$(dirname "$0")"
pgrep -x mariadbd >/dev/null || { mkdir -p /run/mysqld; chown mysql /run/mysqld 2>/dev/null; (setsid nohup mysqld_safe --user=mysql >/tmp/db.log 2>&1 &); }
for i in $(seq 1 30); do mariadb -e "select 1" >/dev/null 2>&1 && break; sleep 1; done
pgrep -f "^php -S 127.0.0.1:8000" >/dev/null || (setsid nohup php -S 127.0.0.1:8000 -t . >/tmp/rest.log 2>&1 &)
pgrep -f "^php websocket/server.php" >/dev/null || (setsid nohup php websocket/server.php >/tmp/ws.log 2>&1 &)
sleep 1; echo "services up"
