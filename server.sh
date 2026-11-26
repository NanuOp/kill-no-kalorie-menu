#!/usr/bin/env bash
# Start Django, Next.js, and ngrok tunnels for Razorpay testing.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

exec bash scripts/dev-ngrok.sh
