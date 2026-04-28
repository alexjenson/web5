const { chromium } = require('playwright');
const logger = require('./logger');
const { fillFormFields, humanDelay } = require('./form-filler');

const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

async function login(page, email, password) {
  logger.info('Navigating to LinkedIn login…');
  await page.goto('https://www.linkedin.com/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  await page.locator('#username').fill(email);
  await humanDelay(page);
  await page.locator('#password').fill(password);
  await humanDelay(page);
  await page.locator('[type="submit"]').click();

  await page.waitForTimeout(4000);

  if (page.url().includes('checkpoint') || page.url().includes('challenge')) {
    logger.warn('LinkedIn security checkpoint detected — manual verification may be needed.');
    await page.waitForTimeout(15000);
  }

  if (!page.url().includes('linkedin.com/feed') && !page.url().includes('linkedin.com/jobs') && !page.url().includes('linkedin.com/in')) {
    throw new Error('LinkedIn login failed — check your credentials.');
  }

  logger.info('Logged in to LinkedIn.');
}

async function searchJobs(page, { keywords, location }) {
  const query = encodeURIComponent(keywords);
  const loc = encodeURIComponent(location || '');
  const url = `https://www.linkedin.com/jobs/search/?keywords=${query}&location=${loc}&f_AL=true&sortBy=DD`;
  logger.info(`Searching LinkedIn: "${keywords}" in "${location || 'anywhere'}" (Easy Apply only)`);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
}

async function getJobLinks(page) {
  await page.waitForSelector('.job-card-container, .jobs-search__results-list', { timeout: 10000 }).catch(() => {});

  const links = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll('a.job-card-container__link, a[data-job-id], .job-card-list__title--link'));
    return anchors
      .map(a => a.href || a.getAttribute('href'))
      .filter(h => h && h.includes('/jobs/view/'))
      .map(h => h.split('?')[0])
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .slice(0, 25);
  });

  logger.info(`Found ${links.length} job listing(s) on this page`);
  return links;
}

async function getJobDescription(page) {
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const el = document.querySelector('.jobs-description, .job-view-layout, [class*="description"]');
    return el ? el.innerText.slice(0, 3000) : document.body.innerText.slice(0, 3000);
  });
}

async function getJobTitle(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.job-details-jobs-unified-top-card__job-title, h1.jobs-unified-top-card__job-title, h1');
    return el ? el.innerText.trim() : '';
  });
}

async function getCompanyName(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name a, .topcard__org-name-link');
    return el ? el.innerText.trim() : '';
  });
}

async function applyEasyApply(page, { jobTitle, company, cvData }) {
  const easyApplyBtn = page.locator('button:has-text("Easy Apply"), .jobs-apply-button--top-card').first();
  const visible = await easyApplyBtn.isVisible().catch(() => false);
  if (!visible) {
    logger.info(`Skipping "${jobTitle}" — no Easy Apply button`);
    return false;
  }

  logger.info(`Starting Easy Apply: "${jobTitle}" at ${company}`);
  await easyApplyBtn.click();
  await page.waitForTimeout(2000);

  let step = 0;
  const maxSteps = 8;

  while (step < maxSteps) {
    if (logger.state.stopRequested) {
      logger.warn('Stop requested — aborting current application');
      await page.keyboard.press('Escape');
      return false;
    }

    await fillFormFields(page);
    await page.waitForTimeout(800);

    const submitBtn = page.locator('button:has-text("Submit application"), button[aria-label*="Submit application"]');
    const nextBtn = page.locator('button:has-text("Next"), button:has-text("Continue"), button:has-text("Review")').last();
    const reviewBtn = page.locator('button:has-text("Review")');

    if (await submitBtn.isVisible().catch(() => false)) {
      await submitBtn.click();
      await page.waitForTimeout(2000);
      logger.success(`Applied to "${jobTitle}" at ${company}`);
      logger.state.applied++;

      const doneBtn = page.locator('button:has-text("Done")');
      if (await doneBtn.isVisible().catch(() => false)) await doneBtn.click();
      return true;
    }

    if (await reviewBtn.isVisible().catch(() => false)) {
      await reviewBtn.click();
      step++;
      await page.waitForTimeout(1500);
      continue;
    }

    if (await nextBtn.isVisible().catch(() => false)) {
      await nextBtn.click();
      step++;
      await page.waitForTimeout(1500);
      continue;
    }

    break;
  }

  logger.warn(`Could not complete application for "${jobTitle}" — form too complex or unexpected step`);
  const discardBtn = page.locator('button:has-text("Discard"), button[aria-label*="Dismiss"]').first();
  if (await discardBtn.isVisible().catch(() => false)) {
    await discardBtn.click();
    await page.waitForTimeout(500);
    const confirmDiscard = page.locator('button:has-text("Discard")').last();
    if (await confirmDiscard.isVisible().catch(() => false)) await confirmDiscard.click();
  } else {
    await page.keyboard.press('Escape');
  }
  logger.state.errors++;
  return false;
}

async function run({ email, password, keywords, location, maxApplications, minScore }) {
  const { chromium: cr } = require('playwright');
  const browser = await cr.launch({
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
    const jobLinks = await getJobLinks(page);
    logger.state.total = jobLinks.length;

    for (const link of jobLinks) {
      if (logger.state.stopRequested) { logger.warn('Stopped by user.'); break; }
      if (logger.state.applied >= maxApplications) { logger.info(`Reached max applications (${maxApplications}). Stopping.`); break; }

      try {
        await page.goto(link, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2000);

        const jobTitle = await getJobTitle(page);
        const company = await getCompanyName(page);
        const description = await getJobDescription(page);

        const { JobMatcher } = require('./job-matcher-node');
        const { score } = JobMatcher.analyze(description);

        logger.info(`[${logger.state.applied + 1}/${maxApplications}] "${jobTitle}" at ${company} — match: ${score}%`);

        if (score < minScore) {
          logger.info(`Skipping — score ${score}% below threshold ${minScore}%`);
          logger.state.skipped++;
          continue;
        }

        await applyEasyApply(page, { jobTitle, company });
        await page.waitForTimeout(2000 + Math.random() * 2000);

      } catch (err) {
        logger.error(`Error on job listing: ${err.message.slice(0, 100)}`);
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
