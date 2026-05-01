require('dotenv').config();
const express = require('express');
const path = require('path');
const logger = require('./automation/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ── Auto-Apply API ───────────────────────────────────────────────────────── */

app.post('/api/auto-apply/start', async (req, res) => {
  if (logger.state.running) {
    return res.status(409).json({ error: 'Automation already running' });
  }

  const { platform, email, password, keywords, location, maxApplications, minScore } = req.body;

  if (!email || !password || !keywords) {
    return res.status(400).json({ error: 'email, password, and keywords are required' });
  }

  const opts = {
    email,
    password,
    keywords,
    location: location || '',
    maxApplications: Math.min(parseInt(maxApplications) || 5, 20),
    minScore: parseInt(minScore) || 50,
  };

  logger.reset(platform);
  logger.info(`Starting ${platform} automation — keywords: "${keywords}", location: "${opts.location}", max: ${opts.maxApplications}, minScore: ${opts.minScore}%`);

  if (platform === 'linkedin') {
    const linkedin = require('./automation/linkedin');
    linkedin.run(opts).catch(err => {
      logger.error('Fatal: ' + err.message);
      logger.done();
    });
  } else if (platform === 'indeed') {
    const indeed = require('./automation/indeed');
    indeed.run(opts).catch(err => {
      logger.error('Fatal: ' + err.message);
      logger.done();
    });
  } else if (platform === 'both') {
    const linkedin = require('./automation/linkedin');
    linkedin.run(opts).then(() => {
      if (!logger.state.stopRequested) {
        logger.reset('indeed');
        const indeed = require('./automation/indeed');
        return indeed.run(opts);
      }
    }).catch(err => {
      logger.error('Fatal: ' + err.message);
      logger.done();
    });
  } else {
    return res.status(400).json({ error: 'platform must be linkedin, indeed, or both' });
  }

  res.json({ ok: true, message: 'Automation started' });
});

app.get('/api/auto-apply/status', (req, res) => {
  res.json(logger.snapshot());
});

app.post('/api/auto-apply/stop', (req, res) => {
  if (!logger.state.running) {
    return res.json({ ok: true, message: 'Not running' });
  }
  logger.requestStop();
  logger.warn('Stop requested by user…');
  res.json({ ok: true, message: 'Stop requested' });
});

/* ── SPA fallback ─────────────────────────────────────────────────────────── */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Job Application app running at http://localhost:${PORT}`);
  });
}

module.exports = app;
