const { chromium } = require('playwright');
const logger = require('./logger');
const { fillFormFields, humanDelay } = require('./form-filler');

const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

async function login(page, email, password) {
  logger.info('Navigating to Indeed login…');
  await page.goto('https://secure.indeed.com/account/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const emailInput = page.locator('input[name="__email"], input[type="email"], #login-email-input').first();
  await emailInput.fill(email);
  await humanDelay(page);

  const continueBtn = page.locator('button:has-text("Continue"), button[type="submit"]').first();
  if (await continueBtn.isVisible().catch(() => false)) {
    await continueBtn.click();
    await page.waitForTimeout(2000);
  }

  const passwordInput = page.locator('input[type="password"], input[name="__password"], #login-password-input').first();
  await passwordInput.fill(password);
  await humanDelay(page);

  await page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Log in")').last().click();
  await page.waitForTimeout(4000);

  if (page.url().includes('challenge') || page.url().includes('captcha') || page.url().includes('verify')) {
    logger.warn('Indeed security challenge detected — pausing 15s for manual completion…');
    await page.waitForTimeout(15000);
  }

  logger.info('Logged in to Indeed.');
}

async function searchJobs(page, { keywords, location }) {
  const q = encodeURIComponent(keywords);
  const l = encodeURIComponent(location || '');
  const url = `https://www.indeed.com/jobs?q=${q}&l=${l}&filter=0`;
  logger.info(`Searching Indeed: "${keywords}" in "${location || 'anywhere'}"`);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
}

async function getJobCards(page) {
  await page.waitForSelector('[data-jk], .job_seen_beacon, .tapItem', { timeout: 10000 }).catch(() => {});

  const cards = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('[data-jk]'));
    return items.map(el => {
      const easyApply = el.querySelector('[class*="easy"], [data-tn-element="easilyApply"], .applied-snippet') !== null
        || el.innerText.toLowerCase().includes('easily apply');
      const titleEl = el.querySelector('[class*="jobTitle"], h2 a, .jcs-JobTitle');
      const companyEl = el.querySelector('[data-testid="company-name"], .companyName, [class*="company"]');
      const jk = el.getAttribute('data-jk');
      return {
        jk,
        title: titleEl ? titleEl.innerText.trim() : '',
        company: companyEl ? companyEl.innerText.trim() : '',
        easyApply,
        url: jk ? `https://www.indeed.com/viewjob?jk=${jk}` : null,
      };
    }).filter(c => c.url);
  });

  const easyApply = cards.filter(c => c.easyApply);
  logger.info(`Found ${cards.length} jobs, ${easyApply.length} with Easy Apply`);
  return easyApply.length > 0 ? easyApply : cards.slice(0, 20);
}

async function getJobDescription(page) {
  return page.evaluate(() => {
    const el = document.querySelector('#jobDescriptionText, .jobsearch-jobDescriptionText, [class*="description"]');
    return el ? el.innerText.slice(0, 3000) : '';
  });
}

async function clickApply(page, card) {
  await page.goto(card.url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const applyBtn = page.locator('button:has-text("Apply now"), a:has-text("Apply now"), #indeedApplyButton').first();
  if (!await applyBtn.isVisible().catch(() => false)) {
    logger.info(`No Apply button for "${card.title}" — skipping`);
    return false;
  }

  await applyBtn.click();
  await page.waitForTimeout(3000);
  return true;
}

async function fillAndSubmit(page, card) {
  let step = 0;
  const maxSteps = 8;

  while (step < maxSteps) {
    if (logger.state.stopRequested) return false;

    await fillFormFields(page);
    await page.waitForTimeout(1000);

    const continueBtn = page.locator('button:has-text("Continue"), button:has-text("Next"), [data-testid*="continue"]').last();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Submit application"), [data-testid*="submit"]').first();

    if (await submitBtn.isVisible().catch(() => false)) {
      await submitBtn.click();
      await page.waitForTimeout(2000);
      logger.success(`Applied to "${card.title}" at ${card.company}`);
      logger.state.applied++;
      return true;
    }

    if (await continueBtn.isVisible().catch(() => false)) {
      await continueBtn.click();
      step++;
      await page.waitForTimeout(1500);
      continue;
    }

    break;
  }

  logger.warn(`Could not complete application for "${card.title}" — complex form`);
  logger.state.errors++;
  return false;
}

async function run({ email, password, keywords, location, maxApplications, minScore }) {
  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();

  try {
    await login(page, email, password);
    await searchJobs(page, { keywords, location });
    const cards = await getJobCards(page);
    logger.state.total = cards.length;

    for (const card of cards) {
      if (logger.state.stopRequested) { logger.warn('Stopped by user.'); break; }
      if (logger.state.applied >= maxApplications) { logger.info(`Reached max applications (${maxApplications}).`); break; }

      try {
        const description = await getJobDescription(page);
        const { JobMatcher } = require('./job-matcher-node');
        const { score } = JobMatcher.analyze(description || card.title + ' design');

        logger.info(`"${card.title}" at ${card.company} — match: ${score}%`);

        if (score < minScore) {
          logger.info(`Skipping — score ${score}% below threshold ${minScore}%`);
          logger.state.skipped++;
          continue;
        }

        const clicked = await clickApply(page, card);
        if (!clicked) { logger.state.skipped++; continue; }

        await fillAndSubmit(page, card);
        await page.waitForTimeout(2000 + Math.random() * 1500);

      } catch (err) {
        logger.error(`Error on "${card.title}": ${err.message.slice(0, 100)}`);
        logger.state.errors++;
      }
    }

    logger.info(`Run complete. Applied: ${logger.state.applied}, Skipped: ${logger.state.skipped}, Errors: ${logger.state.errors}`);

  } finally {
    await browser.close();
    logger.done();
  }
}

module.exports = { run };
