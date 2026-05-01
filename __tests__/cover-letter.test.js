/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

beforeAll(() => {
  // Load CV data (sets window.CV)
  (0, eval)(fs.readFileSync(path.join(__dirname, '../public/js/cv-data.js'), 'utf8'));

  // Provide a controllable JobMatcher mock before the module loads
  window.JobMatcher = {
    analyze: jest.fn().mockReturnValue({
      matched: ['Figma', 'UI/UX Design', 'Web Design'],
      missing: [],
    }),
  };

  // Load CoverLetter module (sets window.CoverLetter)
  (0, eval)(fs.readFileSync(path.join(__dirname, '../public/js/cover-letter.js'), 'utf8'));
});

beforeEach(() => {
  // Reset mock back to default return value before each test
  window.JobMatcher.analyze.mockReturnValue({
    matched: ['Figma', 'UI/UX Design', 'Web Design'],
    missing: [],
  });
});

const BASE = { jobTitle: 'UI Designer', company: 'Acme Corp', jobText: 'We need figma expertise' };

describe('CoverLetter.generate — content', () => {
  test('contains the job title', () => {
    expect(window.CoverLetter.generate(BASE)).toContain('UI Designer');
  });

  test('contains the company name', () => {
    expect(window.CoverLetter.generate(BASE)).toContain('Acme Corp');
  });

  test('contains the applicant full name', () => {
    expect(window.CoverLetter.generate(BASE)).toContain('Amrit Raju');
  });

  test('contains the contact email', () => {
    expect(window.CoverLetter.generate(BASE)).toContain(window.CV.contact.email);
  });

  test('contains the contact phone', () => {
    expect(window.CoverLetter.generate(BASE)).toContain(window.CV.contact.phone);
  });

  test('contains the most recent employer name', () => {
    expect(window.CoverLetter.generate(BASE)).toContain(window.CV.experience[0].company);
  });
});

describe('CoverLetter.generate — edge cases', () => {
  test('handles empty jobText without throwing', () => {
    const letter = window.CoverLetter.generate({ ...BASE, jobText: '' });
    expect(typeof letter).toBe('string');
    expect(letter.length).toBeGreaterThan(0);
  });

  test('handles null jobText without throwing', () => {
    const letter = window.CoverLetter.generate({ ...BASE, jobText: null });
    expect(typeof letter).toBe('string');
    expect(letter).toContain('UI Designer');
  });

  test('does not call JobMatcher.analyze when jobText is empty', () => {
    window.JobMatcher.analyze.mockClear();
    window.CoverLetter.generate({ ...BASE, jobText: '' });
    expect(window.JobMatcher.analyze).not.toHaveBeenCalled();
  });

  test('calls JobMatcher.analyze when jobText is provided', () => {
    window.JobMatcher.analyze.mockClear();
    window.CoverLetter.generate(BASE);
    expect(window.JobMatcher.analyze).toHaveBeenCalledWith(BASE.jobText);
  });
});

describe('buildSkillsSentence (via generate)', () => {
  test('uses fallback phrase when no skills are matched', () => {
    window.JobMatcher.analyze.mockReturnValueOnce({ matched: [], missing: [] });
    const letter = window.CoverLetter.generate(BASE);
    expect(letter).toContain('UI/UX design, web design, and branding');
  });

  test('uses single matched skill as-is', () => {
    window.JobMatcher.analyze.mockReturnValueOnce({ matched: ['Figma'], missing: [] });
    const letter = window.CoverLetter.generate(BASE);
    expect(letter).toContain('Figma');
  });

  test('joins two matched skills with "and"', () => {
    window.JobMatcher.analyze.mockReturnValueOnce({ matched: ['Figma', 'Typography'], missing: [] });
    const letter = window.CoverLetter.generate(BASE);
    expect(letter).toContain('Figma and Typography');
  });

  test('joins four skills with commas and a final "and"', () => {
    window.JobMatcher.analyze.mockReturnValueOnce({
      matched: ['Figma', 'UI/UX Design', 'Web Design', 'Typography'],
      missing: [],
    });
    const letter = window.CoverLetter.generate(BASE);
    expect(letter).toContain('Figma, UI/UX Design, Web Design and Typography');
  });
});
