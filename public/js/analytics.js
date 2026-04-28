/**
 * Instagram Reel Analytics Tracker
 * Calculates performance metrics and benchmarks them against industry standards.
 */

const BENCHMARKS = {
  engagementRate: [
    { max: 1,    label: 'Low',         color: '#F44336', advice: 'Your engagement rate is below average. Focus on stronger CTAs and content that prompts interaction.' },
    { max: 3,    label: 'Good',        color: '#FF9800', advice: 'Solid engagement. Experiment with question-based captions to push comments higher.' },
    { max: 6,    label: 'Great',       color: '#4CAF50', advice: 'Above-average engagement — you\'re resonating with your audience. Scale what\'s working.' },
    { max: Infinity, label: 'Exceptional', color: '#FCAF45', advice: 'Exceptional engagement. This reel is a proven template — recreate its format consistently.' },
  ],
  saveRate: [
    { max: 0.5,  label: 'Low',         color: '#F44336', advice: 'Low saves. Add more "save-worthy" content: tutorials, checklists, tips people want to revisit.' },
    { max: 1,    label: 'Good',        color: '#FF9800', advice: 'Good save rate. Try ending your reel with "save this for later" on-screen text.' },
    { max: 2,    label: 'Great',       color: '#4CAF50', advice: 'Great save rate — your content has lasting value. Lean into this format.' },
    { max: Infinity, label: 'Exceptional', color: '#FCAF45', advice: 'Exceptional save rate — this is the strongest algorithm signal. Do more of this.' },
  ],
  shareRate: [
    { max: 0.3,  label: 'Low',         color: '#F44336', advice: 'Low shares. Make content more relatable or surprising — people share things that represent them.' },
    { max: 0.7,  label: 'Good',        color: '#FF9800', advice: 'Decent share rate. Add a "share with a friend who needs this" CTA.' },
    { max: 1.5,  label: 'Great',       color: '#4CAF50', advice: 'Strong share rate — you\'re generating organic reach. Identify what made it shareable.' },
    { max: Infinity, label: 'Exceptional', color: '#FCAF45', advice: 'Viral-level share rate. Study this reel carefully and replicate its format immediately.' },
  ],
  profileVisitRate: [
    { max: 1,    label: 'Low',         color: '#F44336', advice: 'Few viewers are clicking your profile. Your bio may need a stronger hook, or the reel needs better brand connection.' },
    { max: 3,    label: 'Good',        color: '#FF9800', advice: 'Good profile click rate. Make sure your bio clearly explains your value proposition.' },
    { max: 5,    label: 'Great',       color: '#4CAF50', advice: 'Strong profile interest. Pin your best reels and ensure your grid looks cohesive.' },
    { max: Infinity, label: 'Exceptional', color: '#FCAF45', advice: 'Very high profile visits — your reel is driving serious interest in your brand.' },
  ],
  followConversion: [
    { max: 5,    label: 'Low',         color: '#F44336', advice: 'Low follow conversion from profile visits. Optimize your bio, profile picture, and pinned posts.' },
    { max: 15,   label: 'Good',        color: '#FF9800', advice: 'Solid conversion. Try adding a clear follow CTA in your bio like "Follow for daily [niche] tips".' },
    { max: 30,   label: 'Great',       color: '#4CAF50', advice: 'Great follow conversion — your profile is convincing visitors to stay. Keep the content consistent.' },
    { max: Infinity, label: 'Exceptional', color: '#FCAF45', advice: 'Exceptional follow rate from visitors. Your profile is optimized and your content promise is clear.' },
  ],
};

function getBenchmark(key, value) {
  const levels = BENCHMARKS[key];
  return levels.find(b => value < b.max) || levels[levels.length - 1];
}

function analyzeReel(inputs) {
  const { views, likes, comments, saves, shares, profileVisits, newFollows } = inputs;

  if (!views || views === 0) return null;

  const engagementRate   = ((likes + comments + saves + shares) / views) * 100;
  const saveRate         = (saves / views) * 100;
  const shareRate        = (shares / views) * 100;
  const profileVisitRate = profileVisits ? (profileVisits / views) * 100 : null;
  const followConversion = (profileVisits && newFollows) ? (newFollows / profileVisits) * 100 : null;

  const metrics = [
    {
      key:   'engagementRate',
      label: 'Engagement Rate',
      value: engagementRate,
      formatted: engagementRate.toFixed(2) + '%',
      benchmark: getBenchmark('engagementRate', engagementRate),
      description: '(likes + comments + saves + shares) ÷ views',
    },
    {
      key:   'saveRate',
      label: 'Save Rate',
      value: saveRate,
      formatted: saveRate.toFixed(2) + '%',
      benchmark: getBenchmark('saveRate', saveRate),
      description: 'saves ÷ views — the most powerful algorithm signal',
    },
    {
      key:   'shareRate',
      label: 'Share Rate',
      value: shareRate,
      formatted: shareRate.toFixed(2) + '%',
      benchmark: getBenchmark('shareRate', shareRate),
      description: 'shares ÷ views — drives organic reach',
    },
  ];

  if (profileVisitRate !== null) {
    metrics.push({
      key:   'profileVisitRate',
      label: 'Profile Visit Rate',
      value: profileVisitRate,
      formatted: profileVisitRate.toFixed(2) + '%',
      benchmark: getBenchmark('profileVisitRate', profileVisitRate),
      description: 'profile visits ÷ views — measures brand curiosity',
    });
  }

  if (followConversion !== null) {
    metrics.push({
      key:   'followConversion',
      label: 'Follow Conversion',
      value: followConversion,
      formatted: followConversion.toFixed(2) + '%',
      benchmark: getBenchmark('followConversion', followConversion),
      description: 'new follows ÷ profile visits',
    });
  }

  // Sort by metric health (worst first) to surface top tips
  const sorted = [...metrics].sort((a, b) => {
    const order = { 'Low': 0, 'Good': 1, 'Great': 2, 'Exceptional': 3 };
    return (order[a.benchmark.label] || 0) - (order[b.benchmark.label] || 0);
  });

  const topTips = sorted.slice(0, 3).map(m => ({
    label: m.label,
    advice: m.benchmark.advice,
    status: m.benchmark.label,
    color: m.benchmark.color,
  }));

  const overallScore = Math.round(
    metrics.reduce((sum, m) => {
      const order = { 'Low': 25, 'Good': 55, 'Great': 80, 'Exceptional': 100 };
      return sum + (order[m.benchmark.label] || 25);
    }, 0) / metrics.length
  );

  return { metrics, topTips, overallScore, views };
}

window.ReelAnalytics = { analyzeReel, BENCHMARKS };
