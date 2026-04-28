const CV_SKILLS = [
  'ui/ux', 'ux', 'ui', 'figma', 'web design', 'graphic design', 'brand design',
  'prototyping', 'responsive design', 'adobe photoshop', 'adobe illustrator',
  'adobe xd', 'adobe indesign', 'adobe creative cloud', 'art direction',
  'typography', 'seo', 'social media design', 'illustration', 'user research',
  'visual design', 'wireframe', 'mockup', 'sketch', 'design system',
];

const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with','by',
  'from','as','is','was','are','were','be','been','have','has','had','do','does',
  'will','would','could','should','may','might','can','we','you','they','this',
  'that','these','those','about','just','also','not','only','some','our','your',
]);

function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9 /\-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

function analyze(jdText) {
  const tokens = tokenize(jdText);
  const jdText2 = tokens.join(' ');

  const matched = CV_SKILLS.filter(skill => {
    const parts = skill.split(/[\s/]+/);
    return parts.every(p => jdText2.includes(p));
  });

  const overlap = tokens.filter(t =>
    CV_SKILLS.some(s => s.split(/[\s/]+/).includes(t))
  ).length;

  const baseScore = Math.round((matched.length / CV_SKILLS.length) * 100);
  const bonus = Math.min(20, Math.round((overlap / Math.max(tokens.length, 1)) * 60));
  const score = Math.min(98, Math.max(10, baseScore + bonus));

  const grade = score >= 85 ? 'S' : score >= 70 ? 'A' : score >= 55 ? 'B' : score >= 40 ? 'C' : 'D';

  return { score, grade, matched };
}

const JobMatcher = { analyze };
module.exports = { JobMatcher };
