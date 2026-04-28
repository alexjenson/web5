const state = {
  running: false,
  startedAt: null,
  platform: null,
  logs: [],
  applied: 0,
  skipped: 0,
  errors: 0,
  total: 0,
  stopRequested: false,
};

function log(level, msg) {
  const entry = { time: new Date().toISOString(), level, msg };
  state.logs.push(entry);
  if (state.logs.length > 500) state.logs.shift();
  console.log(`[${level.toUpperCase()}] ${msg}`);
}

function info(msg)  { log('info', msg); }
function warn(msg)  { log('warn', msg); }
function error(msg) { log('error', msg); }
function success(msg) { log('success', msg); }

function reset(platform) {
  state.running = true;
  state.startedAt = Date.now();
  state.platform = platform;
  state.logs = [];
  state.applied = 0;
  state.skipped = 0;
  state.errors = 0;
  state.total = 0;
  state.stopRequested = false;
}

function done() {
  state.running = false;
}

function requestStop() {
  state.stopRequested = true;
}

function snapshot() {
  return {
    running: state.running,
    platform: state.platform,
    logs: [...state.logs],
    applied: state.applied,
    skipped: state.skipped,
    errors: state.errors,
    total: state.total,
    startedAt: state.startedAt,
  };
}

module.exports = { state, info, warn, error, success, reset, done, requestStop, snapshot };
