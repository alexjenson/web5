const logger = require('../automation/logger');

beforeEach(() => {
  logger.state.running = false;
  logger.state.startedAt = null;
  logger.state.platform = null;
  logger.state.logs = [];
  logger.state.applied = 0;
  logger.state.skipped = 0;
  logger.state.errors = 0;
  logger.state.total = 0;
  logger.state.stopRequested = false;
});

describe('reset', () => {
  test('sets running true and clears all counters', () => {
    logger.state.applied = 5;
    logger.state.errors = 2;
    logger.state.skipped = 1;
    logger.reset('linkedin');
    expect(logger.state.running).toBe(true);
    expect(logger.state.platform).toBe('linkedin');
    expect(logger.state.applied).toBe(0);
    expect(logger.state.skipped).toBe(0);
    expect(logger.state.errors).toBe(0);
    expect(logger.state.total).toBe(0);
    expect(logger.state.logs).toHaveLength(0);
    expect(logger.state.stopRequested).toBe(false);
  });

  test('records startedAt as a number', () => {
    const before = Date.now();
    logger.reset('indeed');
    expect(logger.state.startedAt).toBeGreaterThanOrEqual(before);
  });

  test('accepts different platform names', () => {
    logger.reset('indeed');
    expect(logger.state.platform).toBe('indeed');
  });
});

describe('done', () => {
  test('sets running to false', () => {
    logger.state.running = true;
    logger.done();
    expect(logger.state.running).toBe(false);
  });
});

describe('requestStop', () => {
  test('sets stopRequested to true', () => {
    logger.requestStop();
    expect(logger.state.stopRequested).toBe(true);
  });
});

describe('log levels', () => {
  test('info appends entry with correct level and message', () => {
    logger.info('hello info');
    expect(logger.state.logs).toHaveLength(1);
    expect(logger.state.logs[0].level).toBe('info');
    expect(logger.state.logs[0].msg).toBe('hello info');
  });

  test('warn appends entry with level warn', () => {
    logger.warn('a warning');
    expect(logger.state.logs[0].level).toBe('warn');
    expect(logger.state.logs[0].msg).toBe('a warning');
  });

  test('error appends entry with level error', () => {
    logger.error('something broke');
    expect(logger.state.logs[0].level).toBe('error');
    expect(logger.state.logs[0].msg).toBe('something broke');
  });

  test('success appends entry with level success', () => {
    logger.success('job applied');
    expect(logger.state.logs[0].level).toBe('success');
    expect(logger.state.logs[0].msg).toBe('job applied');
  });

  test('every log entry has an ISO timestamp', () => {
    logger.info('with timestamp');
    const { time } = logger.state.logs[0];
    expect(typeof time).toBe('string');
    expect(() => new Date(time)).not.toThrow();
    expect(new Date(time).toISOString()).toBe(time);
  });

  test('multiple calls accumulate entries in order', () => {
    logger.info('first');
    logger.warn('second');
    logger.error('third');
    expect(logger.state.logs).toHaveLength(3);
    expect(logger.state.logs.map(e => e.msg)).toEqual(['first', 'second', 'third']);
  });
});

describe('circular buffer', () => {
  test('never exceeds 500 entries', () => {
    for (let i = 0; i < 510; i++) logger.info(`msg ${i}`);
    expect(logger.state.logs).toHaveLength(500);
  });

  test('oldest entries are dropped when buffer is full', () => {
    for (let i = 0; i < 510; i++) logger.info(`msg ${i}`);
    expect(logger.state.logs[0].msg).toBe('msg 10');
    expect(logger.state.logs[499].msg).toBe('msg 509');
  });
});

describe('snapshot', () => {
  test('reflects current state values', () => {
    logger.reset('linkedin');
    logger.state.applied = 3;
    logger.state.skipped = 1;
    logger.info('applied job');

    const snap = logger.snapshot();
    expect(snap.running).toBe(true);
    expect(snap.platform).toBe('linkedin');
    expect(snap.applied).toBe(3);
    expect(snap.skipped).toBe(1);
    expect(snap.logs).toHaveLength(1);
  });

  test('returns a shallow copy of logs — mutations do not affect state', () => {
    logger.info('original');
    const snap = logger.snapshot();
    snap.logs.push({ level: 'info', msg: 'injected', time: new Date().toISOString() });
    expect(logger.state.logs).toHaveLength(1);
  });

  test('does not expose stopRequested', () => {
    const snap = logger.snapshot();
    expect(snap).not.toHaveProperty('stopRequested');
  });
});
