// ---------- Theme ----------
function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.body.classList.toggle('dark-mode', theme === 'dark');
  updateThemeIcon();
}
function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
  updateThemeIcon();
}
function updateThemeIcon() {
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = document.body.classList.contains('dark-mode') ? 'Light' : 'Dark';
}

// ---------- Storage helpers ----------
const STORAGE_KEY = 'dm_progress_v1';
function getProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch (e) { return {}; }
}
function setProgress(p) { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }
function isDone(key) { const p = getProgress(); return !!(p.completed && p.completed[key]); }
function markDone(key) {
  const p = getProgress();
  if (!p.completed) p.completed = {};
  p.completed[key] = true;
  setProgress(p);
}

// ---------- State ----------
let syllabus = null;
let currentUnit = null;
let currentUnitData = null;

// ---------- Fetch helpers ----------
async function fetchJSON(path) {
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    // Fallback for file:// or offline usage
    if (window.__DATA__) {
      if (path === 'data/syllabus.json') return window.__DATA__.syllabus;
      const m = path.match(/data\/(unit\d+)\.json/);
      if (m && window.__DATA__.units && window.__DATA__.units[m[1]]) {
        return window.__DATA__.units[m[1]];
      }
    }
    throw e;
  }
}

// ---------- Render math ----------
function renderMath(root) {
  if (window.renderMathInElement) {
    renderMathInElement(root || document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }
}

// ---------- Syllabus loading ----------
async function loadSyllabus() {
  if (syllabus) return syllabus;
  try {
    syllabus = await fetchJSON('data/syllabus.json');
  } catch (e) {
    console.error(e);
    syllabus = { units: [] };
  }
  return syllabus;
}

// ---------- Sidebar ----------
async function buildSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  const s = await loadSyllabus();
  nav.innerHTML = '';
  const hashUnit = (location.hash || '').replace('#', '') || 'home';
  const activeUnit = (hashUnit.startsWith('unit')) ? hashUnit : (currentUnit || 'unit1');
  for (const unit of s.units) {
    const unitDiv = document.createElement('div');
    unitDiv.className = 'sidebar-unit';
    let unitData = null;
    try { unitData = await fetchJSON('data/' + unit.id + '.json'); } catch (e) { unitData = null; }
    const isActiveUnit = unit.id === activeUnit;
    if (isActiveUnit) unitDiv.classList.add('open');
    const title = document.createElement('div');
    title.className = 'sidebar-unit-title';
    title.innerHTML = `<span>${unit.title}</span><span class="chev">▸</span>`;
    title.addEventListener('click', () => {
      unitDiv.classList.toggle('open');
      if (location.hash.replace('#','') !== unit.id) {
        location.hash = '#' + unit.id;
      }
    });
    unitDiv.appendChild(title);
    const topicsDiv = document.createElement('div');
    topicsDiv.className = 'sidebar-topics';
    if (unitData && unitData.topics) {
      for (const t of unitData.topics) {
        const a = document.createElement('a');
        a.className = 'sidebar-topic';
        a.href = '#topic-' + t.id;
        a.textContent = t.title;
        const key = unit.id + '-' + t.id;
        if (isDone(key)) a.classList.add('done');
        a.addEventListener('click', (e) => {
          e.preventDefault();
          const el = document.getElementById('topic-' + t.id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          document.querySelectorAll('.sidebar-topic').forEach(x => x.classList.remove('active'));
          a.classList.add('active');
          closeMobileSidebar();
        });
        topicsDiv.appendChild(a);
      }
    }
    unitDiv.appendChild(topicsDiv);
    nav.appendChild(unitDiv);
  }
}

function closeMobileSidebar() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.remove('open');
}

