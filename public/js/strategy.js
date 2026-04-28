/**
 * Instagram Reel Posting Strategy
 * Generates hashtags, posting schedule, caption templates, and audio tips.
 */

const POSTING_SCHEDULE = [
  { day: 'Monday',    slots: ['12:00 PM', '7:00 PM'],                quality: 'good' },
  { day: 'Tuesday',   slots: ['9:00 AM', '12:00 PM', '7:00 PM'],    quality: 'peak' },
  { day: 'Wednesday', slots: ['9:00 AM', '11:00 AM', '7:00 PM'],    quality: 'peak' },
  { day: 'Thursday',  slots: ['9:00 AM', '12:00 PM', '8:00 PM'],    quality: 'peak' },
  { day: 'Friday',    slots: ['12:00 PM', '2:00 PM'],                quality: 'good' },
  { day: 'Saturday',  slots: ['10:00 AM', '8:00 PM'],                quality: 'moderate' },
  { day: 'Sunday',    slots: ['10:00 AM', '7:00 PM'],                quality: 'moderate' },
];

// Hashtag templates per niche category
const HASHTAG_TEMPLATES = {
  fitness: {
    micro:   ['#homeWorkoutTips', '#fitnessMotivationDaily', '#workoutForBeginners', '#fitlifestyle'],
    niche:   ['#homeworkout', '#fitnessmotivation', '#workoutvideos', '#strengthtraining'],
    mid:     ['#fitness', '#workout', '#gym', '#exercise'],
    broad:   ['#health', '#lifestyle', '#motivation'],
    branded: ['#fitcheck', '#gymmemes'],
  },
  food: {
    micro:   ['#easydinnerideas', '#mealprepsunday', '#quickrecipes', '#healthyeating101'],
    niche:   ['#foodprep', '#mealideas', '#dinnerrecipes', '#homecooking'],
    mid:     ['#food', '#foodie', '#recipe', '#cooking'],
    broad:   ['#instafood', '#yummy', '#delicious'],
    branded: ['#foodtok', '#recipeoftheday'],
  },
  fashion: {
    micro:   ['#outfitinspo2025', '#casualoutfitideas', '#streetstyledaily', '#wardrobeessentials'],
    niche:   ['#ootdstyle', '#fashioninspo', '#outfitideas', '#streetfashion'],
    mid:     ['#fashion', '#style', '#outfit', '#ootd'],
    broad:   ['#clothes', '#trending', '#aesthetic'],
    branded: ['#fashiontok', '#outfitcheck'],
  },
  beauty: {
    micro:   ['#makeuptipsforbeginners', '#skincareroutinedaily', '#naturalmakeuplook', '#glowuproutine'],
    niche:   ['#makeuptutorial', '#skincareregimen', '#beautytips', '#grwm'],
    mid:     ['#makeup', '#skincare', '#beauty', '#cosmetics'],
    broad:   ['#glam', '#selfcare', '#glow'],
    branded: ['#beautyhacks', '#makeupcheck'],
  },
  business: {
    micro:   ['#smallbusinesstips2025', '#entrepreneurmindset', '#sidehustleideas', '#businessgrowth101', '#brandbuildingtips', '#startupfounder2025', '#onlinebusiness101', '#creatoreconomy2025'],
    niche:   ['#smallbusiness', '#entrepreneur', '#businesstips', '#startuplife', '#brandstrategy', '#digitalmarketing', '#contentmarketing', '#personalbrand'],
    mid:     ['#business', '#marketing', '#branding', '#entrepreneurship', '#socialmediamarketing', '#instagramgrowth'],
    broad:   ['#motivation', '#hustle', '#mindset', '#success'],
    branded: ['#businesstok', '#growthhacks', '#amritbrands', '#brandbuilder'],
  },
  brands: {
    micro:   ['#smallbusinesstips2025', '#entrepreneurmindset', '#sidehustleideas', '#businessgrowth101', '#brandbuildingtips', '#startupfounder2025', '#onlinebusiness101', '#creatoreconomy2025'],
    niche:   ['#smallbusiness', '#entrepreneur', '#businesstips', '#startuplife', '#brandstrategy', '#digitalmarketing', '#contentmarketing', '#personalbrand'],
    mid:     ['#business', '#marketing', '#branding', '#entrepreneurship', '#socialmediamarketing', '#instagramgrowth'],
    broad:   ['#motivation', '#hustle', '#mindset', '#success'],
    branded: ['#businesstok', '#growthhacks', '#amritbrands', '#brandbuilder'],
  },
  travel: {
    micro:   ['#hiddentravelgems', '#solotravel2025', '#budgettraveltips', '#travelinspo2025'],
    niche:   ['#traveltips', '#wanderlust', '#travelreels', '#adventuretravel'],
    mid:     ['#travel', '#vacation', '#explore', '#adventure'],
    broad:   ['#trip', '#travelgram', '#instatravel'],
    branded: ['#traveltok', '#travelcheck'],
  },
  education: {
    micro:   ['#learnontiktok', '#studytipsforexams', '#knowledgebomb', '#dailyfacts2025'],
    niche:   ['#didyouknow', '#learneveryday', '#funfacts', '#educationalcontent'],
    mid:     ['#education', '#learning', '#facts', '#knowledge'],
    broad:   ['#tips', '#lifehacks', '#growth'],
    branded: ['#edutok', '#learnsomething'],
  },
  gaming: {
    micro:   ['#gamingtipsandtricks', '#gamerlifestyle', '#consolegamer', '#mobilegamingtips'],
    niche:   ['#gamingmoments', '#gamingreels', '#gamingcommunity', '#gamer'],
    mid:     ['#gaming', '#gameplay', '#videogames', '#twitch'],
    broad:   ['#games', '#fun', '#entertainment'],
    branded: ['#gamingtok', '#gamingcheck'],
  },
  general: {
    micro:   ['#contentcreatortips', '#growthhacks2025', '#viralreels', '#reelsforbeginners'],
    niche:   ['#reelsviral', '#instagramtips', '#contentcreator', '#socialmedia'],
    mid:     ['#reels', '#instagram', '#trending', '#viral'],
    broad:   ['#explore', '#foryou', '#fyp'],
    branded: ['#reelscheck', '#instareels'],
  },
};

