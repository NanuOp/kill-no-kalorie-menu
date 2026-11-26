#!/usr/bin/env bash
# Django + Next.js + ngrok for Razorpay (public HTTPS URLs).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Stopping old dev servers and tunnels…"
pkill -f "manage.py runserver" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
bash scripts/ngrok-tunnel.sh stop 2>/dev/null || true
bash scripts/demo-tunnel.sh stop 2>/dev/null || true

echo "Starting Django on :8000…"
(cd backend && ./.venv/bin/python manage.py runserver 8000) &
sleep 2

echo "Starting Next.js on :3000…"
./node_modules/.bin/next dev -p 3000 &
sleep 4

echo "Starting ngrok tunnels…"
bash scripts/ngrok-tunnel.sh start

set -a
# shellcheck disable=SC1091
source demo-tunnel.env
set +a

echo "Restarting Django + Next with tunnel env…"
pkill -f "manage.py runserver" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
sleep 1

(cd backend && ./.venv/bin/python manage.py runserver 8000) &
sleep 2
./node_modules/.bin/next dev -p 3000 &

echo ""
echo "Ready. Open in browser: $KNK_DEMO_FRONTEND_URL"
echo "Keep this terminal open."

wait
