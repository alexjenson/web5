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
    micro:   ['#smallbusinesstips2025', '#entrepreneurmindset', '#sidehustleideas', '#businessgrowth101'],
    niche:   ['#smallbusiness', '#entrepreneur', '#businesstips', '#startuplife'],
    mid:     ['#business', '#marketing', '#money', '#success'],
    broad:   ['#motivation', '#hustle', '#mindset'],
    branded: ['#businesstok', '#growthhacks'],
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
  if (!niche) return 'general';
  const lower = niche.toLowerCase();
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

window.ReelStrategy = { generateHashtags, getCaptionTemplate, POSTING_SCHEDULE, AUDIO_TIPS };
