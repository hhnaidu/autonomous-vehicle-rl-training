# Autonomous Vehicle RL Training Dashboard

This repo combines a simulator and a web dashboard for observing a reinforcement-learning vehicle agent in real time.

## What Is In The Repo

- `autonomus/autonomous-rl-vehicle/simulator/`
  The simulator that writes live telemetry to `state.json` and can expose a browser-friendly frame feed through `wine + xvfb`.
- `rl-dashboard-nextgen/`
  The Node.js + React dashboard. The Node server serves the built frontend, reads simulator telemetry, and pushes live updates over WebSocket.

## How It Works

```text
Simulator
  -> writes state.json
  -> optionally exposes a virtual display for screenshots

Node server
  -> reads state.json
  -> serves the React build
  -> exposes REST + WebSocket endpoints

Browser
  -> loads the dashboard
  -> subscribes to live updates
```

## Local Quick Start

### 1. Install dashboard dependencies

```bash
cd rl-dashboard-nextgen
npm ci
npm --prefix client ci
npm --prefix client run build
```

### 2. Start the simulator

Recommended web-compatible launcher:

```bash
cd autonomus/autonomous-rl-vehicle/simulator
./start_web_simulator.sh
```

This script starts the checked-in simulator binary with `wine + xvfb` and writes display metadata to `runtime/display.env`.

### 3. Start the dashboard server

```bash
cd rl-dashboard-nextgen
node server.js
```

Then open `http://localhost:3000`.

The dashboard now binds to `127.0.0.1` by default, so it stays localhost-only unless you explicitly override `HOST`.

## Local Reliability

- The simulator autosaves training progress to `q_table.bin` and mirrors the latest checkpoint to `q_table.bin.bak`.
- The simulator writes `state.json` atomically so the dashboard does not consume partial updates.
- The dashboard persists live reward and episode history to `rl-dashboard-nextgen/runtime/dashboard-snapshot.json`, so restarting the local Node server does not wipe the training timeline.

For a quick local end-to-end check of the REST API, WebSocket stream, and restart recovery:

```bash
cd rl-dashboard-nextgen
node scripts/local-smoke-test.js
```

## Useful API Endpoints

- `GET /api/state`
- `GET /api/history`
- `GET /api/status`
- `GET /api/simulator/status`
- `GET /api/simulator/frame`

## Configuration

The dashboard server now supports environment-driven configuration instead of hardcoded local paths.

Important variables:

- `HOST`
- `PORT`
- `PUBLIC_BASE_URL`
- `STATE_FILE`
- `DASHBOARD_SNAPSHOT_FILE`
- `SIMULATOR_DIR`
- `SIMULATOR_RUNTIME_FILE`
- `SIMULATOR_FRAME_SCRIPT`
- `STATE_POLL_INTERVAL_MS`
- `STATE_STALE_AFTER_MS`

The simulator launcher also supports environment overrides:

- `SIMULATOR_BINARY`
- `SIMULATOR_WORKDIR`
- `SIMULATOR_MINGW_BIN`
- `SIMULATOR_RUNTIME_DIR`
- `SIMULATOR_RUNTIME_FILE`
- `SIMULATOR_XAUTHORITY_FILE`
- `SIMULATOR_STATE_FILE`
- `SIMULATOR_QTABLE_FILE`
- `SIMULATOR_QTABLE_BACKUP_FILE`
- `SIMULATOR_QTABLE_AUTOSAVE_STEPS`
- `SIMULATOR_QTABLE_AUTOSAVE_EPISODES`
- `SIMULATOR_XVFB_DISPLAY_NUMBER`
- `SIMULATOR_XVFB_SCREEN`
- `SIMULATOR_FONT_FILE`

## Included Ops Templates

This repo is configured for localhost use by default. If you later need reusable env, service, or reverse-proxy templates, they are in:

- [deploy/env/dashboard.env.example](deploy/env/dashboard.env.example)
- [deploy/env/simulator.env.example](deploy/env/simulator.env.example)
- [deploy/systemd/autonomous-rl-dashboard.service](deploy/systemd/autonomous-rl-dashboard.service)
- [deploy/systemd/autonomous-rl-simulator.service](deploy/systemd/autonomous-rl-simulator.service)
- [deploy/nginx/autonomous-rl-dashboard.conf](deploy/nginx/autonomous-rl-dashboard.conf)
