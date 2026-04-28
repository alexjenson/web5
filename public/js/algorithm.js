/**
 * Instagram Reel Growth Algorithm
 * Scores a reel idea across three dimensions before posting.
 */

const DURATION_SCORES = {
  '7-15':   { score: 85,  label: 'Share bait — great for reach' },
  '15-30':  { score: 100, label: 'Reach sweet spot — Instagram favors this' },
  '30-60':  { score: 90,  label: 'Save bait — great for saves & retention' },
  '60-90':  { score: 65,  label: 'Long-form — needs very high watch rate' },
  '90+':    { score: 40,  label: 'Too long — algorithm penalizes low watch rate' },
};

const VALUE_TYPE_SCORES = {
  educates:   100,
  entertains: 95,
  inspires:   90,
  promotes:   55,
};

// Peak posting windows: [hour_start, hour_end] (24h)
const PEAK_WINDOWS = [
  [9, 11],
  [12, 14],
  [19, 21],
];

const PEAK_DAYS = [2, 3, 4]; // Tue, Wed, Thu (0 = Sun)

function scoreContentQuality(inputs) {
  const { hookStrength, visualQuality, audioQuality, usingTrendingAudio, valueType, durationKey } = inputs;

  const hookScore      = ((hookStrength - 1) / 4) * 100;
  const visualScore    = ((visualQuality - 1) / 4) * 100;
  const audioScore     = ((audioQuality - 1) / 4) * 100 + (usingTrendingAudio ? 15 : 0);
  const valueScore     = VALUE_TYPE_SCORES[valueType] || 70;
  const durationScore  = (DURATION_SCORES[durationKey] || { score: 50 }).score;

  const raw = (hookScore * 0.30) + (visualScore * 0.15) + (Math.min(audioScore, 100) * 0.15) + (valueScore * 0.20) + (durationScore * 0.20);
  return Math.min(Math.round(raw), 100);
}

function scoreEngagementPotential(inputs) {
  const { hasCTA, hasCommentTrigger, hasSaveTrigger, hasShareTrigger } = inputs;
  const base = 40;
  const bonus = (hasCTA ? 20 : 0) + (hasCommentTrigger ? 15 : 0) + (hasSaveTrigger ? 15 : 0) + (hasShareTrigger ? 10 : 0);
  return Math.min(base + bonus, 100);
}

function scoreAlgorithmOptimization(inputs) {
  const { postHour, postDay, hashtagStrategy, noExternalLink, captionHasKeywords } = inputs;

  const inPeakHour = PEAK_WINDOWS.some(([s, e]) => postHour >= s && postHour < e);
  const inPeakDay  = PEAK_DAYS.includes(postDay);
  const timeScore  = (inPeakHour ? 50 : 20) + (inPeakDay ? 20 : 0);

  const hashtagScore = (
    (hashtagStrategy.hasMicro  ? 20 : 0) +
    (hashtagStrategy.hasNiche  ? 25 : 0) +
    (hashtagStrategy.hasMid    ? 25 : 0) +
    (hashtagStrategy.hasBroad  ? 15 : 0) +
    (hashtagStrategy.hasBranded ? 15 : 0)
  );

  const captionScore = (noExternalLink ? 50 : 20) + (captionHasKeywords ? 50 : 10);

  const raw = (timeScore * 0.35) + (hashtagScore * 0.40) + (captionScore * 0.01 * 25);
  return Math.min(Math.round(raw), 100);
}

function getGrade(score) {
  if (score >= 90) return { grade: 'S', label: 'Viral-ready', color: '#FCAF45' };
  if (score >= 75) return { grade: 'A', label: 'Strong reel',  color: '#4CAF50' };
  if (score >= 60) return { grade: 'B', label: 'Good reel',    color: '#2196F3' };
  if (score >= 45) return { grade: 'C', label: 'Average',      color: '#FF9800' };
  return                   { grade: 'D', label: 'Needs work',   color: '#F44336' };
}

function buildTips(inputs, scores) {
  const tips = [];

  if (inputs.hookStrength < 4) {
    tips.push('Strengthen your hook — the first 1–3 seconds determine if viewers keep watching. Start with a bold statement, question, or surprising visual.');
  }
  if (!inputs.usingTrendingAudio) {
    tips.push('Use a trending audio track. Instagram pushes reels with trending audio to more non-followers on the Explore/Reels feed.');
  }
  if (!inputs.hasSaveTrigger) {
    tips.push('Add a save trigger — a tip, checklist, or step-by-step tutorial gives people a reason to save your reel for later (saves are the highest-value signal).');
  }
  if (!inputs.hasShareTrigger) {
    tips.push('Make it shareable — relatable humor, surprising facts, or inspiring content gets shared to Stories, multiplying your reach for free.');
  }
  if (!inputs.hasCTA) {
    tips.push('Add a CTA in your caption or on-screen text: "Save this for later", "Comment your answer below", or "Share with a friend who needs this".');
  }
  if (inputs.valueType === 'promotes') {
    tips.push('Promotional content gets suppressed by the algorithm. Lead with value (educate/entertain/inspire) and let the product mention come at the end.');
  }
  if (!inputs.hasCommentTrigger) {
    tips.push('Ask a question or spark a debate in your caption — more comments = more distribution.');
  }
  if (scores.algoScore < 60) {
    tips.push('Post on Tuesday–Thursday between 9–11 AM, 12–2 PM, or 7–9 PM when your audience is most active.');
  }
  if (!inputs.noExternalLink) {
    tips.push('Remove external links from your caption — Instagram reduces reach on posts that try to take users off-platform.');
  }

  return tips.slice(0, 3);
}

function scoreReel(inputs) {
  const contentScore = scoreContentQuality(inputs);
  const engageScore  = scoreEngagementPotential(inputs);
  const algoScore    = scoreAlgorithmOptimization(inputs);

  const overall = Math.round(contentScore * 0.40 + engageScore * 0.35 + algoScore * 0.25);
  const grade   = getGrade(overall);
  const tips    = buildTips(inputs, { contentScore, engageScore, algoScore });

  const durationInfo = DURATION_SCORES[inputs.durationKey] || {};

  return {
    overall,
    grade,
    breakdown: {
      content: { score: contentScore, label: 'Content Quality',        weight: '40%' },
      engage:  { score: engageScore,  label: 'Engagement Potential',   weight: '35%' },
      algo:    { score: algoScore,    label: 'Algorithm Optimization', weight: '25%' },
    },
    durationTip: durationInfo.label || '',
    tips,
  };
}

window.ReelAlgorithm = { scoreReel };
