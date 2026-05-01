const logger = require('./logger');

const CV_DATA = {
  firstName: 'Amrit',
  lastName: 'Raju',
  fullName: 'Amrit Raju',
  email: 'rajuamrit00@gmail.com',
  phone: '+30 694 943 6955',
  linkedin: 'amrit-raju-designer',
  location: 'Greece',
  city: 'Athens',
  country: 'Greece',
  yearsExperience: '5',
  currentTitle: 'Web & Graphic Designer',
  summary: 'Web & Graphic Designer with 5 years of experience in brand, web, and UI/UX design. Passionate about crafting user-centred products.',
};

const HUMAN_DELAY_MIN = 80;
const HUMAN_DELAY_MAX = 220;

async function humanDelay(page) {
  const ms = HUMAN_DELAY_MIN + Math.random() * (HUMAN_DELAY_MAX - HUMAN_DELAY_MIN);
  await page.waitForTimeout(ms);
}

async function typeHuman(locator, text) {
  await locator.clear();
  await locator.pressSequentially(text, { delay: 60 + Math.random() * 80 });
}

function pickAnswer(label, options) {
  const l = label.toLowerCase();

  if (l.includes('first name')) return CV_DATA.firstName;
  if (l.includes('last name') || l.includes('surname')) return CV_DATA.lastName;
  if (l.includes('full name') || l.includes('your name')) return CV_DATA.fullName;
  if (l.includes('email')) return CV_DATA.email;
  if (l.includes('phone') || l.includes('mobile') || /\btel\b/.test(l)) return CV_DATA.phone;
  if (l.includes('linkedin')) return `linkedin.com/in/${CV_DATA.linkedin}`;
  // EEO fields checked before 'city' to avoid 'ethnicity'.includes('city') false match
  if (l.includes('race') || l.includes('ethnicity') || l.includes('veteran') || l.includes('disability')) return 'Prefer not to say';
  if (l.includes('gender')) return '';
  if (l.includes('city')) return CV_DATA.city;
  if (l.includes('country')) return CV_DATA.country;
  if (l.includes('location') || l.includes('address')) return CV_DATA.location;
  if (l.includes('years') && l.includes('experience')) return CV_DATA.yearsExperience;
  if (l.includes('current title') || l.includes('job title')) return CV_DATA.currentTitle;
  if (l.includes('summary') || l.includes('cover') || l.includes('about')) return CV_DATA.summary;
  if (l.includes('salary') || l.includes('expected')) return '';
  if (l.includes('start date') || l.includes('available')) return 'Immediately';
  if (l.includes('notice')) return '2 weeks';
  if (l.includes('visa') || l.includes('authoris') || l.includes('authoriz') || l.includes('work permit')) return 'Yes';
  if (l.includes('relocat')) return 'Yes';
  if (l.includes('remote')) return 'Yes';

  if (options && options.length > 0) return options[0];
  return '';
}

async function fillTextInput(page, inputEl, label) {
  const value = pickAnswer(label, []);
  if (!value) return false;
  try {
    await typeHuman(inputEl, value);
    await humanDelay(page);
    return true;
  } catch {
    return false;
  }
}

async function fillSelect(page, selectEl, label) {
  try {
    const options = await selectEl.locator('option').allTextContents();
    const answer = pickAnswer(label, options);
    if (!answer) return false;

    const matchedOpt = options.find(o => o.toLowerCase().includes(answer.toLowerCase()))
      || options.find(o => !o.toLowerCase().includes('select') && !o.toLowerCase().includes('choose') && o.trim() !== '');

    if (matchedOpt) {
      await selectEl.selectOption({ label: matchedOpt });
      await humanDelay(page);
      return true;
    }
  } catch {}
  return false;
}

async function fillRadioGroup(page, container, label) {
  try {
    const answer = pickAnswer(label, []).toLowerCase();
    const radios = container.locator('input[type="radio"]');
    const count = await radios.count();

    for (let i = 0; i < count; i++) {
      const radio = radios.nth(i);
      const radioLabel = await radio.evaluate(el => {
        const lbl = document.querySelector(`label[for="${el.id}"]`);
        return lbl ? lbl.textContent.trim().toLowerCase() : '';
      });

      if (radioLabel.includes('yes') && (answer === 'yes' || answer === 'true')) {
        await radio.check();
        await humanDelay(page);
        return true;
      }
      if (radioLabel.includes('no') && (answer === 'no' || answer === 'false')) {
        await radio.check();
        await humanDelay(page);
        return true;
      }
    }

    const firstVisible = await radios.first();
    await firstVisible.check();
    await humanDelay(page);
    return true;
  } catch {}
  return false;
}

async function fillFormFields(page) {
  let filled = 0;

  const inputs = page.locator('input:visible:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="checkbox"]):not([type="radio"])');
  const inputCount = await inputs.count();

  for (let i = 0; i < inputCount; i++) {
    try {
      const input = inputs.nth(i);
      const currentVal = await input.inputValue().catch(() => '');
      if (currentVal && currentVal.trim()) continue;

      const inputId = await input.getAttribute('id') || '';
      const inputName = await input.getAttribute('name') || '';
      const inputPlaceholder = await input.getAttribute('placeholder') || '';
      const inputAriaLabel = await input.getAttribute('aria-label') || '';

      let label = '';
      if (inputId) {
        label = await page.locator(`label[for="${inputId}"]`).textContent().catch(() => '');
      }
      if (!label) label = inputAriaLabel || inputPlaceholder || inputName || inputId;

      const ok = await fillTextInput(page, input, label);
      if (ok) filled++;
    } catch {}
  }

  const selects = page.locator('select:visible');
  const selectCount = await selects.count();

  for (let i = 0; i < selectCount; i++) {
    try {
      const sel = selects.nth(i);
      const selId = await sel.getAttribute('id') || '';
      let label = '';
      if (selId) {
        label = await page.locator(`label[for="${selId}"]`).textContent().catch(() => '');
      }
      if (!label) label = await sel.getAttribute('name') || selId;
      await fillSelect(page, sel, label);
      filled++;
    } catch {}
  }

  const textareas = page.locator('textarea:visible');
  const taCount = await textareas.count();

  for (let i = 0; i < taCount; i++) {
    try {
      const ta = textareas.nth(i);
      const currentVal = await ta.inputValue().catch(() => '');
      if (currentVal && currentVal.trim()) continue;

      const taId = await ta.getAttribute('id') || '';
      let label = '';
      if (taId) {
        label = await page.locator(`label[for="${taId}"]`).textContent().catch(() => '');
      }
      if (!label) label = await ta.getAttribute('placeholder') || taId;

      const value = pickAnswer(label, []);
      if (value) {
        await typeHuman(ta, value);
        await humanDelay(page);
        filled++;
      }
    } catch {}
  }

  logger.info(`Filled ${filled} form field(s)`);
  return filled;
}

module.exports = { fillFormFields, pickAnswer, CV_DATA, humanDelay };
