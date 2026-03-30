const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { spawn } = require('child_process');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/', perMessageDeflate: false });

function resolveAppPath(inputPath, fallbackPath) {
  if (!inputPath) {
    return fallbackPath;
  }

  return path.isAbsolute(inputPath) ? inputPath : path.resolve(__dirname, inputPath);
}

function parsePositiveIntegerEnv(name, fallbackValue) {
  const rawValue = process.env[name];
  if (!rawValue) {
    return fallbackValue;
  }

  const parsedValue = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return fallbackValue;
  }

  return parsedValue;
}

function ensureParentDirectory(filename) {
  fs.mkdirSync(path.dirname(filename), { recursive: true });
}

function writeTextFileAtomic(filename, contents) {
  ensureParentDirectory(filename);
  const tempFile = path.join(
    path.dirname(filename),
    `.${path.basename(filename)}.${process.pid}.${Date.now()}.tmp`
  );
  fs.writeFileSync(tempFile, contents, 'utf8');
  fs.renameSync(tempFile, filename);
}

function readJsonFile(filename) {
  try {
    return JSON.parse(fs.readFileSync(filename, 'utf8'));
  } catch (err) {
    return null;
  }
}

function readStateFileSnapshot() {
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    return {
      raw,
      state: JSON.parse(raw)
    };
  } catch (err) {
    return null;
  }
}

const HOST = process.env.HOST || '127.0.0.1';
const PORT = parsePositiveIntegerEnv('PORT', 3000);
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || null;
const STATE_POLL_INTERVAL_MS = parsePositiveIntegerEnv('STATE_POLL_INTERVAL_MS', 150);
const REWARD_HISTORY_LIMIT = parsePositiveIntegerEnv('REWARD_HISTORY_LIMIT', 1000);
const EPISODE_HISTORY_LIMIT = parsePositiveIntegerEnv('EPISODE_HISTORY_LIMIT', 500);
const PAYLOAD_HISTORY_LIMIT = parsePositiveIntegerEnv('PAYLOAD_HISTORY_LIMIT', 200);
const STATE_STALE_AFTER_MS = parsePositiveIntegerEnv(
  'STATE_STALE_AFTER_MS',
  Math.max(STATE_POLL_INTERVAL_MS * 8, 3000)
);
const CLIENT_BUILD_DIR = resolveAppPath(process.env.CLIENT_BUILD_DIR, path.join(__dirname, 'client', 'build'));
const CLIENT_INDEX_FILE = path.join(CLIENT_BUILD_DIR, 'index.html');
const DASHBOARD_SNAPSHOT_FILE = resolveAppPath(
  process.env.DASHBOARD_SNAPSHOT_FILE,
  path.join(__dirname, 'runtime', 'dashboard-snapshot.json')
);
const SIMULATOR_DIR = resolveAppPath(
  process.env.SIMULATOR_DIR,
  path.join(__dirname, '..', 'autonomus', 'autonomous-rl-vehicle', 'simulator')
);
const SIMULATOR_RUNTIME_FILE = resolveAppPath(
  process.env.SIMULATOR_RUNTIME_FILE,
  path.join(SIMULATOR_DIR, 'runtime', 'display.env')
);
const SIMULATOR_FRAME_SCRIPT = resolveAppPath(
  process.env.SIMULATOR_FRAME_SCRIPT,
  path.join(SIMULATOR_DIR, 'capture_frame.py')
);
const stateFileCandidates = [
  process.env.STATE_FILE,
  process.env.STATE_JSON_PATH,
  path.join(SIMULATOR_DIR, 'state.json'),
  path.join(__dirname, 'state.json')
]
  .filter(Boolean)
  .map(candidate => resolveAppPath(candidate, candidate));

const STATE_FILE = stateFileCandidates.find(candidate => fs.existsSync(candidate)) || stateFileCandidates[0];
const hasClientBuild = fs.existsSync(CLIENT_INDEX_FILE);