function getNicheKey(niche) {
  if (!niche) return 'business';
  const lower = niche.toLowerCase();
  if (lower.includes('brand') || lower.includes('business') || lower.includes('marketing') || lower.includes('entrepreneur')) return 'business';
  const keys = Object.keys(HASHTAG_TEMPLATES);
  return keys.find(k => lower.includes(k)) || 'general';
}

function generateHashtags(niche) {
  const key = getNicheKey(niche);
  const set = HASHTAG_TEMPLATES[key];
  return {
    micro:   { tags: set.micro,   label: 'Micro (under 100K)',  tip: 'Fastest to rank — high relevance' },
    niche:   { tags: set.niche,   label: 'Niche (100K–500K)',   tip: 'Core discoverability in your community' },
    mid:     { tags: set.mid,     label: 'Mid (500K–5M)',       tip: 'Broader reach — still relevant' },
    broad:   { tags: set.broad,   label: 'Broad (5M+)',         tip: 'Long-shot reach — use sparingly' },
    branded: { tags: set.branded, label: 'Trending/Branded',    tip: 'Riding existing trends' },
    total: set.micro.length + set.niche.length + set.mid.length + set.broad.length + set.branded.length,
  };
}

function getCaptionTemplate(valueType) {
  const templates = {
    educates: {
      hook:  'Did you know that [surprising fact about your topic]?',
      body:  'Here\'s what most people get wrong about [topic]:\n\n1️⃣ [Point one]\n2️⃣ [Point two]\n3️⃣ [Point three]\n\nSave this so you don\'t forget.',
      cta:   'Which of these surprised you most? Comment below 👇',
    },
    entertains: {
      hook:  'This happened and I can\'t stop laughing 😂',
      body:  '[Set up the relatable situation]\n\nAnyone else? Just me? 😅',
      cta:   'Tag a friend who needs to see this 👇',
    },
    inspires: {
      hook:  'This changed everything for me.',
      body:  '[Share the story or mindset shift]\n\nRemember:\n✨ [Key insight one]\n✨ [Key insight two]\n✨ [Key insight three]',
      cta:   'Save this for when you need a reminder 🔖',
    },
    promotes: {
      hook:  'I tried [product/service] so you don\'t have to.',
      body:  'Here\'s my honest take:\n\n✅ [What\'s great]\n✅ [Another benefit]\n⚠️ [One honest downside]\n\nOverall verdict: [Your take]',
      cta:   'Have you tried this? Drop your experience below 👇',
    },
  };
  return templates[valueType] || templates.educates;
}

