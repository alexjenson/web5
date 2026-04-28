window.CoverLetter = (() => {
  function pickRelevantExp(matched) {
    const matchedLower = matched.map(m => m.toLowerCase());

    const scored = CV.experience.map(exp => {
      const overlap = exp.keywords.filter(k =>
        matchedLower.some(m => m.includes(k) || k.includes(m))
      ).length;
      return { exp, overlap };
    });

    scored.sort((a, b) => b.overlap - a.overlap);
    return scored.slice(0, 2).map(s => s.exp);
  }

  function formatDate() {
    return new Date().toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function buildSkillsSentence(matched) {
    if (matched.length === 0) return 'UI/UX design, web design, and branding';
    if (matched.length === 1) return matched[0];
    const last = matched[matched.length - 1];
    const rest = matched.slice(0, -1);
    return rest.join(', ') + ' and ' + last;
  }

  function generate({ jobTitle, company, jobText }) {
    const analysis = jobText && jobText.trim()
      ? JobMatcher.analyze(jobText)
      : { matched: [], missing: [] };

    const topExp = pickRelevantExp(analysis.matched);
    const skillsSentence = buildSkillsSentence(analysis.matched.slice(0, 4));
    const mostRecentExp = CV.experience[0];
    const secondExp = topExp.find(e => e.company !== mostRecentExp.company) || CV.experience[1];

    const letter = `${formatDate()}

Hiring Team
${company}

Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. As a Web & Graphic Designer with over 5 years of professional experience across brand, web, and UI/UX design, I am confident that my background in ${skillsSentence} makes me an excellent fit for this role.

In my most recent position as ${mostRecentExp.role} at ${mostRecentExp.company} (${mostRecentExp.dates}), ${mostRecentExp.description.charAt(0).toLowerCase() + mostRecentExp.description.slice(1)} This experience sharpened my ability to balance creative vision with business objectives, delivering designs that truly resonate with users.

Prior to that, as ${secondExp.role} at ${secondExp.company}, I ${secondExp.description.charAt(0).toLowerCase() + secondExp.description.slice(1)} This hands-on exposure to cross-functional collaboration and client communication has given me a well-rounded perspective on how design drives real-world results.

My toolkit includes Figma, Adobe Creative Cloud (Photoshop, Illustrator, XD, InDesign), and a strong foundation in UI/UX principles. I am passionate about creating thoughtful, user-centred experiences that not only look great but also solve genuine problems for the people who use them.

I would love the opportunity to bring this passion and expertise to ${company}. I am happy to share my portfolio and discuss how my background aligns with your team's goals.

Thank you for considering my application. I look forward to hearing from you.

Warm regards,

Amrit Raju
Web & Graphic Designer
${CV.contact.email} | ${CV.contact.phone}
LinkedIn: ${CV.contact.linkedin}`;

    return letter;
  }

  return { generate };
})();
