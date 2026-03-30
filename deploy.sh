#!/bin/bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cat <<EOF
Autonomous Vehicle RL Dashboard Deployment Helper

Recommended public deployment:
1. Clone this repo onto a Linux VPS or VM.
2. Run the simulator with wine + xvfb.
3. Run the dashboard server on 127.0.0.1:3000.
4. Put Nginx in front with HTTPS.

Main repo guide:
  $REPO_ROOT/README.md

Reusable config files:
  $REPO_ROOT/deploy/env/dashboard.env.example
  $REPO_ROOT/deploy/env/simulator.env.example
  $REPO_ROOT/deploy/systemd/autonomous-rl-dashboard.service
  $REPO_ROOT/deploy/systemd/autonomous-rl-simulator.service
  $REPO_ROOT/deploy/nginx/autonomous-rl-dashboard.conf

Local quick start:
  cd "$REPO_ROOT/rl-dashboard-nextgen"
  npm ci
  npm --prefix client ci
  npm --prefix client run build

  cd "$REPO_ROOT/autonomus/autonomous-rl-vehicle/simulator"
  ./start_web_simulator.sh

  cd "$REPO_ROOT/rl-dashboard-nextgen"
  node server.js
EOF