// ---------- Home content ----------
async function renderHome() {
  const area = document.getElementById('content-area');
  if (!area) return;
  const s = await loadSyllabus();
  let cards = '';
  for (const unit of s.units) {
    cards += `
      <div class="syllabus-card">
        <div class="unit-num">${unit.id.replace('unit', 'Unit ')}</div>
        <h3>${unit.title}</h3>
        <p>${unit.description || ''}</p>
        <div class="topics-count">${(unit.topics || []).length} topics</div>
        <a href="#${unit.id}" class="btn btn-primary">Open Unit →</a>
      </div>`;
  }
  area.innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-badge">VBSPU BCA · 2nd Semester · NEP 2020</div>
        <h1>Discrete Mathematics<br /><span class="hero-accent">Made Visual &amp; Interactive</span></h1>
        <p class="hero-lead">Master Set Theory, Logic, Relations, Graphs, Combinatorics and Algebraic Structures with crisp definitions, interactive diagrams, step-by-step solved examples and instant quizzes.</p>
        <div class="hero-cta">
          <a href="#unit1" class="btn btn-primary">Start Learning →</a>
          <a href="#syllabus" class="btn btn-secondary">View Syllabus</a>
        </div>
        <div class="hero-stats">
          <div class="stat"><strong>5</strong><span>Units</span></div>
          <div class="stat"><strong>40</strong><span>Topics</span></div>
          <div class="stat"><strong>150+</strong><span>Sub-topics</span></div>
          <div class="stat"><strong>100%</strong><span>Free</span></div>
        </div>
      </div>
    </section>
    <section id="features" class="section">
      <div class="container">
        <h2 class="section-title">Why this platform?</h2>
        <div class="features-grid">
          <div class="feature-card"><h3>LaTeX Math Rendering</h3><p>Every formula rendered with KaTeX for crisp mathematics.</p></div>
          <div class="feature-card"><h3>Visual Diagrams</h3><p>Venn, Hasse, graphs and logic gates as scalable SVGs.</p></div>
          <div class="feature-card"><h3>Step-by-Step Examples</h3><p>Easy, Medium and Exam-level examples with revealable steps.</p></div>
          <div class="feature-card"><h3>Instant Quizzes</h3><p>MCQs with immediate feedback and explanations.</p></div>
          <div class="feature-card"><h3>Progress Tracking</h3><p>Reading progress saved locally in your browser.</p></div>
          <div class="feature-card"><h3>Dark and Light Mode</h3><p>Comfortable reading in any lighting.</p></div>
        </div>
      </div>
    </section>
    <section id="syllabus" class="section section-alt">
      <div class="container">
        <h2 class="section-title">Course Syllabus — NBC 202</h2>
        <p class="section-sub">Five units covering the complete Discrete Mathematics syllabus for BCA 2nd Semester.</p>
        <div class="syllabus-grid">${cards}</div>
      </div>
    </section>
  `;
  renderMath(area);
}

async function renderAbout() {
  const area = document.getElementById('content-area');
  if (!area) return;
  area.innerHTML = `
    <div class="about-main"><div class="container">
      <h1>About This Platform</h1>
      <p><strong>The Logical Mind</strong> is a free, open-source educational website for the <em>Discrete Mathematics (NBC 202)</em> course of the BCA program at Veer Bahadur Singh Purvanchal University (VBSPU), Jaunpur, under NEP 2020.</p>
      <h2>What's inside</h2>
      <ul>
        <li>5 units covering the complete syllabus.</li>
        <li>Crisp definitions, in-depth explanations, theorems and proofs.</li>
        <li>Visual diagrams as scalable SVGs.</li>
        <li>Step-by-step solved examples.</li>
        <li>MCQs with instant feedback.</li>
        <li>Progress tracking saved in your browser.</li>
        <li>Dark / Light mode.</li>
      </ul>
      <h2>Tech stack</h2>
      <p>HTML5, CSS3, Vanilla JavaScript, KaTeX, SVG. Hosted free on GitHub Pages.</p>
    </div></div>
  `;
}

// ---------- Unit loading ----------
async function loadUnit(unitId) {
  const area = document.getElementById('content-area');
  if (!area) return;
  area.innerHTML = '<div class="loading">Loading content…</div>';
  try {
    const data = await fetchJSON('data/' + unitId + '.json');
    currentUnit = unitId;
    currentUnitData = data;
    renderUnit(data);
    await buildSidebar();
    updateProgressUI();
    renderMath(area);
  } catch (e) {
    console.error(e);
    area.innerHTML = `<div class="loading">Could not load unit. ${e.message}</div>`;
  }
}

function renderUnit(data) {
  const area = document.getElementById('content-area');
  const learningObj = (data.learningObjectives || []).map(o => `<li>${o}</li>`).join('');
  let html = `
    <div class="unit-header">
      <div class="unit-num">${data.unitId ? data.unitId.replace('unit','Unit ') : ''}</div>
      <h1>${data.title || ''}</h1>
      <p class="unit-desc">${data.description || ''}</p>
    </div>
    ${learningObj ? `<div class="learning-obj"><h4>Learning Objectives</h4><ul>${learningObj}</ul></div>` : ''}
  `;
  const cheat = document.getElementById('cheat-sheet');
  if (cheat) {
    cheat.innerHTML = (data.topics || []).map(t => `
      <div class="cheat-item">
        <div class="term">${t.title}</div>
        <div class="def">${(t.definition || '').slice(0, 90)}${(t.definition||'').length>90?'…':''}</div>
      </div>
    `).join('');
  }
  for (const t of (data.topics || [])) {
    html += renderTopicHTML(t, data.unitId);
  }
  area.innerHTML = html;
  wireTopicInteractions(data.unitId);
  buildTOC(data);
}

function renderTopicHTML(t, unitId) {
  const key = unitId + '-' + t.id;
  const done = isDone(key);
  const explanation = (t.explanation || []).map(e => `<li>${e}</li>`).join('');
  const apps = (t.applications || []).map(a => `<li>${a}</li>`).join('');
  const examQs = (t.examQuestions || []).map(q => `<li>${q}</li>`).join('');
  const examples = (t.examples || []).map((ex, i) => {
    const steps = (ex.steps || []).map((s, j) => `<div class="step-item">${j+1}. ${s}</div>`).join('');
    return `
      <div class="example-card">
        <div class="ex-q">Q: ${ex.question}</div>
        <button class="step-btn" data-steps="steps-${unitId}-${t.id}-${i}">Show Steps</button>
        <div class="steps" id="steps-${unitId}-${t.id}-${i}">${steps}</div>
        <div class="answer">Answer: ${ex.answer}</div>
      </div>
    `;
  }).join('');
  const mcqs = (t.mcqs || []).map((m, i) => renderMCQHTML(m, unitId, t.id, i)).join('');
  const diagram = t.diagram ? `
    <div class="diagram-container">
      ${renderDiagram(t.diagram)}
      ${t.diagram.caption ? `<div class="diagram-caption">${t.diagram.caption}</div>` : ''}
    </div>
  ` : '';
  return `
    <section class="topic-block" id="topic-${t.id}">
      <div class="topic-meta">
        <span>${t.id}</span>
        ${done ? '<span style="color:var(--success)">Completed</span>' : ''}
      </div>
      <h2>${t.title}</h2>
      ${t.definition ? `<div class="def-box"><span class="def-term">Definition</span><span class="def-text">${t.definition}</span></div>` : ''}
      ${explanation ? `<ul class="explanation-list">${explanation}</ul>` : ''}
      ${diagram}
      ${examples ? `<h3 style="margin-top:16px">Solved Examples</h3>${examples}` : ''}
      ${apps ? `<h3 style="margin-top:16px">Real-World CS Applications</h3><ul class="app-list">${apps}</ul>` : ''}
      ${examQs ? `<h3 style="margin-top:16px">Important Exam Questions</h3><ul class="exam-q-list">${examQs}</ul>` : ''}
      ${mcqs ? `<h3 style="margin-top:16px">Practice MCQs</h3>${mcqs}` : ''}
      <button class="mark-complete-btn ${done?'done':''}" data-key="${key}">${done ? 'Completed' : 'Mark as Complete'}</button>
    </section>
  `;
}

function renderDiagram(d) {
  if (d.type === 'svg' && d.src) {
    return `<img src="${d.src}" alt="${d.caption || ''}" loading="lazy" />`;
  }
  if (d.type === 'inline' && d.svg) {
    return d.svg;
  }
  return '';
}

function renderMCQHTML(m, unitId, topicId, idx) {
  const opts = m.options.map((o, i) => `
    <label class="quiz-option">
      <input type="radio" name="mcq-${unitId}-${topicId}-${idx}" value="${i}" />
      <span>${o}</span>
    </label>
  `).join('');
  return `
    <div class="quiz-widget" data-answer="${m.options.indexOf(m.answer)}" data-explanation="${escapeAttr(m.explanation || '')}">
      <div class="quiz-q">${m.question}</div>
      <div class="quiz-options">${opts}</div>
      <button class="quiz-check">Check Answer</button>
      <div class="quiz-feedback"></div>
    </div>
  `;
}

function escapeAttr(s) { return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

function wireTopicInteractions(unitId) {
  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-steps');
      const el = document.getElementById(id);
      if (!el) return;
      const show = !el.classList.contains('show');
      el.classList.toggle('show', show);
      btn.textContent = show ? 'Hide Steps' : 'Show Steps';
    });
  });
  document.querySelectorAll('.mark-complete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-key');
      if (isDone(key)) return;
      markDone(key);
      btn.classList.add('done');
      btn.textContent = 'Completed';
      const topicEl = btn.closest('.topic-block');
      if (topicEl) {
        const meta = topicEl.querySelector('.topic-meta');
        if (meta && !meta.textContent.includes('Completed')) {
          const span = document.createElement('span');
          span.style.color = 'var(--success)';
          span.textContent = 'Completed';
          meta.appendChild(span);
        }
      }
      updateProgressUI();
      buildSidebar();
    });
  });
  document.querySelectorAll('.quiz-check').forEach(btn => {
    btn.addEventListener('click', () => {
      const widget = btn.closest('.quiz-widget');
      const answer = parseInt(widget.getAttribute('data-answer'), 10);
      const explanation = widget.getAttribute('data-explanation') || '';
      const selected = widget.querySelector('input[type="radio"]:checked');
      const feedback = widget.querySelector('.quiz-feedback');
      const options = widget.querySelectorAll('.quiz-option');
      options.forEach(o => o.classList.remove('correct', 'wrong'));
      if (!selected) {
        feedback.textContent = 'Please select an option.';
        feedback.className = 'quiz-feedback show wrong';
        return;
      }
      const idx = parseInt(selected.value, 10);
      const selectedOption = selected.closest('.quiz-option');
      if (idx === answer) {
        selectedOption.classList.add('correct');
        feedback.innerHTML = 'Correct! ' + explanation;
        feedback.className = 'quiz-feedback show correct';
      } else {
        selectedOption.classList.add('wrong');
        options[answer].classList.add('correct');
        feedback.innerHTML = 'Incorrect. ' + explanation;
        feedback.className = 'quiz-feedback show wrong';
      }
    });
  });
}

function buildTOC(data) {
  const toc = document.getElementById('toc-list');
  if (!toc) return;
  toc.innerHTML = (data.topics || []).map(t => `<li><a href="#topic-${t.id}">${t.title}</a></li>`).join('');
  const links = toc.querySelectorAll('a');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const a = toc.querySelector(`a[href="#${e.target.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  document.querySelectorAll('.topic-block').forEach(b => observer.observe(b));
}

function updateProgressUI() {
  if (!currentUnitData) return;
  const topics = currentUnitData.topics || [];
  const total = topics.length;
  let done = 0;
  for (const t of topics) {
    if (isDone(currentUnit + '-' + t.id)) done++;
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  const ring = document.getElementById('unit-progress-ring');
  if (ring) {
    const r = 38;
    const circ = 2 * Math.PI * r;
    ring.style.strokeDasharray = circ;
    ring.style.strokeDashoffset = circ * (1 - pct / 100);
  }
  const txt = document.getElementById('unit-progress-text');
  if (txt) txt.textContent = pct + '%';
  const sub = document.getElementById('unit-progress-sub');
  if (sub) sub.textContent = done + ' of ' + total + ' topics done';
}

// ---------- Routing ----------
async function handleRoute() {
  const hash = (location.hash || '').replace('#', '') || 'home';
  if (hash === 'home') {
    await renderHome();
    await buildSidebar();
    return;
  }
  if (hash === 'about') {
    renderAbout();
    await buildSidebar();
    return;
  }
  if (hash.startsWith('unit')) {
    if (hash !== currentUnit) {
      await loadUnit(hash);
    }
    return;
  }
  // topic scroll within current unit
  if (hash.startsWith('topic-')) {
    const el = document.getElementById(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ---------- Mobile menu ----------
function setupMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const close = document.getElementById('sidebar-close');
  if (toggle && sidebar) toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  if (close && sidebar) close.addEventListener('click', () => sidebar.classList.remove('open'));
}

// ---------- Mobile nav prev/next ----------
function setupMobileNav() {
  const prev = document.getElementById('prev-topic');
  const next = document.getElementById('next-topic');
  if (!prev || !next) return;
  prev.addEventListener('click', () => {
    const blocks = [...document.querySelectorAll('.topic-block')];
    let idx = 0;
    for (let i = 0; i < blocks.length; i++) {
      const r = blocks[i].getBoundingClientRect();
      if (r.top >= 0) { idx = Math.max(0, i - 1); break; }
      idx = i;
    }
    blocks[idx]?.scrollIntoView({ behavior: 'smooth' });
  });
  next.addEventListener('click', () => {
    const blocks = [...document.querySelectorAll('.topic-block')];
    let idx = 0;
    for (let i = 0; i < blocks.length; i++) {
      const r = blocks[i].getBoundingClientRect();
      if (r.top > 80) { idx = i; break; }
      idx = Math.min(blocks.length - 1, i + 1);
    }
    blocks[idx]?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ---------- Search modal ----------
function openSearch() {
  const m = document.getElementById('search-modal');
  if (m) { m.classList.remove('hidden'); document.getElementById('search-input')?.focus(); }
}
function closeSearch() {
  const m = document.getElementById('search-modal');
  if (m) m.classList.add('hidden');
}

// ---------- Search engine ----------
let searchIndex = null;
async function buildSearchIndex() {
  if (searchIndex) return searchIndex;
  searchIndex = [];
  let syll = null;
  try {
    const r = await fetch('data/syllabus.json');
    syll = await r.json();
  } catch (e) { syll = { units: [] }; }
  for (const unit of (syll.units || [])) {
    try {
      const r = await fetch('data/' + unit.id + '.json');
      const data = await r.json();
      for (const t of (data.topics || [])) {
        const chunks = [];
        chunks.push(t.title || '');
        if (t.definition) chunks.push(t.definition);
        (t.explanation || []).forEach(e => chunks.push(e));
        (t.applications || []).forEach(a => chunks.push(a));
        (t.examQuestions || []).forEach(q => chunks.push(q));
        (t.examples || []).forEach(ex => { chunks.push(ex.question || ''); (ex.steps || []).forEach(st => chunks.push(st)); });
        (t.mcqs || []).forEach(m => { chunks.push(m.question || ''); (m.options || []).forEach(o => chunks.push(o)); });
        const text = chunks.join(' ');
        searchIndex.push({
          unitId: unit.id,
          unitTitle: data.title || unit.title,
          topicId: t.id,
          topicTitle: t.title,
          text: text,
          snippet: (t.definition || (t.explanation && t.explanation[0]) || '').slice(0, 120)
        });
      }
    } catch (e) { console.warn('search index skip', unit.id, e); }
  }
  return searchIndex;
}

function doSearch(query) {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const idx = searchIndex || [];
  const results = [];
  for (const item of idx) {
    const low = item.text.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (low.includes(term)) score++;
    }
    if (score === terms.length) {
      if (item.topicTitle.toLowerCase().includes(q)) score += 2;
      results.push({ item, score });
    }
  }
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 20).map(r => r.item);
}

function renderSearchResults(results) {
  const el = document.getElementById('search-results');
  if (!el) return;
  if (!results.length) {
    el.innerHTML = '<div class="search-empty">No results found.</div>';
    return;
  }
  el.innerHTML = results.map(r => `
    <div class="search-result" data-unit="${r.unitId}" data-topic="${r.topicId}">
      <div class="sr-title">${r.topicTitle}</div>
      <div class="sr-meta">${r.unitTitle}</div>
      <div class="sr-snippet">${r.snippet}</div>
    </div>
  `).join('');
  el.querySelectorAll('.search-result').forEach(node => {
    node.addEventListener('click', () => {
      const unit = node.getAttribute('data-unit');
      const topic = node.getAttribute('data-topic');
      location.hash = '#' + unit;
      const m = document.getElementById('search-modal');
      if (m) m.classList.add('hidden');
      sessionStorage.setItem('pendingTopic', topic);
    });
  });
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  const searchBtn = document.getElementById('search-toggle');
  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  document.querySelectorAll('.modal-backdrop').forEach(b => b.addEventListener('click', closeSearch));
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape') closeSearch();
  });
  setupMobileMenu();
  setupMobileNav();

  await loadSyllabus();
  await buildSidebar();
  buildSearchIndex();

  window.addEventListener('hashchange', handleRoute);
  await handleRoute();

  // pending topic scroll
  const t = sessionStorage.getItem('pendingTopic');
  if (t) {
    sessionStorage.removeItem('pendingTopic');
    setTimeout(() => {
      const el = document.getElementById('topic-' + t);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 700);
  }
});
