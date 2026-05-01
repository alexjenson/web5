const { JobMatcher } = require('../automation/job-matcher-node');

describe('JobMatcher.analyze', () => {
  test('returns object with score, grade, and matched array', () => {
    const result = JobMatcher.analyze('We need a Figma designer with UI UX experience');
    expect(result).toHaveProperty('score');
    expect(result).toHaveProperty('grade');
    expect(result).toHaveProperty('matched');
    expect(Array.isArray(result.matched)).toBe(true);
  });

  test('score is always >= 10', () => {
    expect(JobMatcher.analyze('').score).toBe(10);
    expect(JobMatcher.analyze('looking for a plumber').score).toBeGreaterThanOrEqual(10);
  });

  test('score is always <= 98', () => {
    const allSkills = 'ui ux figma web design graphic design brand design prototyping responsive design ' +
      'adobe photoshop adobe illustrator adobe xd adobe indesign adobe creative cloud ' +
      'art direction typography seo social media design illustration user research ' +
      'visual design wireframe mockup sketch design system';
    expect(JobMatcher.analyze(allSkills).score).toBeLessThanOrEqual(98);
  });

  test('empty string returns score 10, grade D, no matched skills', () => {
    const result = JobMatcher.analyze('');
    expect(result.score).toBe(10);
    expect(result.grade).toBe('D');
    expect(result.matched).toHaveLength(0);
  });

  test('grade is D for irrelevant job description', () => {
    const result = JobMatcher.analyze('looking for an experienced plumber to fix pipes and valves');
    expect(result.grade).toBe('D');
    expect(result.matched).toHaveLength(0);
  });

  test('detects figma as a matched skill', () => {
    const result = JobMatcher.analyze('Proficiency in Figma is required for this role');
    expect(result.matched).toContain('figma');
  });

  test('detects ui/ux as a matched skill', () => {
    const result = JobMatcher.analyze('We need strong UI/UX design skills');
    expect(result.matched).toContain('ui/ux');
  });

  test('detects multiple skills from a complex job description', () => {
    const jd = 'Senior designer needed with Figma, Adobe Illustrator, typography and web design experience';
    const result = JobMatcher.analyze(jd);
    expect(result.matched).toContain('figma');
    expect(result.matched).toContain('adobe illustrator');
    expect(result.matched).toContain('typography');
    expect(result.matched).toContain('web design');
  });

  test('grade is always one of S, A, B, C, D', () => {
    const validGrades = ['S', 'A', 'B', 'C', 'D'];
    expect(validGrades).toContain(JobMatcher.analyze('').grade);
    expect(validGrades).toContain(JobMatcher.analyze('figma ui ux design').grade);
    expect(validGrades).toContain(JobMatcher.analyze('we need a plumber').grade);
  });

  test('higher skill overlap yields higher score than irrelevant text', () => {
    const relevant = JobMatcher.analyze('figma ui ux web design graphic design brand design typography prototyping');
    const irrelevant = JobMatcher.analyze('driver wanted for delivery routes weekend availability required');
    expect(relevant.score).toBeGreaterThan(irrelevant.score);
  });

  test('stop words alone do not inflate the score', () => {
    const result = JobMatcher.analyze('and the with for by from as is was are were be been have has');
    expect(result.score).toBe(10);
    expect(result.matched).toHaveLength(0);
  });

  test('grade thresholds: score >= 85 → S', () => {
    // Build a JD dense with CV skills to force a high score
    const richJD = 'ui ux figma web design graphic design brand design prototyping responsive design ' +
      'adobe photoshop adobe illustrator adobe xd adobe indesign adobe creative cloud ' +
      'art direction typography seo social media design illustration user research ' +
      'visual design wireframe mockup sketch design system ui ux figma figma figma';
    const result = JobMatcher.analyze(richJD);
    // Score will be high; verify the grade mapping is correct for whatever score is returned
    if (result.score >= 85) expect(result.grade).toBe('S');
    else if (result.score >= 70) expect(result.grade).toBe('A');
    else if (result.score >= 55) expect(result.grade).toBe('B');
    else if (result.score >= 40) expect(result.grade).toBe('C');
    else expect(result.grade).toBe('D');
  });

  test('matched array contains only lowercase skill names', () => {
    const result = JobMatcher.analyze('Looking for a Figma and Adobe Illustrator expert');
    result.matched.forEach(skill => {
      expect(skill).toBe(skill.toLowerCase());
    });
  });
});
