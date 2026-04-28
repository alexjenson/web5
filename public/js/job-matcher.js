window.JobMatcher = (() => {
  const STOP_WORDS = new Set([
    'a','an','the','and','or','but','in','on','at','to','for','of','with','by',
    'from','as','is','was','are','were','be','been','being','have','has','had',
    'do','does','did','will','would','could','should','may','might','must','can',
    'we','you','they','he','she','it','i','our','your','their','its','this','that',
    'these','those','about','into','through','during','before','after','above',
    'below','between','out','off','over','under','again','further','then','once',
    'here','there','when','where','why','how','all','both','each','few','more',
    'most','other','some','such','no','not','only','same','so','than','too',
    'very','just','also','including','require','required','looking','seeking',
    'experience','years','work','role','position','team','strong','ability',
    'skills','knowledge','good','excellent','great','proven','etc','well',
    'minimum','preferred','plus','ideal','familiarity','understanding','deep',
    'solid','demonstrated','ability','working','hands','join','help','ensure',
    'across','within','using','per','new','key','make','create','manage',
  ]);

  const SKILL_ALIASES = {
    'ui/ux': ['ui', 'ux', 'ui/ux', 'ui ux', 'user interface', 'user experience'],
    'ux': ['ux', 'user experience', 'ux design', 'ux research'],
    'ui': ['ui', 'user interface', 'ui design'],
    'figma': ['figma'],
    'web design': ['web design', 'webdesign', 'website design', 'web designer'],
    'graphic design': ['graphic design', 'graphics', 'graphic designer', 'visual design', 'visual designer'],
    'brand design': ['brand', 'branding', 'brand identity', 'brand design'],
    'prototyping': ['prototype', 'prototyping', 'mockup', 'wireframe', 'wireframing'],
    'responsive design': ['responsive', 'responsive design', 'mobile first', 'mobile-first'],
    'adobe photoshop': ['photoshop', 'adobe photoshop', 'ps'],
    'adobe illustrator': ['illustrator', 'adobe illustrator', 'ai'],
    'adobe xd': ['adobe xd', 'xd'],
    'adobe indesign': ['indesign', 'adobe indesign'],
    'adobe creative cloud': ['adobe cc', 'creative cloud', 'adobe creative cloud', 'adobe suite'],
    'art direction': ['art direction', 'art director'],
    'typography': ['typography', 'type'],
    'seo': ['seo', 'search engine optimisation', 'search engine optimization'],
    'social media design': ['social media', 'social media design', 'instagram', 'social media assets'],
    'illustration': ['illustration', 'illustrator', 'illustrations'],
    'user research': ['user research', 'usability', 'user testing', 'research'],
  };

  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9 /\-]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w));
  }

  function buildCVKeywords() {
    const all = new Set();
    CV.skills.forEach(s => s.toLowerCase().split(/[\s/]+/).forEach(w => all.add(w)));
    CV.tools.forEach(t => t.toLowerCase().split(/[\s/]+/).forEach(w => all.add(w)));
    CV.experience.forEach(e => e.keywords.forEach(k => k.split(/\s+/).forEach(w => all.add(w))));
    return all;
  }

  function matchSkills(jdTokens) {
    const jdText = jdTokens.join(' ');
    const matched = [];
    const allCVSkills = [...CV.skills, ...CV.tools];

    allCVSkills.forEach(skill => {
      const key = skill.toLowerCase();
      const aliases = SKILL_ALIASES[key] || [key];
      const found = aliases.some(alias => jdText.includes(alias));
      if (found && !matched.includes(skill)) matched.push(skill);
    });

    return matched;
  }

  function findMissing(jdTokens, matched) {
    const commonDesignKeywords = [
      'react', 'vue', 'angular', 'html', 'css', 'javascript', 'animation',
      'motion design', 'video editing', 'after effects', 'sketch', 'zeplin',
      'framer', 'wordpress', 'webflow', 'notion', 'jira', 'confluence',
      'design system', 'accessibility', 'a/b testing', 'analytics',
      'copywriting', 'photography', 'print design', 'packaging',
    ];
    const jdText = jdTokens.join(' ');
    return commonDesignKeywords
      .filter(kw => jdText.includes(kw.toLowerCase()))
      .filter(kw => !matched.some(m => m.toLowerCase().includes(kw.toLowerCase())))
      .slice(0, 8);
  }

  function grade(score) {
    if (score >= 85) return 'S';
    if (score >= 70) return 'A';
    if (score >= 55) return 'B';
    if (score >= 40) return 'C';
    return 'D';
  }

  function buildTips(score, matched, missing, jdText) {
    const tips = [];

    if (missing.length > 0) {
      tips.push(`Mention experience with ${missing.slice(0, 2).join(' and ')} in your cover letter if you have any exposure to them.`);
    }

    if (matched.length >= 3) {
      tips.push(`Highlight your ${matched.slice(0, 3).join(', ')} skills prominently at the top of your CV and cover letter.`);
    }

    if (jdText.includes('portfolio')) {
      tips.push('The job specifically mentions a portfolio — make sure to include a direct link to your best work.');
    } else if (jdText.includes('figma')) {
      tips.push('Share a link to your Figma files or portfolio case studies to show your process.');
    } else {
      tips.push('Include a link to your portfolio (dribbble, behance, or personal site) in your application.');
    }

    if (score < 60) {
      tips.push('Your core design skills are transferable — tailor the language in your CV to echo the keywords used in the job description.');
    }

    if (jdText.includes('team') || jdText.includes('collaborat')) {
      tips.push('Emphasise your collaborative experience at Darkhorse and BillonAble where you worked cross-functionally with teams and clients.');
    }

    return tips.slice(0, 3);
  }

  function analyze(jdText) {
    const jdTokens = tokenize(jdText);
    const cvKeywords = buildCVKeywords();

    const matched = matchSkills(jdTokens);
    const missing = findMissing(jdTokens, matched);

    const totalCVSkills = CV.skills.length + CV.tools.length;
    const baseScore = Math.round((matched.length / Math.max(totalCVSkills, 1)) * 100);
    const jdRelevance = jdTokens.filter(t => cvKeywords.has(t)).length;
    const relevanceBonus = Math.min(20, Math.round((jdRelevance / Math.max(jdTokens.length, 1)) * 60));
    const score = Math.min(98, Math.max(10, baseScore + relevanceBonus));

    return {
      score,
      grade: grade(score),
      matched,
      missing,
      tips: buildTips(score, matched, missing, jdText.toLowerCase()),
    };
  }

  return { analyze };
})();
