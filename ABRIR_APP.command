#!/bin/zsh
cd "$(dirname "$0")"

echo "Iniciando Genuinos Mid Agenda..."
echo "Cuando veas 'Ready', la app estara disponible."
echo ""

npm run dev -- --hostname 127.0.0.1 --port 3000 &
SERVER_PID=$!

sleep 5
open -a "Google Chrome" "http://127.0.0.1:3000/admin"

wait $SERVER_PID