// Middleware
app.use(cors());
app.use(express.json());

if (hasClientBuild) {
  app.use(express.static(CLIENT_BUILD_DIR));
}

// Store for historical data
let rewardHistory = [];
let episodeHistory = [];
let currentState = null;
let lastStateUpdatedAt = null;
let lastStateFileRaw = null;
const connectedClients = new Set();

function trimHistory(items, limit) {
  if (items.length <= limit) {
    return items;
  }

  return items.slice(-limit);
}

function persistDashboardSnapshot() {
  try {
    writeTextFileAtomic(
      DASHBOARD_SNAPSHOT_FILE,
      JSON.stringify(
        {
          version: 1,
          savedAt: new Date().toISOString(),
          lastStateUpdatedAt,
          currentState,
          rewardHistory,
          episodeHistory
        },
        null,
        2
      )
    );
  } catch (err) {
    console.error('Failed to persist dashboard snapshot:', err.message);
  }
}

function restoreDashboardSnapshot() {
  const snapshot = readJsonFile(DASHBOARD_SNAPSHOT_FILE);
  if (!snapshot || typeof snapshot !== 'object') {
    return false;
  }

  rewardHistory = trimHistory(Array.isArray(snapshot.rewardHistory) ? snapshot.rewardHistory : [], REWARD_HISTORY_LIMIT);
  episodeHistory = trimHistory(Array.isArray(snapshot.episodeHistory) ? snapshot.episodeHistory : [], EPISODE_HISTORY_LIMIT);
  currentState = snapshot.currentState && typeof snapshot.currentState === 'object' ? snapshot.currentState : null;
  lastStateUpdatedAt = typeof snapshot.lastStateUpdatedAt === 'string' ? snapshot.lastStateUpdatedAt : null;

  return Boolean(currentState || rewardHistory.length || episodeHistory.length);
}

function parseKeyValueFile(filename) {
  try {
    const contents = fs.readFileSync(filename, 'utf8');
    return contents
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .reduce((result, line) => {
        const separator = line.indexOf('=');
        if (separator === -1) {
          return result;
        }

        const key = line.slice(0, separator);
        const value = line.slice(separator + 1);
        result[key] = value;
        return result;
      }, {});
  } catch (err) {
    return null;
  }
}

function getSimulatorCaptureEnv() {
  const runtimeInfo = parseKeyValueFile(SIMULATOR_RUNTIME_FILE);
  if (!runtimeInfo?.DISPLAY || !runtimeInfo?.XAUTHORITY) {
    return null;
  }

  return runtimeInfo;
}

function getDisplaySocketPath(display) {
  const match = /^:([0-9]+)/.exec(display || '');
  if (!match) {
    return null;
  }

  return path.join('/tmp/.X11-unix', `X${match[1]}`);
}

function getPayloadHistory(items) {
  return trimHistory(items, PAYLOAD_HISTORY_LIMIT);
}

function getStateAgeMs() {
  if (!lastStateUpdatedAt) {
    return null;
  }

  const updatedAt = Date.parse(lastStateUpdatedAt);
  if (!Number.isFinite(updatedAt)) {
    return null;
  }

  return Math.max(0, Date.now() - updatedAt);
}

function isSimulatorRunning() {
  const stateAgeMs = getStateAgeMs();
  return Boolean(currentState) && stateAgeMs !== null && stateAgeMs <= STATE_STALE_AFTER_MS;
}

function hasSimulatorCaptureSupport() {
  const runtimeInfo = getSimulatorCaptureEnv();
  if (!runtimeInfo || !fs.existsSync(SIMULATOR_FRAME_SCRIPT)) {
    return false;
  }

  const displaySocket = getDisplaySocketPath(runtimeInfo.DISPLAY);
  if (!displaySocket) {
    return true;
  }

  return fs.existsSync(displaySocket);
}