const AUDIO_TIPS = [
  { icon: '🔥', title: 'Use Trending Audio',       tip: 'Check the Reels tab and look for audio with an upward arrow icon — that\'s trending. Instagram actively pushes reels using trending sounds to new audiences.' },
  { icon: '🎵', title: 'Original Audio Strategy',  tip: 'Build your own branded audio over time. If your original audio gets used by others, Instagram credits your account and drives profile visits.' },
  { icon: '🎙️', title: 'Voiceover Boost',          tip: 'Adding a clear voiceover keeps people watching longer (increases watch time). Pair it with captions for viewers watching on mute.' },
  { icon: '🚫', title: 'Avoid Copyrighted Music',  tip: 'Music you don\'t have rights to gets flagged, reducing reach or muting your reel. Stick to Instagram\'s licensed music library.' },
  { icon: '📈', title: 'Remix & Duet Audio',        tip: 'Reusing audio from viral posts gives you a head start — you inherit some of the algorithm momentum from the original post.' },
];

const REEL_IDEAS = [
  { format: 'Mistake List',      hook: '"3 mistakes new brand owners make (I made all of them)"',        why: 'Validates pain points — high saves & shares among aspiring entrepreneurs.' },
  { format: 'Before / After',    hook: '"I built my brand identity in 7 days — here\'s the transformation"', why: 'Visual contrast drives replays and shares on Reels.' },
  { format: 'Tool Stack',        hook: '"5 free tools I use to run my entire brand"',                     why: 'High saves — people bookmark resource lists.' },
  { format: 'Myth Busting',      hook: '"You don\'t need a big budget to build a brand (here\'s proof)"', why: 'Debate-starter — drives comments from both sides.' },
  { format: 'Day in My Life',    hook: '"A day in my life building amrit.brands from scratch"',           why: 'Personal content builds trust and follow-through.' },
  { format: 'Step-by-Step',      hook: '"How to launch a brand in 30 days (the exact roadmap)"',         why: 'Tutorial format = maximum saves, saves = algorithm gold.' },
  { format: 'Number List',       hook: '"7 things I wish I knew before starting my brand"',              why: 'Lists are scannable, predictable — very high completion rate.' },
  { format: 'Unpopular Opinion', hook: '"Your logo doesn\'t matter as much as you think"',               why: 'Controversy = comment flood. Comments = massive reach.' },
  { format: 'Results Reveal',    hook: '"I posted every day for 30 days — here\'s what happened"',       why: 'Proof-based content builds authority and credibility fast.' },
  { format: 'Quick Tip',         hook: '"One brand tip that changed my DM response rate overnight"',     why: 'Short (7–15s) quick tips get replayed and shared as stories.' },
];

