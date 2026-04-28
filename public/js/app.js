/* UI wiring for all three tabs */

// ── Tab switching ──────────────────────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// ── Helpers ────────────────────────────────────────────────────────────────────
function scoreBar(score, color) {
  return `<div class="score-bar-wrap">
    <div class="score-bar" style="width:${score}%;background:${color || 'var(--ig-gradient)'}"></div>
  </div>`;
}

function metricColor(label) {
  const map = { Low: '#F44336', Good: '#FF9800', Great: '#4CAF50', Exceptional: '#FCAF45' };
  return map[label] || '#aaa';
}

// ── TAB 1: Reel Scorer ─────────────────────────────────────────────────────────
document.getElementById('score-form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;

  const inputs = {
    hookStrength:      parseInt(f.hookStrength.value),
    visualQuality:     parseInt(f.visualQuality.value),
    audioQuality:      parseInt(f.audioQuality.value),
    usingTrendingAudio: f.usingTrendingAudio.value === 'yes',
    valueType:         f.valueType.value,
    durationKey:       f.durationKey.value,
    hasCTA:            f.hasCTA.checked,
    hasCommentTrigger: f.hasCommentTrigger.checked,
    hasSaveTrigger:    f.hasSaveTrigger.checked,
    hasShareTrigger:   f.hasShareTrigger.checked,
    postHour:          parseInt(f.postHour.value),
    postDay:           parseInt(f.postDay.value),
    hashtagStrategy: {
      hasMicro:   f.hashtagMicro.checked,
      hasNiche:   f.hashtagNiche.checked,
      hasMid:     f.hashtagMid.checked,
      hasBroad:   f.hashtagBroad.checked,
      hasBranded: f.hashtagBranded.checked,
    },
    noExternalLink:    f.noExternalLink.checked,
    captionHasKeywords: f.captionHasKeywords.checked,
  };

  const result = ReelAlgorithm.scoreReel(inputs);
  renderScoreResult(result);
});

