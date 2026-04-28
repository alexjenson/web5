/* ── Tab Navigation ───────────────────────────────────────────────────────── */
function initTabs() {
  const btns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      btns.forEach(b => { b.classList.toggle('active', b.dataset.tab === target); b.setAttribute('aria-selected', b.dataset.tab === target); });
      panels.forEach(p => { p.classList.toggle('active', p.id === 'tab-' + target); p.hidden = p.id !== 'tab-' + target; });
    });
  });
}

/* ── Profile Tab ─────────────────────────────────────────────────────────── */
function renderProfile() {
  document.getElementById('cv-name').textContent = CV.name;
  document.getElementById('cv-title').textContent = CV.title;
  document.getElementById('cv-about').textContent = CV.about;

  const contacts = document.getElementById('cv-contacts');
  contacts.innerHTML = `
    <a class="contact-chip" href="mailto:${CV.contact.email}">${CV.contact.email}</a>
    <a class="contact-chip" href="tel:${CV.contact.phone}">${CV.contact.phone}</a>
    <a class="contact-chip" href="https://linkedin.com/in/${CV.contact.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
  `;

  document.getElementById('cv-skills').innerHTML =
    CV.skills.map(s => `<span class="skill-chip">${s}</span>`).join('');

  document.getElementById('cv-tools').innerHTML =
    CV.tools.map(t => `<span class="tool-chip">${t}</span>`).join('');

  document.getElementById('cv-experience').innerHTML =
    CV.experience.map(e => timelineItem(e)).join('');

  document.getElementById('cv-education').innerHTML =
    CV.education.map(e => timelineItem(e)).join('');
}

function timelineItem(e) {
  return `
    <div class="timeline-item">
      <div class="timeline-dates">${e.dates}</div>
      <div class="timeline-role">${e.role}</div>
      <div class="timeline-company">${e.company}</div>
      <div class="timeline-desc">${e.description}</div>
    </div>
  `;
}

/* ── Job Match Tab ───────────────────────────────────────────────────────── */
function initMatchForm() {
  document.getElementById('match-form').addEventListener('submit', e => {
    e.preventDefault();
    const jd = document.getElementById('match-jd').value.trim();
    if (!jd) return;
    const result = JobMatcher.analyze(jd);
    renderMatchResults(result);
  });
}

function renderMatchResults({ score, grade, matched, missing, tips }) {
  const results = document.getElementById('match-results');
  results.hidden = false;

  const circle = results.querySelector('.score-circle');
  circle.style.setProperty('--pct', score);
  document.getElementById('match-score').textContent = score;
  document.getElementById('match-grade').textContent = grade;

  document.getElementById('match-matched').innerHTML =
    matched.length
      ? matched.map(s => `<li>${s}</li>`).join('')
      : '<li style="background:none;border:none;color:var(--text-muted)">No direct keyword matches found</li>';

  document.getElementById('match-missing').innerHTML =
    missing.length
      ? missing.map(s => `<li>${s}</li>`).join('')
      : '<li style="background:none;border:none;color:var(--text-muted)">No gaps identified</li>';

  document.getElementById('match-tips').innerHTML =
    tips.map(t => `<li>${t}</li>`).join('');

  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── Cover Letter Tab ────────────────────────────────────────────────────── */
function initLetterForm() {
  document.getElementById('letter-form').addEventListener('submit', e => {
    e.preventDefault();
    const company = document.getElementById('letter-company').value.trim();
    const jobTitle = document.getElementById('letter-role').value.trim();
    const jobText = document.getElementById('letter-jd').value.trim();

    const letter = CoverLetter.generate({ jobTitle, company, jobText });
    document.getElementById('letter-text').textContent = letter;
    const output = document.getElementById('letter-output');
    output.hidden = false;
    output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('copy-btn').addEventListener('click', () => {
    const text = document.getElementById('letter-text').textContent;
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('copy-btn');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
    });
  });
}

/* ── Applications Tracker Tab ───────────────────────────────────────────── */
let activeFilter = 'all';

function initTracker() {
  setDefaultDate();
  renderTracker();

  document.getElementById('tracker-form').addEventListener('submit', e => {
    e.preventDefault();
    Tracker.add({
      company: document.getElementById('t-company').value.trim(),
      role: document.getElementById('t-role').value.trim(),
      url: document.getElementById('t-url').value.trim(),
      date: document.getElementById('t-date').value,
      status: document.getElementById('t-status').value,
      notes: document.getElementById('t-notes').value.trim(),
    });
    e.target.reset();
    setDefaultDate();
    renderTracker();
    updateTrackerBadge();
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === activeFilter));
      renderTracker();
    });
  });
}

function setDefaultDate() {
  document.getElementById('t-date').value = new Date().toISOString().slice(0, 10);
}

