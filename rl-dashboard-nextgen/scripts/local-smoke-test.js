#!/usr/bin/env node

const assert = require('assert/strict');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const WebSocket = require('ws');

const dashboardDir = path.resolve(__dirname, '..');
const serverPath = path.join(dashboardDir, 'server.js');
const clientBuildDir = path.join(dashboardDir, 'client', 'build');

function sleep(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function writeJson(filename, value) {
  fs.writeFileSync(filename, JSON.stringify(value, null, 2));
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      probe.close(() => {
        resolve(address.port);
      });
    });
  });
}

async function waitFor(label, callback, timeoutMs = 15000) {
  const startedAt = Date.now();
  let lastError = null;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const result = await callback();
      if (result) {
        return result;
      }
    } catch (error) {
      lastError = error;
    }

    await sleep(100);
  }

  if (lastError) {
    throw lastError;
  }

  throw new Error(`Timed out waiting for ${label}`);
}

async function fetchJson(url) {
  const response = await fetch(url);
  const responseText = await response.text();
  assert.equal(response.ok, true, `Expected ${url} to succeed, received ${response.status}: ${responseText}`);
  return JSON.parse(responseText);
}

async function startServer(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverPath], {
      cwd: dashboardDir,
      env: {
        ...process.env,
        ...env
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const fail = error => {
      if (settled) {
        return;
      }

      settled = true;
      child.kill('SIGTERM');
      reject(error);
    };

    const timeout = setTimeout(() => {
      fail(new Error(`Server did not start in time.\nstdout:\n${stdout}\nstderr:\n${stderr}`));
    }, 15000);

    child.stdout.on('data', chunk => {
      stdout += chunk.toString();
      if (!settled && stdout.includes('RL Dashboard Server running on')) {
        settled = true;
        clearTimeout(timeout);
        resolve({ child, getStdout: () => stdout, getStderr: () => stderr });
      }
    });

    child.stderr.on('data', chunk => {
      stderr += chunk.toString();
    });

    child.on('exit', code => {
      if (!settled) {
        clearTimeout(timeout);
        reject(new Error(`Server exited early with code ${code}.\nstdout:\n${stdout}\nstderr:\n${stderr}`));
      }
    });
  });
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) {
    return;
  }

  child.kill('SIGTERM');
  await new Promise(resolve => {
    child.once('exit', resolve);
  });
}

async function connectWebSocket(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);

    socket.once('message', data => {
      try {
        resolve({ socket, message: JSON.parse(data.toString()) });
      } catch (error) {
        reject(error);
      }
    });

    socket.once('error', reject);
  });
}

function buildState({ episode, step, totalReward, lastAction }) {
  return {
    episode,
    step,
    total_reward: totalReward,
    avg_reward: totalReward / Math.max(1, step),
    epsilon: 0.4,
    position: { x: 420 + step, y: 300 + episode },
    angle: 45.1,
    speed: 0.8,
    steering: 0.2,
    sensors: {
      front: 0.6,
      front_left: 0.5,
      front_right: 0.4,
      left: 0.7,
      right: 0.8
    },
    collisions: 0,
    last_action: lastAction
  };
}

async function main() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'av-rl-smoke-'));
  const stateFile = path.join(tempDir, 'state.json');
  const snapshotFile = path.join(tempDir, 'dashboard-snapshot.json');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  writeJson(stateFile, buildState({ episode: 1, step: 1, totalReward: 4.2, lastAction: 'ACCELERATE' }));

  const env = {
    HOST: '127.0.0.1',
    PORT: String(port),
    CLIENT_BUILD_DIR: clientBuildDir,
    STATE_FILE: stateFile,
    DASHBOARD_SNAPSHOT_FILE: snapshotFile,
    STATE_POLL_INTERVAL_MS: '50',
    STATE_STALE_AFTER_MS: '60000'
  };

  let server = null;
  let socket = null;

  try {
    server = await startServer(env);

    await waitFor('initial dashboard state', async () => {
      const snapshot = await fetchJson(`${baseUrl}/api/state`);
      return snapshot.state?.episode === 1 && snapshot.state?.step === 1 ? snapshot : null;
    });

    const wsConnection = await connectWebSocket(`ws://127.0.0.1:${port}`);
    socket = wsConnection.socket;
    assert.equal(wsConnection.message.type, 'init');
    assert.equal(wsConnection.message.data.episode, 1);
    assert.equal(wsConnection.message.data.step, 1);

    writeJson(stateFile, buildState({ episode: 1, step: 2, totalReward: 8.5, lastAction: 'TURN_RIGHT' }));
    await waitFor('step 2 state', async () => {
      const snapshot = await fetchJson(`${baseUrl}/api/state`);
      return snapshot.state?.step === 2 ? snapshot : null;
    });

    writeJson(stateFile, buildState({ episode: 2, step: 1, totalReward: 2.1, lastAction: 'BRAKE' }));
    const historyBeforeRestart = await waitFor('episode transition history', async () => {
      const history = await fetchJson(`${baseUrl}/api/history`);
      return history.rewards?.length >= 1 && history.episodes?.length >= 2 ? history : null;
    });

    const status = await fetchJson(`${baseUrl}/api/status`);
    assert.equal(status.host, '127.0.0.1');
    assert.equal(status.snapshotFile, snapshotFile);
    assert.equal(status.frontendBuilt, true);
    assert.equal(fs.existsSync(snapshotFile), true);

    socket.close();
    socket = null;
    await stopServer(server.child);
    server = null;

    server = await startServer(env);
    const historyAfterRestart = await waitFor('restored dashboard history', async () => {
      const history = await fetchJson(`${baseUrl}/api/history`);
      return history.rewards?.length >= historyBeforeRestart.rewards.length ? history : null;
    });

    const stateAfterRestart = await fetchJson(`${baseUrl}/api/state`);
    assert.equal(stateAfterRestart.state.episode, 2);
    assert.equal(stateAfterRestart.state.step, 1);
    assert.equal(historyAfterRestart.rewards.length >= historyBeforeRestart.rewards.length, true);

    console.log('Local smoke test passed.');
    console.log(`Snapshot file: ${snapshotFile}`);
    console.log(`State file: ${stateFile}`);
  } finally {
    if (socket) {
      socket.close();
    }

    if (server) {
      await stopServer(server.child);
    }

    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error.stack || error.message);
  process.exit(1);
});