function renderScoreResult(r) {
  const el = document.getElementById('score-result');
  el.innerHTML = `
    <div class="result-card">
      <div class="overall-score" style="border-color:${r.grade.color}">
        <span class="score-number" style="color:${r.grade.color}">${r.overall}</span>
        <span class="score-grade" style="color:${r.grade.color}">${r.grade.grade}</span>
        <span class="score-label">${r.grade.label}</span>
      </div>

      <div class="breakdown">
        ${Object.values(r.breakdown).map(b => `
          <div class="breakdown-item">
            <div class="breakdown-header">
              <span>${b.label}</span>
              <span class="breakdown-weight">${b.weight}</span>
              <span class="breakdown-score">${b.score}/100</span>
            </div>
            ${scoreBar(b.score)}
          </div>
        `).join('')}
      </div>

      ${r.durationTip ? `<div class="duration-tip">⏱ ${r.durationTip}</div>` : ''}

      <div class="tips-section">
        <h3>Top 3 Improvements</h3>
        ${r.tips.map((tip, i) => `<div class="tip-item"><span class="tip-num">${i + 1}</span>${tip}</div>`).join('')}
      </div>
    </div>`;
  el.classList.remove('hidden');
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── TAB 2: Posting Strategy ────────────────────────────────────────────────────
document.getElementById('strategy-form').addEventListener('submit', e => {
  e.preventDefault();
  const niche     = document.getElementById('niche-input').value.trim();
  const valueType = document.getElementById('caption-value-type').value;

  const hashtags = ReelStrategy.generateHashtags(niche);
  const caption  = ReelStrategy.getCaptionTemplate(valueType);

  renderStrategy(hashtags, caption);
});

function renderStrategy(hashtags, caption) {
  // Posting schedule
  const scheduleHTML = ReelStrategy.POSTING_SCHEDULE.map(d => `
    <div class="schedule-day ${d.quality}">
      <div class="day-name">${d.day}</div>
      <div class="day-slots">${d.slots.map(s => `<span class="slot">${s}</span>`).join('')}</div>
      <div class="day-quality">${d.quality === 'peak' ? '🔥 Peak' : d.quality === 'good' ? '✅ Good' : '⚪ Moderate'}</div>
    </div>`).join('');

  // Hashtags
  const groups = ['micro', 'niche', 'mid', 'broad', 'branded'];
  const hashHTML = groups.map(g => {
    const group = hashtags[g];
    return `<div class="hashtag-group">
      <div class="hashtag-group-label">${group.label} <span class="hashtag-tip">${group.tip}</span></div>
      <div class="hashtag-tags">${group.tags.map(t => `<span class="tag">${t}</span>`).join(' ')}</div>
    </div>`;
  }).join('');

  const copyAll = groups.flatMap(g => hashtags[g].tags).join(' ');

  // Caption
  const captionHTML = `
    <div class="caption-section">
      <div class="caption-block hook-block">
        <div class="caption-label">Hook (first line)</div>
        <div class="caption-text">${caption.hook}</div>
      </div>
      <div class="caption-block">
        <div class="caption-label">Body</div>
        <div class="caption-text" style="white-space:pre-line">${caption.body}</div>
      </div>
      <div class="caption-block cta-block">
        <div class="caption-label">CTA</div>
        <div class="caption-text">${caption.cta}</div>
      </div>
    </div>`;

  // Audio tips
  const audioHTML = ReelStrategy.AUDIO_TIPS.map(a => `
    <div class="audio-tip">
      <span class="audio-icon">${a.icon}</span>
      <div>
        <strong>${a.title}</strong>
        <p>${a.tip}</p>
      </div>
    </div>`).join('');

  document.getElementById('strategy-result').innerHTML = `
    <div class="result-card">
      <h3>Best Posting Times</h3>
      <div class="schedule-grid">${scheduleHTML}</div>

      <h3 style="margin-top:2rem">Hashtag Strategy <span class="tag-count">(${hashtags.total} tags)</span></h3>
      ${hashHTML}
      <button class="copy-btn" onclick="navigator.clipboard.writeText('${copyAll.replace(/'/g, "\\'")}').then(()=>this.textContent='Copied!').catch(()=>{})">Copy All Hashtags</button>

      <h3 style="margin-top:2rem">Caption Template</h3>
      ${captionHTML}

      <h3 style="margin-top:2rem">Audio Strategy</h3>
      <div class="audio-tips">${audioHTML}</div>
    </div>`;

  document.getElementById('strategy-result').classList.remove('hidden');
  document.getElementById('strategy-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── TAB 3: Analytics Tracker ───────────────────────────────────────────────────
document.getElementById('analytics-form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;

  const inputs = {
    views:         parseFloat(f.views.value) || 0,
    likes:         parseFloat(f.likes.value) || 0,
    comments:      parseFloat(f.comments.value) || 0,
    saves:         parseFloat(f.saves.value) || 0,
    shares:        parseFloat(f.shares.value) || 0,
    profileVisits: parseFloat(f.profileVisits.value) || 0,
    newFollows:    parseFloat(f.newFollows.value) || 0,
  };

  const result = ReelAnalytics.analyzeReel(inputs);
  if (!result) return;
  renderAnalytics(result);
});

function renderAnalytics(r) {
  const metricsHTML = r.metrics.map(m => `
    <div class="metric-card">
      <div class="metric-header">
        <span class="metric-label">${m.label}</span>
        <span class="metric-badge" style="background:${m.benchmark.color}">${m.benchmark.label}</span>
      </div>
      <div class="metric-value" style="color:${m.benchmark.color}">${m.formatted}</div>
      ${scoreBar(Math.min(m.value * 10, 100), m.benchmark.color)}
      <div class="metric-desc">${m.description}</div>
    </div>`).join('');

  const tipsHTML = r.topTips.map((t, i) => `
    <div class="tip-item">
      <span class="tip-num" style="background:${t.color}">${i + 1}</span>
      <div><strong>${t.label} (${t.status})</strong><br>${t.advice}</div>
    </div>`).join('');

  document.getElementById('analytics-result').innerHTML = `
    <div class="result-card">
      <div class="analytics-overview">
        <div class="views-stat">
          <span class="views-num">${Number(r.views).toLocaleString()}</span>
          <span class="views-label">Total Views</span>
        </div>
        <div class="overall-health" style="border-color:${r.overallScore >= 75 ? '#4CAF50' : r.overallScore >= 50 ? '#FF9800' : '#F44336'}">
          <span class="score-number" style="color:${r.overallScore >= 75 ? '#4CAF50' : r.overallScore >= 50 ? '#FF9800' : '#F44336'}">${r.overallScore}</span>
          <span class="score-label">Reel Health</span>
        </div>
      </div>

      <div class="metrics-grid">${metricsHTML}</div>

      <div class="tips-section">
        <h3>Top Action Items</h3>
        ${tipsHTML}
      </div>
    </div>`;

  document.getElementById('analytics-result').classList.remove('hidden');
  document.getElementById('analytics-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── TAB 4: Growth Roadmap (auto-renders on load) ───────────────────────────────
function renderRoadmap() {
  const { REEL_IDEAS, BIO_TEMPLATE, ROADMAP } = ReelStrategy;

  // Bio template
  document.getElementById('bio-template-output').innerHTML = `
    <div class="bio-template">
      <div class="bio-line"><span class="bio-line-label">Line 1</span><span>${BIO_TEMPLATE.line1}</span></div>
      <div class="bio-line"><span class="bio-line-label">Line 2</span><span>${BIO_TEMPLATE.line2}</span></div>
      <div class="bio-line"><span class="bio-line-label">Line 3</span><span>${BIO_TEMPLATE.line3}</span></div>
    </div>
    <div class="bio-example">
      <div class="bio-example-label">Example for @amrit.brands:</div>
      ${BIO_TEMPLATE.example.line1}<br>${BIO_TEMPLATE.example.line2}<br>${BIO_TEMPLATE.example.line3}
    </div>`;

  // Reel ideas
  document.getElementById('reel-ideas-output').innerHTML = `
    <div class="reel-idea-list">
      ${REEL_IDEAS.map((idea, i) => `
        <div class="reel-idea" onclick="navigator.clipboard.writeText(${JSON.stringify(idea.hook)}).then(()=>{this.querySelector('.copy-hint').textContent='✅ Copied!'}).catch(()=>{})">
          <div class="reel-idea-header">
            <span class="reel-format">#${i + 1} · ${idea.format}</span>
          </div>
          <div class="reel-hook">${idea.hook}</div>
          <div class="reel-why">${idea.why}</div>
          <div class="copy-hint">Click to copy hook</div>
        </div>`).join('')}
    </div>`;

  // Phase cards
  document.getElementById('roadmap-phases-output').innerHTML = `
    <div class="roadmap-phases">
      ${ROADMAP.phases.map(p => `
        <div class="phase-card">
          <div class="phase-header" style="background:${p.color}">
            <div class="phase-badge" style="background:rgba(255,255,255,0.2);color:#fff">${p.phase}</div>
            <div class="phase-meta">
              <div class="phase-label">${p.label}</div>
              <div class="phase-days">${p.days}</div>
            </div>
            <div class="phase-goal">🎯 ${p.goal}</div>
          </div>
          <div class="phase-body">
            <div class="milestone-list">
              ${p.milestones.map(m => `
                <div class="milestone">
                  <span class="milestone-check">✓</span>
                  <span>${m}</span>
                </div>`).join('')}
            </div>
            <div class="section-title">Content Mix</div>
            <div class="content-mix">
              ${p.contentMix.map(c => `
                <div class="mix-item">
                  <span class="mix-pct">${c.pct}%</span>${c.type}
                  <div style="font-size:0.72rem;color:var(--muted)">${c.tip}</div>
                </div>`).join('')}
            </div>
          </div>
        </div>`).join('')}
    </div>`;

  // Weekly schedule
  document.getElementById('weekly-schedule-output').innerHTML = `
    <div class="weekly-grid">
      ${ROADMAP.weeklySchedule.map(d => `
        <div class="week-day">
          <div class="week-day-name">${d.day}</div>
          <div class="week-day-action">${d.action}</div>
        </div>`).join('')}
    </div>`;
}

renderRoadmap();

// ── Slider value display ───────────────────────────────────────────────────────
document.querySelectorAll('input[type="range"]').forEach(slider => {
  const display = document.getElementById(slider.id + '-val');
  if (display) {
    display.textContent = slider.value;
    slider.addEventListener('input', () => { display.textContent = slider.value; });
  }
});