function renderTracker() {
  const all = Tracker.getAll();
  const filtered = activeFilter === 'all' ? all : all.filter(a => a.status === activeFilter);

  const empty = document.getElementById('tracker-empty');
  const tableWrap = document.getElementById('tracker-table-wrap');
  const tbody = document.getElementById('tracker-tbody');

  if (filtered.length === 0) {
    empty.hidden = false;
    empty.textContent = all.length === 0
      ? 'No applications yet. Add your first one above.'
      : `No applications with status "${activeFilter}".`;
    tableWrap.hidden = true;
    return;
  }

  empty.hidden = true;
  tableWrap.hidden = false;

  tbody.innerHTML = filtered.map(app => `
    <tr>
      <td data-label="Company">
        ${app.url
          ? `<a href="${escHtml(app.url)}" target="_blank" rel="noopener">${escHtml(app.company)}</a>`
          : escHtml(app.company)}
      </td>
      <td data-label="Role">${escHtml(app.role)}</td>
      <td data-label="Date">${app.date ? formatDisplayDate(app.date) : '—'}</td>
      <td data-label="Status">
        <select class="status-select" data-id="${app.id}" aria-label="Status">
          ${['Saved','Applied','Interview','Offer','Rejected'].map(s =>
            `<option value="${s}" ${s === app.status ? 'selected' : ''}>${s}</option>`
          ).join('')}
        </select>
      </td>
      <td data-label="Notes">${escHtml(app.notes || '—')}</td>
      <td><button class="btn btn-danger delete-btn" data-id="${app.id}" aria-label="Delete">✕</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Tracker.remove(btn.dataset.id);
      renderTracker();
      updateTrackerBadge();
    });
  });

  tbody.querySelectorAll('.status-select').forEach(sel => {
    stylizeStatusSelect(sel);
    sel.addEventListener('change', () => {
      Tracker.update(sel.dataset.id, { status: sel.value });
      stylizeStatusSelect(sel);
      updateTrackerBadge();
      if (activeFilter !== 'all') renderTracker();
    });
  });
}

function stylizeStatusSelect(sel) {
  sel.className = `status-select status-badge status-${sel.value}`;
  sel.style.cssText = 'border:none;cursor:pointer;font-family:inherit;font-size:.78rem;font-weight:600;appearance:auto;padding:.2rem .65rem;border-radius:20px;';
}

function updateTrackerBadge() {
  const count = Tracker.count();
  const badge = document.getElementById('tracker-count');
  badge.textContent = count;
  badge.hidden = count === 0;
}

function formatDisplayDate(iso) {
  const [y, m, d] = iso.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ── Auto Apply Tab ──────────────────────────────────────────────────────── */
let pollInterval = null;

function initAutoApply() {
  const scoreSlider = document.getElementById('auto-score');
  const scoreVal = document.getElementById('auto-score-val');
  scoreSlider.addEventListener('input', () => { scoreVal.textContent = scoreSlider.value; });

  document.getElementById('auto-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      platform:        document.getElementById('auto-platform').value,
      keywords:        document.getElementById('auto-keywords').value.trim(),
      location:        document.getElementById('auto-location').value.trim(),
      maxApplications: document.getElementById('auto-max').value,
      minScore:        document.getElementById('auto-score').value,
      email:           document.getElementById('auto-email').value.trim(),
      password:        document.getElementById('auto-password').value,
    };

    try {
      const res = await fetch('/api/auto-apply/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error || 'Failed to start'); return; }

      document.getElementById('auto-results-card').hidden = false;
      document.getElementById('auto-start-btn').disabled = true;
      document.getElementById('auto-start-btn').textContent = '⚡ Running…';
      document.getElementById('auto-stop-btn').hidden = false;
      document.getElementById('log-status').textContent = 'Running…';
      document.getElementById('log-status').className = 'log-status';

      pollInterval = setInterval(pollStatus, 2000);
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  });

  document.getElementById('auto-stop-btn').addEventListener('click', async () => {
    await fetch('/api/auto-apply/stop', { method: 'POST' });
    document.getElementById('auto-stop-btn').textContent = '⏹ Stopping…';
  });
}

async function pollStatus() {
  try {
    const res = await fetch('/api/auto-apply/status');
    const data = await res.json();

    document.getElementById('stat-applied').textContent  = data.applied;
    document.getElementById('stat-skipped').textContent  = data.skipped;
    document.getElementById('stat-errors').textContent   = data.errors;
    document.getElementById('stat-total').textContent    = data.total;

    renderLogs(data.logs);

    if (!data.running) {
      clearInterval(pollInterval);
      pollInterval = null;
      document.getElementById('auto-start-btn').disabled = false;
      document.getElementById('auto-start-btn').textContent = '⚡ Start Auto Apply';
      document.getElementById('auto-stop-btn').hidden = true;
      document.getElementById('auto-stop-btn').textContent = '⏹ Stop';
      const statusEl = document.getElementById('log-status');
      statusEl.textContent = `Done — ${data.applied} applied`;
      statusEl.className = 'log-status log-status--done';

      if (data.applied > 0) updateTrackerBadge();
    }
  } catch {}
}

function renderLogs(logs) {
  const win = document.getElementById('log-window');
  win.innerHTML = logs.map(entry => {
    const time = new Date(entry.time).toLocaleTimeString();
    return `<span class="log-entry log-entry--${entry.level}"><span class="log-time">${time}</span>${escHtml(entry.msg)}</span>`;
  }).join('\n');
  win.scrollTop = win.scrollHeight;
}

/* ── Boot ────────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  renderProfile();
  initMatchForm();
  initLetterForm();
  initTracker();
  initAutoApply();
  updateTrackerBadge();
});
