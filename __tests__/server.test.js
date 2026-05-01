jest.mock('../automation/linkedin', () => ({ run: jest.fn().mockResolvedValue(undefined) }));
jest.mock('../automation/indeed', () => ({ run: jest.fn().mockResolvedValue(undefined) }));

const request = require('supertest');
const logger = require('../automation/logger');
const app = require('../server');

const VALID_BODY = {
  platform: 'linkedin',
  email: 'test@example.com',
  password: 'secret',
  keywords: 'UI designer',
};

function resetLogger() {
  logger.state.running = false;
  logger.state.stopRequested = false;
  logger.state.logs = [];
  logger.state.applied = 0;
  logger.state.skipped = 0;
  logger.state.errors = 0;
  logger.state.total = 0;
  logger.state.platform = null;
  logger.state.startedAt = null;
}

beforeEach(() => {
  resetLogger();
  jest.clearAllMocks();
});

describe('POST /api/auto-apply/start — validation', () => {
  test('400 when email is missing', async () => {
    const { email, ...body } = VALID_BODY;
    const res = await request(app).post('/api/auto-apply/start').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/);
  });

  test('400 when password is missing', async () => {
    const { password, ...body } = VALID_BODY;
    const res = await request(app).post('/api/auto-apply/start').send(body);
    expect(res.status).toBe(400);
  });

  test('400 when keywords are missing', async () => {
    const { keywords, ...body } = VALID_BODY;
    const res = await request(app).post('/api/auto-apply/start').send(body);
    expect(res.status).toBe(400);
  });

  test('400 for unsupported platform', async () => {
    const res = await request(app).post('/api/auto-apply/start').send({ ...VALID_BODY, platform: 'glassdoor' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/platform/);
  });

  test('409 when automation is already running', async () => {
    logger.state.running = true;
    const res = await request(app).post('/api/auto-apply/start').send(VALID_BODY);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already running/i);
  });
});

describe('POST /api/auto-apply/start — platform dispatch', () => {
  test('starts linkedin automation and returns ok:true', async () => {
    const res = await request(app).post('/api/auto-apply/start').send(VALID_BODY);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(require('../automation/linkedin').run).toHaveBeenCalledTimes(1);
  });

  test('starts indeed automation for indeed platform', async () => {
    const res = await request(app).post('/api/auto-apply/start').send({ ...VALID_BODY, platform: 'indeed' });
    expect(res.status).toBe(200);
    expect(require('../automation/indeed').run).toHaveBeenCalledTimes(1);
  });

  test('starts linkedin for both platform', async () => {
    const res = await request(app).post('/api/auto-apply/start').send({ ...VALID_BODY, platform: 'both' });
    expect(res.status).toBe(200);
    expect(require('../automation/linkedin').run).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/auto-apply/start — option parsing', () => {
  test('clamps maxApplications to 20 when value exceeds limit', async () => {
    await request(app).post('/api/auto-apply/start').send({ ...VALID_BODY, maxApplications: 100 });
    const opts = require('../automation/linkedin').run.mock.calls[0][0];
    expect(opts.maxApplications).toBe(20);
  });

  test('defaults maxApplications to 5 when not provided', async () => {
    await request(app).post('/api/auto-apply/start').send(VALID_BODY);
    const opts = require('../automation/linkedin').run.mock.calls[0][0];
    expect(opts.maxApplications).toBe(5);
  });

  test('defaults minScore to 50 when not provided', async () => {
    await request(app).post('/api/auto-apply/start').send(VALID_BODY);
    const opts = require('../automation/linkedin').run.mock.calls[0][0];
    expect(opts.minScore).toBe(50);
  });

  test('passes provided minScore through', async () => {
    await request(app).post('/api/auto-apply/start').send({ ...VALID_BODY, minScore: 75 });
    const opts = require('../automation/linkedin').run.mock.calls[0][0];
    expect(opts.minScore).toBe(75);
  });

  test('defaults location to empty string when not provided', async () => {
    await request(app).post('/api/auto-apply/start').send(VALID_BODY);
    const opts = require('../automation/linkedin').run.mock.calls[0][0];
    expect(opts.location).toBe('');
  });
});

describe('GET /api/auto-apply/status', () => {
  test('returns 200 with snapshot shape', async () => {
    const res = await request(app).get('/api/auto-apply/status');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('running');
    expect(res.body).toHaveProperty('logs');
    expect(res.body).toHaveProperty('applied');
  });

  test('reflects current logger state', async () => {
    logger.reset('indeed');
    logger.state.applied = 4;
    const res = await request(app).get('/api/auto-apply/status');
    expect(res.body.running).toBe(true);
    expect(res.body.platform).toBe('indeed');
    expect(res.body.applied).toBe(4);
  });
});

describe('POST /api/auto-apply/stop', () => {
  test('returns ok when not running', async () => {
    const res = await request(app).post('/api/auto-apply/stop');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.message).toMatch(/not running/i);
  });

  test('sets stopRequested and returns ok when running', async () => {
    logger.state.running = true;
    const res = await request(app).post('/api/auto-apply/stop');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(logger.state.stopRequested).toBe(true);
  });
});