function updateHistory(state) {
  if (!state) {
    return;
  }

  const recordedAt = new Date().toISOString();

  if (currentState && state.episode !== currentState.episode) {
    rewardHistory.push({
      episode: currentState.episode,
      reward: currentState.total_reward,
      avgReward: currentState.avg_reward,
      epsilon: currentState.epsilon,
      recordedAt
    });
    rewardHistory = trimHistory(rewardHistory, REWARD_HISTORY_LIMIT);
  }

  if (!currentState || state.step !== currentState.step || state.episode !== currentState.episode) {
    episodeHistory.push({
      episode: state.episode,
      step: state.step,
      reward: state.total_reward,
      position: state.position,
      sensors: state.sensors,
      collisions: state.collisions,
      recordedAt
    });
    episodeHistory = trimHistory(episodeHistory, EPISODE_HISTORY_LIMIT);
  }

  currentState = state;
}

function applyLatestState(state, rawState) {
  if (!state || typeof state !== 'object') {
    return false;
  }

  if (rawState === lastStateFileRaw) {
    return false;
  }

  updateHistory(state);
  lastStateUpdatedAt = new Date().toISOString();
  lastStateFileRaw = rawState;
  persistDashboardSnapshot();
  return true;
}

function syncStateFromDisk() {
  const snapshot = readStateFileSnapshot();
  if (!snapshot) {
    return false;
  }

  return applyLatestState(snapshot.state, snapshot.raw);
}

// Broadcast state to all connected clients
function broadcastState(state) {
  const message = JSON.stringify({
    type: 'state_update',
    data: state,
    rewardHistory: getPayloadHistory(rewardHistory),
    episodeHistory: getPayloadHistory(episodeHistory),
    timestamp: new Date().toISOString(),
    lastStateUpdatedAt
  });

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// WebSocket connection handling
wss.on('connection', (ws) => {
  console.log('Client connected');
  connectedClients.add(ws);

  // Send current state and history to new client
  ws.send(JSON.stringify({
    type: 'init',
    data: currentState,
    rewardHistory: getPayloadHistory(rewardHistory),
    episodeHistory: getPayloadHistory(episodeHistory),
    lastStateUpdatedAt
  }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'request_history') {
        ws.send(JSON.stringify({
          type: 'history',
          rewardHistory: getPayloadHistory(rewardHistory),
          episodeHistory: getPayloadHistory(episodeHistory)
        }));
      }
    } catch (err) {
      console.error('Error processing message:', err);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    connectedClients.delete(ws);
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err);
  });
});

if (restoreDashboardSnapshot()) {
  console.log(`Restored dashboard snapshot from ${DASHBOARD_SNAPSHOT_FILE}`);
}

if (syncStateFromDisk()) {
  console.log(`Loaded initial simulator state from ${STATE_FILE}`);
}

// Poll state file for changes
setInterval(() => {
  if (syncStateFromDisk()) {
    broadcastState(currentState);
  }
}, STATE_POLL_INTERVAL_MS); // Poll frequently so telemetry keeps up with the live simulator feed

// REST API endpoints
app.get('/api/state', (req, res) => {
  syncStateFromDisk();
  res.json({
    state: currentState || {},
    rewardHistory: getPayloadHistory(rewardHistory),
    episodeHistory: getPayloadHistory(episodeHistory),
    clientCount: connectedClients.size,
    lastStateUpdatedAt
  });
});

app.get('/api/history', (req, res) => {
  res.json({
    rewards: getPayloadHistory(rewardHistory),
    episodes: getPayloadHistory(episodeHistory)
  });
});