const BIO_TEMPLATE = {
  line1: '🏷️ [What you do] for [who you help]',
  line2: '📍 [Unique value or result you deliver]',
  line3: '👇 [CTA — link, freebie, or DM prompt]',
  example: {
    line1: '🏷️ Brand building tips for entrepreneurs',
    line2: '📍 Helping you go from idea → iconic brand',
    line3: '👇 DM "START" for a free brand audit',
  },
};

const ROADMAP = {
  phases: [
    {
      phase: 1,
      label: 'Foundation',
      days: 'Days 1–30',
      goal: '100 followers · 8 reels posted',
      color: '#833AB4',
      milestones: [
        'Optimize your profile: clear bio, recognizable photo, highlight covers',
        'Define your niche angle — e.g. "brand building for beginners" not just "business"',
        'Post your first 8 reels (one every 3–4 days) — prioritize educational format',
        'Engage 20 min/day: comment genuinely on 15 posts in your niche',
        'Follow 30–50 niche accounts; many will follow back and boost early reach',
      ],
      contentMix: [
        { type: 'Educate', pct: 70, tip: 'Tips, how-tos, myth-busting' },
        { type: 'Inspire', pct: 20, tip: 'Story, journey, mindset' },
        { type: 'Promote', pct: 10, tip: 'What you offer — keep it subtle' },
      ],
    },
    {
      phase: 2,
      label: 'Momentum',
      days: 'Days 31–60',
      goal: '500 followers · 20 reels posted',
      color: '#FD1D1D',
      milestones: [
        'Review your first 8 reels — find the top 2 by views and make 4 more in that same format',
        'Increase posting to 4x/week — consistency is the #1 algorithm signal at this stage',
        'Reach out to 3 similar-size accounts for a collab or shoutout swap',
        'Start a series (e.g. "Brand Tip #1", "#2"...) — series = repeat viewers = followers',
        'Add 1 Story per day with a poll or question — Stories boost profile reach',
      ],
      contentMix: [
        { type: 'Educate', pct: 60, tip: 'Double down on your best-performing format' },
        { type: 'Inspire', pct: 25, tip: 'Behind-the-scenes and personal story' },
        { type: 'Promote', pct: 15, tip: 'Soft pitch with social proof' },
      ],
    },
    {
      phase: 3,
      label: 'Scale',
      days: 'Days 61–90',
      goal: '1,000+ followers · 35 reels posted',
      color: '#FCAF45',
      milestones: [
        'Post 5x/week — you now have enough data to know your best days and times',
        'Reply to every comment within 1 hour of posting — this spikes the algorithm',
        'Repurpose your top 3 reels with a new hook and slightly updated content',
        'Test one "controversial" or "unpopular opinion" reel — these often go viral in business niches',
        'Pin your 3 best-performing reels to your profile top to convert new visitors',
      ],
      contentMix: [
        { type: 'Educate', pct: 50, tip: 'Your best-performing pillar topics' },
        { type: 'Inspire', pct: 30, tip: 'Milestone content — your journey builds trust' },
        { type: 'Promote', pct: 20, tip: 'Direct offer now that trust is established' },
      ],
    },
  ],
  weeklySchedule: [
    { day: 'Mon', action: 'Plan & script 2 reels for the week' },
    { day: 'Tue', action: 'Post Reel #1 at 9 AM — educational' },
    { day: 'Wed', action: 'Engage 20 min in niche + post Story' },
    { day: 'Thu', action: 'Post Reel #2 at 9 AM — inspirational' },
    { day: 'Fri', action: 'Analyze this week\'s analytics, plan next week' },
    { day: 'Sat', action: 'Post Reel #3 (optional) at 10 AM — tips or collab' },
    { day: 'Sun', action: 'Rest or batch-film content for next week' },
  ],
};

window.ReelStrategy = { generateHashtags, getCaptionTemplate, POSTING_SCHEDULE, AUDIO_TIPS, REEL_IDEAS, BIO_TEMPLATE, ROADMAP };
