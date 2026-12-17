#!/bin/bash
# Serve the app locally and open it in the browser. Ctrl+C to stop.
PORT=${PORT:-8000}
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID' EXIT
sleep 1
URL="http://localhost:$PORT/index.html"
if command -v open >/dev/null; then open "$URL"; else xdg-open "$URL"; fi
echo "Running at $URL (Ctrl+C to stop)"
wait $SERVER_PID