app.get('/api/status', (req, res) => {
  syncStateFromDisk();
  const simulatorRunning = isSimulatorRunning();
  res.json({
    simulatorRunning,
    connectedClients: connectedClients.size,
    lastUpdate: new Date().toISOString(),
    lastStateUpdatedAt,
    stateAgeMs: getStateAgeMs(),
    currentEpisode: currentState?.episode || 0,
    frontendBuilt: hasClientBuild,
    host: HOST,
    stateFile: STATE_FILE,
    snapshotFile: DASHBOARD_SNAPSHOT_FILE,
    simulatorDir: SIMULATOR_DIR,
    simulatorFeedAvailable: hasSimulatorCaptureSupport(),
    pollIntervalMs: STATE_POLL_INTERVAL_MS,
    stateStaleAfterMs: STATE_STALE_AFTER_MS
  });
});

app.get('/api/simulator/status', (req, res) => {
  const simulatorCapture = getSimulatorCaptureEnv();
  res.json({
    available: hasSimulatorCaptureSupport(),
    display: simulatorCapture?.DISPLAY || null,
    xauthority: simulatorCapture?.XAUTHORITY || null,
    frameScript: fs.existsSync(SIMULATOR_FRAME_SCRIPT)
  });
});

app.get('/api/simulator/frame', (req, res) => {
  const simulatorCapture = getSimulatorCaptureEnv();
  if (!simulatorCapture) {
    res.status(503).json({
      error: 'Simulator display metadata not found.',
      hint: 'Start the simulator with autonomus/autonomous-rl-vehicle/simulator/start_web_simulator.sh'
    });
    return;
  }

  if (!fs.existsSync(SIMULATOR_FRAME_SCRIPT)) {
    res.status(500).json({
      error: 'Simulator frame capture script is missing.'
    });
    return;
  }

  const captureProcess = spawn('python3', [SIMULATOR_FRAME_SCRIPT], {
    env: {
      ...process.env,
      DISPLAY: simulatorCapture.DISPLAY,
      XAUTHORITY: simulatorCapture.XAUTHORITY
    }
  });

  const stdoutChunks = [];
  const stderrChunks = [];
  let responded = false;

  captureProcess.stdout.on('data', chunk => {
    stdoutChunks.push(chunk);
  });

  captureProcess.stderr.on('data', chunk => {
    stderrChunks.push(chunk);
  });

  captureProcess.on('error', err => {
    if (responded) {
      return;
    }

    responded = true;
    res.status(500).json({
      error: 'Failed to start simulator frame capture.',
      details: err.message
    });
  });

  captureProcess.on('close', code => {
    if (responded) {
      return;
    }

    responded = true;
    if (code !== 0) {
      res.status(500).json({
        error: 'Failed to capture simulator frame.',
        details: Buffer.concat(stderrChunks).toString().trim()
      });
      return;
    }

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.send(Buffer.concat(stdoutChunks));
  });
});

// Serve React app
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }

  if (!hasClientBuild) {
    res.status(503).send(
      'Frontend build not found. Run "npm --prefix client install" and "npm --prefix client run build" in rl-dashboard-nextgen.'
    );
    return;
  }

  res.sendFile(CLIENT_INDEX_FILE);
});

let isShuttingDown = false;

function shutdownServer(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`Received ${signal}. Saving dashboard snapshot and shutting down.`);
  persistDashboardSnapshot();
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdownServer('SIGINT'));
process.on('SIGTERM', () => shutdownServer('SIGTERM'));
process.on('exit', persistDashboardSnapshot);

server.listen(PORT, HOST, () => {
  const listenUrl = PUBLIC_BASE_URL || `http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`;
  console.log(`RL Dashboard Server running on ${listenUrl}`);
  console.log('WebSocket ready for real-time updates');
  console.log(`Reading state from: ${STATE_FILE}`);
  console.log(`Persisting dashboard snapshot to: ${DASHBOARD_SNAPSHOT_FILE}`);
  console.log(`Simulator directory: ${SIMULATOR_DIR}`);
  console.log(`State polling interval: ${STATE_POLL_INTERVAL_MS}ms`);
  console.log(`Local-only binding: ${HOST}`);
  console.log(`Frontend build available: ${hasClientBuild ? 'yes' : 'no'}`);
});
