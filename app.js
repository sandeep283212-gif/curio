(() => {
  'use strict';

  const {
    modules,
    lessons,
    quizQuestions,
    flashcards,
    promptLevels,
    promptTasks,
    promptTemplates
  } = window.CURIO_DATA;

  /* ---------- Icons ---------- */

  const iconSvg = (paths) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

  const ICONS = {
    arrow: iconSvg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowLeft: iconSvg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    check: iconSvg('<path d="M5 12.5l4.3 4.3L19 7.2"/>'),
    x: iconSvg('<path d="M6 6l12 12M18 6L6 18"/>'),
    clock: iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>'),
    spark: iconSvg('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5"/>'),
    sparkles: iconSvg('<path d="M10.5 3l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8L4 9.5l4.8-1.7L10.5 3z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>'),
    cards: iconSvg('<rect x="4" y="7" width="13" height="14" rx="3"/><path d="M8 3h9a3 3 0 0 1 3 3v11"/>'),
    copy: iconSvg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H16"/>'),
    shuffle: iconSvg('<path d="M16 4h4v4M20 4l-5.2 5.2M4 20l5.3-5.3M16 20h4v-4M20 20l-5.2-5.2M4 4l4.5 4.5"/>'),
    refresh: iconSvg('<path d="M4 11a8 8 0 0 1 13.7-4.7L20 8M20 4v4h-4M20 13a8 8 0 0 1-13.7 4.7L4 16M4 20v-4h4"/>'),
    bulb: iconSvg('<path d="M9 18h6M10 21h4M8.3 14.2a6 6 0 1 1 7.4 0c-.9.8-1.4 1.6-1.4 2.8h-4.6c0-1.2-.5-2-1.4-2.8z"/>'),
    quiz: iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 5 1.3c-.7 1-2.5 1.4-2.5 3.1"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>'),
    plan: iconSvg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h3M8 17h6"/>'),
    notes: iconSvg('<path d="M5 4h10l4 4v12H5V4z"/><path d="M15 4v4h4M8 13h8M8 17h5"/>'),
    shield: iconSvg('<path d="M12 3l7 3v5.2c0 4.5-2.8 8-7 9.8-4.2-1.8-7-5.3-7-9.8V6l7-3z"/><path d="M9 12l2.2 2.2L15.2 10"/>'),
    layers: iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>'),
    chat: iconSvg('<path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9h8M8 12.5h5"/>')
  };

  function icon(name) {
    return ICONS[name] || '';
  }

  /* ---------- Storage and small helpers ---------- */

  const STORAGE_KEY = 'curio-progress-v1';

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function loadProgress() {
    const fallback = { completed: [], best: null, mastered: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return fallback;
      const validLessons = new Set(lessons.map((lesson) => lesson.id));
      const validCards = new Set(flashcards.map((card) => card.id));
      const best = Number.isInteger(raw.best) && raw.best >= 0 && raw.best <= quizQuestions.length ? raw.best : null;
      return {
        completed: Array.isArray(raw.completed) ? [...new Set(raw.completed.filter((id) => validLessons.has(id)))] : [],
        best,
        mastered: Array.isArray(raw.mastered) ? [...new Set(raw.mastered.filter((id) => validCards.has(id)))] : []
      };
    } catch (error) {
      return fallback;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      /* The site still works when storage is blocked. */
    }
  }

  let progress = loadProgress();

  /* ---------- Firebase auth ---------- */

  const firebaseConfig = (window.CURIO_FIREBASE_CONFIG && window.CURIO_FIREBASE_CONFIG.apiKey && window.CURIO_FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY')
    ? window.CURIO_FIREBASE_CONFIG
    : null;

  let firebaseAuth = null;
  let currentUser = null;
  let authReady = false;
  let authError = null;

  function isFirebaseConfigured() {
    return !!firebaseConfig;
  }

  function initFirebase() {
    if (!isFirebaseConfigured()) return false;
    if (typeof firebase === 'undefined') return false;
    try {
      if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(firebaseConfig);
      firebaseAuth = firebase.auth();
      firebaseAuth.onAuthStateChanged((user) => {
        currentUser = user;
        authReady = true;
        updateHeaderAuth();
        // Re-render current route if it is auth-related.
        const route = getRoute();
        if (route.name === 'login' || route.name === 'signup' || route.name === 'account') {
          renderRoute();
        }
      });
      return true;
    } catch (error) {
      authError = error && error.message ? error.message : 'Firebase failed to start.';
      return false;
    }
  }

  function isDone(lessonId) {
    return progress.completed.includes(lessonId);
  }

  function isMastered(cardId) {
    return progress.mastered.includes(cardId);
  }

  function getModule(moduleId) {
    return modules.find((module) => module.id === moduleId);
  }

  /* ---------- App state ---------- */

  let currentRouteKey = null;
  let lessonView = { id: null, selected: null };
  let quiz = createQuizState();
  let deck = createDeck('forward');
  let promptState = { topic: '', level: 'High school', taskId: 'explain' };
  let toastTimer = null;

  function createQuizState() {
    return {
      started: false,
      index: 0,
      selected: null,
      answers: Array(quizQuestions.length).fill(null),
      finished: false
    };
  }

  function createDeck(mode) {
    const order = flashcards.map((_, index) => index);
    if (mode === 'shuffle') {
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    return { order, index: 0, flipped: false };
  }

  /* ---------- Toast ---------- */

  function showToast(message) {
    const toast = qs('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  /* ---------- Header and routing ---------- */

  function getRoute() {
    const raw = window.location.hash.replace(/^#\/?/, '');
    if (!raw) return { name: 'home' };
    const [name, ...rest] = raw.split('/');
    if (name === 'learn' || name === 'quiz' || name === 'toolkit' || name === 'login' || name === 'signup' || name === 'account') return { name };
    if (name === 'lesson' && rest[0]) return { name: 'lesson', id: decodeURIComponent(rest[0]) };
    return { name: 'home' };
  }

  function updateHeaderAuth() {
    const link = qs('#header-auth');
    if (!link) return;
    if (currentUser) {
      link.textContent = 'Account';
      link.href = '#/account';
    } else {
      link.textContent = 'Log in';
      link.href = '#/login';
    }
  }

  function updateHeader(route) {
    const active = route.name === 'lesson' ? 'learn' : route.name === 'account' ? 'account' : route.name;
    qsa('.main-nav a').forEach((link) => {
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const cta = qs('#header-cta');
    if (!cta) return;
    const done = progress.completed.length;
    const nextLesson = lessons.find((lesson) => !isDone(lesson.id));
    if (done >= lessons.length) {
      cta.textContent = 'Review lessons';
      cta.href = '#/learn';
    } else if (done > 0 && nextLesson) {
      cta.textContent = 'Continue learning';
      cta.href = `#/lesson/${nextLesson.id}`;
    } else {
      cta.textContent = 'Start learning';
      cta.href = '#/learn';
    }
  }

  function closeMenu() {
    const header = qs('#site-header');
    const toggle = qs('#menu-toggle');
    if (!header || !toggle) return;
    header.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  function toggleMenu() {
    const header = qs('#site-header');
    const toggle = qs('#menu-toggle');
    if (!header || !toggle) return;
    const isOpen = header.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  function renderRoute({ scroll = false } = {}) {
    let route = getRoute();

    if (route.name === 'lesson' && !lessons.some((lesson) => lesson.id === route.id)) {
      route = { name: 'learn' };
    }

    const key = route.name === 'lesson' ? `lesson/${route.id}` : route.name;

    if (key !== currentRouteKey) {
      if (route.name === 'lesson') lessonView = { id: route.id, selected: null };
      if (route.name === 'quiz') quiz = createQuizState();
      if (route.name === 'toolkit') deck = createDeck('forward');
      currentRouteKey = key;
    }

    if (route.name === 'learn') renderLearn();
    else if (route.name === 'lesson') renderLesson(route.id);
    else if (route.name === 'quiz') renderQuiz();
    else if (route.name === 'toolkit') renderToolkit();
    else if (route.name === 'login') renderLogin();
    else if (route.name === 'signup') renderSignup();
    else if (route.name === 'account') renderAccount();
    else renderHome();

    updateHeader(route);
    updateHeaderAuth();

    if (scroll) window.scrollTo(0, 0);
  }

  /* ---------- Home ---------- */

  function renderHome() {
    const main = qs('#main');
    const done = progress.completed.length;
    const allDone = done >= lessons.length;
    const nextLesson = lessons.find((lesson) => !isDone(lesson.id));
    const firstLesson = nextLesson || lessons[0];
    const primaryHref = allDone ? '#/learn' : `#/lesson/${firstLesson.id}`;
    const primaryLabel = allDone ? 'Review lessons' : done > 0 ? 'Continue learning' : 'Start with lesson 1';
    const ctaHref = allDone ? '#/learn' : `#/lesson/${firstLesson.id}`;
    const ctaLabel = allDone ? 'Review lessons' : done > 0 ? 'Keep learning' : 'Start lesson 1';

    const paths = [
      {
        icon: 'layers',
        title: 'How AI works',
        description: 'See what AI really is, how models learn from examples, and what happens inside a neural network.',
        bullets: ['What counts as AI', 'Training, testing, and inference', 'Neural networks in plain words']
      },
      {
        icon: 'chat',
        title: 'Use AI to learn',
        description: 'Write prompts that get useful answers, check facts with care, and use AI as a tutor instead of a ghostwriter.',
        bullets: ['A four-part prompt recipe', 'The check-in-three habit', 'Academic honesty']
      },
      {
        icon: 'shield',
        title: 'Question AI',
        description: 'Spot bias, protect your privacy, and slow down before you share a convincing fake.',
        bullets: ['Where bias comes from', 'Keeping your data private', 'Spotting deepfakes']
      }
    ];

    main.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="eyebrow eyebrow-pill">AI literacy for every student</p>
            <h1>Understand AI.<br><span class="headline-accent">Study smarter.<svg viewBox="0 0 320 14" fill="none" aria-hidden="true"><path d="M4 9C40 2 74 2 108 8s70 6 104 0 68-7 104-1" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></span></h1>
            <p class="hero-lead">Short, clear lessons that explain how AI works, how to use it honestly, and how to check its answers.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="${primaryHref}">${primaryLabel} ${icon('arrow')}</a>
              <a class="btn btn-ghost" href="#/quiz">${icon('quiz')} Try a quick quiz</a>
            </div>
            <ul class="hero-facts">
              <li><strong>6</strong> bite-size lessons</li>
              <li><strong>About 30</strong> minutes</li>
              <li><strong>No</strong> account needed</li>
            </ul>
          </div>

          <div class="hero-art" aria-hidden="true">
            <div class="art-backdrop"></div>
            <div class="art-spark">${icon('spark')}</div>
            <div class="art-pill">5-minute ideas · real examples</div>

            <div class="art-card art-card-main">
              <div class="art-card-top">
                <span class="tag tag-mint">Concept 01</span>
                <span class="art-dots"><span></span><span></span><span></span></span>
              </div>
              <h3>How does a model learn?</h3>
              <p>Practice → feedback → better pattern</p>
              <svg class="art-chart" viewBox="0 0 360 128" fill="none">
                <path d="M10 112H350" stroke="#ddd5c5" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 8"/>
                <path d="M10 104C55 102 80 92 112 82C146 71 166 78 194 62C224 45 254 44 282 30C306 18 328 14 350 10" stroke="#1a6a59" stroke-width="4" stroke-linecap="round"/>
                <circle cx="194" cy="62" r="6" fill="#fffdf8" stroke="#f26a4b" stroke-width="3.5"/>
                <circle cx="350" cy="10" r="5.5" fill="#f26a4b"/>
                <text x="10" y="126" fill="#52615a" font-family="DM Sans, sans-serif" font-size="10" font-weight="600">START</text>
                <text x="350" y="126" text-anchor="end" fill="#52615a" font-family="DM Sans, sans-serif" font-size="10" font-weight="600">AFTER PRACTICE</text>
              </svg>
              <div class="art-steps"><span>Try</span><span>Check</span><span>Adjust</span></div>
            </div>

            <div class="art-card art-card-quiz">
              <span class="tag tag-sun">Quick check</span>
              <p>Is a spam filter AI?</p>
              <span class="art-answer">${icon('check')} Often, yes.</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">The learning path</p>
            <h2>Three big ideas. <em>One clear path.</em></h2>
            <p>Start with how AI works, move on to using it well, and finish with the questions everyone should ask.</p>
          </div>
          <div class="path-grid">
            ${paths.map((path, index) => `
              <a class="path-card" href="#/learn" aria-label="Explore lessons: ${path.title}">
                <span class="path-num">0${index + 1} / 03</span>
                <span class="path-icon">${icon(path.icon)}</span>
                <h3>${path.title}</h3>
                <p>${path.description}</p>
                <ul class="path-list">
                  ${path.bullets.map((bullet) => `<li>${icon('check')}<span>${bullet}</span></li>`).join('')}
                </ul>
                <span class="path-link">Explore lessons ${icon('arrow')}</span>
              </a>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section section-dark">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Built for real study sessions</p>
            <h2>Small steps. <em>Better learning.</em></h2>
            <p>No long lectures and no jargon walls. Just the ideas you need, with quick ways to make them stick.</p>
          </div>
          <div class="feature-grid">
            <article class="feature-card">
              <div class="feature-visual" aria-hidden="true">
                <div class="fv-row"><span class="fv-check">${icon('check')}</span><span class="fv-line w-70"></span><span class="fv-mini">4 min</span></div>
                <div class="fv-row is-active"><span class="fv-check is-on">${icon('arrow')}</span><span class="fv-line w-62"></span><span class="fv-mini">now</span></div>
                <div class="fv-row"><span class="fv-check">${icon('clock')}</span><span class="fv-line w-55"></span><span class="fv-mini">5 min</span></div>
              </div>
              <p class="feature-kicker">Learn</p>
              <h3>Five minutes is enough</h3>
              <p>Every lesson is short and focused. Read one on the bus, then come back when you have another five minutes.</p>
            </article>

            <article class="feature-card">
              <div class="feature-visual" aria-hidden="true">
                <p class="fv-question">Which one is narrow AI?</p>
                <div class="fv-opt is-correct"><span>A chess engine</span>${icon('check')}</div>
                <div class="fv-opt"><span>A pocket calculator</span></div>
              </div>
              <p class="feature-kicker">Recall</p>
              <h3>Recall beats rereading</h3>
              <p>Quick checks and a mixed quiz make you pull ideas from memory. That is how learning sticks.</p>
            </article>

            <article class="feature-card">
              <div class="feature-visual" aria-hidden="true">
                <div class="fv-prompt">
                  <span class="fv-prompt-tag">YOUR PROMPT</span>
                  Explain diffusion to a Year 10 student. Use one everyday analogy.<span class="fv-caret"></span>
                </div>
                <div class="fv-notes"><span>Clear task</span><span>Right level</span><span>Good format</span></div>
              </div>
              <p class="feature-kicker">Apply</p>
              <h3>Use it in your next assignment</h3>
              <p>Build a clear study prompt, copy it into any AI tool, and keep the thinking yours.</p>
            </article>
          </div>
        </div>
      </section>

      <section class="cta-wrap">
        <div class="container">
          <div class="cta-banner">
            <div class="cta-copy">
              <p class="eyebrow">Ready when you are</p>
              <h2>Your next study session starts here.</h2>
              <p>Pick a lesson, build a prompt, or test yourself. It takes less time than scrolling.</p>
            </div>
            <div class="cta-actions">
              <a class="btn btn-dark" href="${ctaHref}">${ctaLabel} ${icon('arrow')}</a>
              <a class="btn btn-outline" href="#/toolkit">Open study toolkit</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- Learn ---------- */

  function renderLearn() {
    const main = qs('#main');
    const done = progress.completed.length;
    const percent = Math.round((done / lessons.length) * 100);
    const allDone = done === lessons.length;

    main.innerHTML = `
      <section class="page-head">
        <div class="container">
          <p class="eyebrow">Lessons</p>
          <h1>The whole path, <em>one idea at a time.</em></h1>
          <p class="page-lead">Six short lessons take you from “what is AI?” to using it with care. Read in any order, or follow the path from the top.</p>
          <div class="learn-progress">
            <div class="progress-info">
              <span>${allDone ? 'All 6 lessons complete. Try the quiz next.' : `${done} of ${lessons.length} lessons complete`}</span>
              <span>${percent}%</span>
            </div>
            <div class="progress-track" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
              <span style="width: ${percent}%"></span>
            </div>
          </div>
        </div>
      </section>

      <section class="learn-wrap">
        <div class="container">
          ${modules.map((module) => {
            const moduleLessons = lessons.filter((lesson) => lesson.module === module.id);
            return `
              <div class="module-block">
                <div class="module-head">
                  <span class="module-index" aria-hidden="true">${module.number}</span>
                  <div>
                    <p class="eyebrow">${module.label}</p>
                    <h2>${module.title}</h2>
                    <p>${module.description}</p>
                  </div>
                </div>
                <div class="lesson-list">
                  ${moduleLessons.map((lesson) => {
                    const doneLesson = isDone(lesson.id);
                    return `
                      <a class="lesson-row${doneLesson ? ' is-done' : ''}" href="#/lesson/${lesson.id}">
                        <span class="lesson-status" aria-hidden="true">${doneLesson ? icon('check') : String(lesson.number).padStart(2, '0')}</span>
                        <div class="lesson-row-main">
                          <h3>${lesson.title}${doneLesson ? ' <span class="sr-only">(completed)</span>' : ''}</h3>
                          <p>${lesson.summary}</p>
                        </div>
                        <span class="lesson-time">${icon('clock')} ${lesson.minutes} min</span>
                        <span class="lesson-arrow" aria-hidden="true">${icon('arrow')}</span>
                      </a>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}

          <div class="learn-tip">
            ${icon('bulb')}
            <p><strong>Study tip:</strong> After each lesson, close the page and explain the main idea out loud in one minute. If you get stuck, reopen the lesson. That small act of recall does more than rereading.</p>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- Lesson ---------- */

  function renderLesson(lessonId) {
    const main = qs('#main');
    const lesson = lessons.find((item) => item.id === lessonId);
    if (!lesson) return;

    const module = getModule(lesson.module);
    const lessonIndex = lessons.findIndex((item) => item.id === lesson.id);
    const nextLesson = lessons[lessonIndex + 1];
    const done = isDone(lesson.id);
    const selected = lessonView.selected;
    const check = lesson.check;
    const answered = selected !== null;
    const isCorrect = selected === check.answer;

    const compareHtml = (items) => `
      <div class="compare-grid">
        ${items.map((item) => `
          <div class="compare-card is-${item.tone}">
            <span class="compare-label">${item.label}</span>
            <p>${item.text}</p>
          </div>
        `).join('')}
      </div>
    `;

    const sectionsHtml = lesson.sections.map((section, index) => `
      <section class="lesson-section">
        <h2>${section.heading}</h2>
        ${(section.paragraphs || []).map((paragraph) => `<p>${paragraph}</p>`).join('')}
        ${section.bullets ? `<ul class="lesson-bullets">${section.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}</ul>` : ''}
        ${section.compare ? compareHtml(section.compare) : ''}
        ${section.callout ? `
          <div class="callout">
            <span class="callout-icon" aria-hidden="true">${icon('spark')}</span>
            <div>
              <strong>${section.callout.label}</strong>
              <p>${section.callout.text}</p>
            </div>
          </div>
        ` : ''}
      </section>
    `).join('');

    const optionsHtml = check.options.map((option, index) => {
      let classes = 'check-option';
      if (answered) {
        if (index === check.answer) classes += ' is-correct';
        else if (index === selected) classes += ' is-wrong';
        else classes += ' is-dim';
      }
      return `
        <button type="button" class="${classes}" data-check-option="${index}" ${answered ? 'disabled' : ''}>
          <span class="option-letter" aria-hidden="true">${'ABCD'[index]}</span>
          <span>${option}</span>
        </button>
      `;
    }).join('');

    const nextHref = nextLesson ? `#/lesson/${nextLesson.id}` : '#/quiz';
    const nextKicker = nextLesson ? 'Next lesson' : 'Keep going';
    const nextTitle = nextLesson ? nextLesson.title : 'Test yourself with the quiz';

    main.innerHTML = `
      <section class="lesson-hero">
        <div class="container">
          <a class="back-link" href="#/learn">${icon('arrowLeft')} All lessons</a>
          <div class="lesson-meta">
            <span class="tag tag-mint">${module.label}</span>
            <span class="meta-item">Lesson ${lesson.number} of ${lessons.length}</span>
            <span class="meta-item">${icon('clock')} ${lesson.minutes} min read</span>
          </div>
          <h1>${lesson.title}</h1>
          <p class="lesson-dek">${lesson.summary}</p>
        </div>
      </section>

      <section class="lesson-wrap">
        <div class="container lesson-layout">
          <article class="lesson-article">
            ${sectionsHtml}

            <div class="takeaways">
              <h2>Key takeaways</h2>
              <ul>
                ${lesson.takeaways.map((takeaway) => `<li>${icon('check')}<span>${takeaway}</span></li>`).join('')}
              </ul>
            </div>

            <div class="quick-check" id="quick-check">
              <p class="eyebrow">Quick check</p>
              <h2>Did that stick?</h2>
              <p class="quick-question">${check.question}</p>
              <div class="check-options" role="group" aria-label="Quick check options">
                ${optionsHtml}
              </div>
              ${answered ? `
                <div class="quick-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}" tabindex="-1">
                  <strong>${isCorrect ? 'Correct.' : 'Not quite.'}</strong>
                  ${check.explain}
                </div>
              ` : ''}
            </div>
          </article>

          <aside class="lesson-aside">
            <div class="aside-card">
              <p class="eyebrow">In this lesson</p>
              <ol class="lesson-toc">
                ${lesson.sections.map((section) => `<li><span>${section.heading}</span></li>`).join('')}
              </ol>
              <div class="aside-divider"></div>
              <button type="button" class="btn btn-full js-complete-btn ${done ? 'btn-soft' : 'btn-primary'}" data-action="toggle-complete" data-lesson-id="${lesson.id}">
                ${done ? `${icon('check')} Completed — undo` : 'Mark as complete'}
              </button>
              <p class="aside-note">${done ? 'Nice work. Your progress is saved in this browser.' : 'Completed lessons are saved in this browser. No account needed.'}</p>
            </div>
          </aside>
        </div>
      </section>

      <div class="lesson-next-wrap">
        <div class="container">
          <a class="lesson-next" href="${nextHref}">
            <div>
              <p class="eyebrow">${nextKicker}</p>
              <h2>${nextTitle}</h2>
            </div>
            <span class="next-circle" aria-hidden="true">${icon('arrow')}</span>
          </a>
        </div>
      </div>
    `;
  }

  /* ---------- Quiz ---------- */

  function quizResultMessage(score, total) {
    if (score === total) {
      return {
        title: 'Sharp work. You have the basics.',
        text: 'You got every question right. Try the Study Toolkit next, or help a classmate learn the same ideas.'
      };
    }
    if (score >= total - 2) {
      return {
        title: 'Solid start. A little review will lock it in.',
        text: 'You have the core ideas. Look at the questions you missed, then retry when you are ready.'
      };
    }
    return {
      title: 'Good effort. The lessons will help.',
      text: 'Every missed question points to a short lesson. Read the ones you need, then come back for another try.'
    };
  }

  function quizIntroHtml() {
    const total = quizQuestions.length;
    const best = progress.best;
    return `
      <div class="quiz-card">
        <div class="quiz-intro">
          <div class="quiz-badge" aria-hidden="true">
            <span class="quiz-badge-num">${total}</span>
            <span class="quiz-badge-label">questions</span>
          </div>
          <div class="quiz-intro-copy">
            <p class="eyebrow">AI starter quiz</p>
            <h2>Ready to check what you know?</h2>
            <p>One question for each lesson. You get feedback straight away, so a wrong answer is part of the learning.</p>
            <ul class="quiz-points">
              <li>${icon('check')} <span>6 questions, one per lesson</span></li>
              <li>${icon('check')} <span>An explanation after every answer</span></li>
              <li>${icon('check')} <span>Your best score is saved in this browser</span></li>
            </ul>
            <button type="button" class="btn btn-primary" data-quiz="start">Start quiz ${icon('arrow')}</button>
            <p class="quiz-best">${best !== null ? `Your best score so far: ${best} out of ${total}.` : 'Your first try sets your baseline.'}</p>
          </div>
        </div>
      </div>
    `;
  }

  function quizQuestionHtml() {
    const total = quizQuestions.length;
    const question = quizQuestions[quiz.index];
    const selected = quiz.selected;
    const answered = selected !== null;
    const percent = Math.round((quiz.index / total) * 100);
    const isLast = quiz.index === total - 1;

    const options = question.options.map((option, index) => {
      let classes = 'quiz-option';
      let mark = '';
      if (answered) {
        if (index === question.answer) {
          classes += ' is-correct';
          mark = icon('check');
        } else if (index === selected) {
          classes += ' is-wrong';
          mark = icon('x');
        } else {
          classes += ' is-muted';
        }
      }
      return `
        <button type="button" class="${classes}" data-quiz-option="${index}" ${answered ? 'disabled' : ''}>
          <span class="option-letter" aria-hidden="true">${'ABCD'[index]}</span>
          <span class="option-text">${option}</span>
          <span class="option-mark" aria-hidden="true">${mark}</span>
        </button>
      `;
    }).join('');

    const correct = selected === question.answer;

    return `
      <div class="quiz-card">
        <div class="quiz-top">
          <p class="eyebrow">Question ${quiz.index + 1} of ${total}</p>
          <span class="quiz-live">${quiz.index} answered</span>
        </div>
        <div class="quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${quiz.index}">
          <span style="width: ${percent}%"></span>
        </div>
        <h2 class="quiz-question" tabindex="-1">${question.question}</h2>
        <div class="quiz-options" role="group" aria-label="Answer options">
          ${options}
        </div>
        ${answered ? `
          <div class="quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}" tabindex="-1">
            <strong>${correct ? 'Correct.' : 'Not quite.'}</strong>
            <p>${question.explanation}</p>
          </div>
        ` : ''}
        <div class="quiz-actions">
          ${answered
            ? `<button type="button" class="btn btn-dark" data-quiz="next">${isLast ? 'See my result' : 'Next question'} ${icon('arrow')}</button>`
            : '<p class="quiz-hint">Choose the best answer.</p>'}
        </div>
      </div>
    `;
  }

  function quizResultHtml() {
    const total = quizQuestions.length;
    const score = quiz.answers.reduce((sum, answer, index) => sum + (answer === quizQuestions[index].answer ? 1 : 0), 0);
    const percent = Math.round((score / total) * 100);
    const message = quizResultMessage(score, total);

    const review = quizQuestions.map((question, index) => {
      const picked = quiz.answers[index];
      const correct = picked === question.answer;
      return `
        <div class="review-item">
          <span class="review-mark ${correct ? 'is-correct' : 'is-wrong'}" aria-hidden="true">${icon(correct ? 'check' : 'x')}</span>
          <div>
            <p class="review-q">${index + 1}. ${question.question}</p>
            <p class="review-a">
              ${correct
                ? `<strong>Your answer: ${question.options[picked]}</strong>`
                : `Your answer: ${picked !== null ? question.options[picked] : 'No answer'}<br><strong>Correct answer: ${question.options[question.answer]}</strong>`}
            </p>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="quiz-card quiz-result">
        <div class="result-ring" style="--score: ${percent}" role="img" aria-label="Score: ${score} out of ${total}">
          <div class="result-ring-inner"><strong>${score}</strong><span>/ ${total}</span></div>
        </div>
        <p class="eyebrow" style="justify-content:center;">Quiz complete</p>
        <h2 tabindex="-1">${message.title}</h2>
        <p>${message.text}</p>
        <div class="result-actions">
          <button type="button" class="btn btn-primary" data-quiz="retry">${icon('refresh')} Try again</button>
          <a class="btn btn-outline" href="#/learn">Review lessons</a>
          <a class="btn btn-outline" href="#/toolkit">Open study toolkit</a>
        </div>
        <div class="result-review">
          <h3>Your answers</h3>
          ${review}
        </div>
      </div>
    `;
  }

  function renderQuiz() {
    const main = qs('#main');
    main.innerHTML = `
      <section class="page-head">
        <div class="container">
          <p class="eyebrow">Quiz</p>
          <h1>Six questions. <em>No pressure.</em></h1>
          <p class="page-lead">Check what you remember about AI, prompts, and checking facts. Each answer comes with a short explanation.</p>
        </div>
      </section>
      <section class="quiz-wrap">
        <div class="container">
          <div class="quiz-shell" id="quiz-shell"></div>
        </div>
      </section>
    `;
    renderQuizStage();
  }

  function renderQuizStage() {
    const shell = qs('#quiz-shell');
    if (!shell) return;
    if (!quiz.started) shell.innerHTML = quizIntroHtml();
    else if (quiz.finished) shell.innerHTML = quizResultHtml();
    else shell.innerHTML = quizQuestionHtml();
  }

  function scrollToQuizTop() {
    const shell = qs('#quiz-shell');
    if (!shell) return;
    shell.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function focusQuiz(selector) {
    const target = qs(`#quiz-shell ${selector}`);
    if (target) target.focus({ preventScroll: true });
  }

  function handleQuizAction(action) {
    if (action === 'start') {
      quiz = createQuizState();
      quiz.started = true;
      renderQuizStage();
      scrollToQuizTop();
      focusQuiz('.quiz-question');
      return;
    }

    if (action === 'next') {
      if (quiz.selected === null || quiz.finished) return;
      if (quiz.index < quizQuestions.length - 1) {
        quiz.index += 1;
        quiz.selected = quiz.answers[quiz.index];
        renderQuizStage();
        scrollToQuizTop();
        focusQuiz('.quiz-question');
      } else {
        quiz.finished = true;
        const score = quiz.answers.reduce((sum, answer, index) => sum + (answer === quizQuestions[index].answer ? 1 : 0), 0);
        if (progress.best === null || score > progress.best) {
          progress.best = score;
          saveProgress();
        }
        renderQuizStage();
        scrollToQuizTop();
        focusQuiz('.quiz-result h2');
      }
      return;
    }

    if (action === 'retry') {
      quiz = createQuizState();
      quiz.started = true;
      renderQuizStage();
      scrollToQuizTop();
      focusQuiz('.quiz-question');
    }
  }

  /* ---------- Toolkit: prompt builder ---------- */

  function buildPrompt() {
    const topic = promptState.topic.trim().replace(/[.!?]+$/, '');
    if (!topic) return '';
    const level = promptState.level.toLowerCase();
    const template = promptTemplates[promptState.taskId];
    return template ? template(topic, level) : '';
  }

  function updatePromptUI() {
    const out = qs('#prompt-output');
    if (!out) return;
    const text = buildPrompt();
    out.value = text;
    const copyBtn = qs('#copy-prompt');
    if (copyBtn) copyBtn.disabled = !text;

    qsa('[data-level]').forEach((btn) => {
      const active = btn.dataset.level === promptState.level;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    qsa('[data-task]').forEach((btn) => {
      const active = btn.dataset.task === promptState.taskId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  async function copyPrompt() {
    const out = qs('#prompt-output');
    if (!out || !out.value.trim()) return;
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(out.value);
        copied = true;
      } catch (error) {
        copied = false;
      }
    }

    if (!copied) {
      out.focus();
      out.select();
      out.setSelectionRange(0, out.value.length);
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }
    }

    if (copied) showToast('Prompt copied. Paste it into your AI tool.');
    else showToast('Could not copy automatically. Select the text and copy it.');
  }

  /* ---------- Toolkit: flashcards ---------- */

  function renderDeck() {
    const stage = qs('#flashcard-stage');
    if (!stage) return;
    const total = deck.order.length;
    const card = flashcards[deck.order[deck.index]];
    const masteredCount = progress.mastered.length;
    const cardMastered = isMastered(card.id);
    const ariaLabel = deck.flipped
      ? `Flashcard ${deck.index + 1} of ${total}: ${card.term}. Meaning shown. Tap to hide the meaning.`
      : `Flashcard ${deck.index + 1} of ${total}: ${card.term}. Tap to reveal the meaning.`;

    const dots = deck.order.map((cardIndex, position) => {
      const item = flashcards[cardIndex];
      const classes = ['deck-dot'];
      if (isMastered(item.id)) classes.push('is-mastered');
      if (position === deck.index) classes.push('is-current');
      return `<span class="${classes.join(' ')}"></span>`;
    }).join('');

    stage.innerHTML = `
      <div class="flashcard-top">
        <span>Card ${deck.index + 1} of ${total}</span>
        <span>${masteredCount} of ${total} mastered</span>
      </div>
      <button type="button" class="flashcard${deck.flipped ? ' is-flipped' : ''}" id="flashcard" aria-label="${escapeHtml(ariaLabel)}" aria-pressed="${deck.flipped}">
        <span class="flashcard-inner">
          <span class="flashcard-face flashcard-front">
            <span class="flashcard-kicker">${cardMastered ? 'Term · Got it' : 'Term'}</span>
            <strong class="flashcard-term">${card.term}</strong>
            <span class="flip-hint">${icon('refresh')} Tap to reveal the meaning</span>
          </span>
          <span class="flashcard-face flashcard-back">
            <span class="flashcard-kicker">Meaning</span>
            <span class="flashcard-def">${card.definition}</span>
            <span class="flip-hint">${icon('refresh')} Tap to go back</span>
          </span>
        </span>
      </button>
      <div class="flashcard-controls">
        <button type="button" class="icon-btn" data-deck="prev" aria-label="Previous flashcard">${icon('arrowLeft')}</button>
        <button type="button" class="btn btn-outline btn-small" data-deck="shuffle">${icon('shuffle')} Shuffle</button>
        <button type="button" class="icon-btn" data-deck="next" aria-label="Next flashcard">${icon('arrow')}</button>
      </div>
      <div class="flashcard-mastery">
        <button type="button" class="btn btn-soft btn-small" data-master="again">Still learning</button>
        <button type="button" class="btn btn-primary btn-small" data-master="got">${icon('check')} Got it</button>
      </div>
      <div class="deck-dots" aria-hidden="true">${dots}</div>
    `;
  }

  function advanceDeck(delta) {
    deck.index = (deck.index + delta + deck.order.length) % deck.order.length;
    deck.flipped = false;
    renderDeck();
    focusFlashcard();
  }

  function focusFlashcard() {
    const card = qs('#flashcard');
    if (card) card.focus({ preventScroll: true });
  }

  function handleDeckAction(action) {
    if (action === 'prev') {
      advanceDeck(-1);
      return;
    }
    if (action === 'next') {
      advanceDeck(1);
      return;
    }
    if (action === 'shuffle') {
      deck = createDeck('shuffle');
      renderDeck();
      focusFlashcard();
      showToast('Deck shuffled.');
    }
  }

  function markCard(mode) {
    const card = flashcards[deck.order[deck.index]];
    if (!card) return;
    const wasComplete = progress.mastered.length === flashcards.length;

    if (mode === 'got') {
      if (!isMastered(card.id)) progress.mastered = [...progress.mastered, card.id];
    } else {
      progress.mastered = progress.mastered.filter((id) => id !== card.id);
    }
    saveProgress();

    const nowComplete = progress.mastered.length === flashcards.length;
    if (!wasComplete && nowComplete) showToast('Deck complete. All 12 terms marked as got it.');

    deck.index = (deck.index + 1) % deck.order.length;
    deck.flipped = false;
    renderDeck();
    focusFlashcard();
  }

  /* ---------- Toolkit view ---------- */

  function renderToolkit() {
    const main = qs('#main');

    main.innerHTML = `
      <section class="page-head">
        <div class="container">
          <p class="eyebrow">Study toolkit</p>
          <h1>Tools for your <em>next study session.</em></h1>
          <p class="page-lead">Build a clear prompt for any AI assistant, and revise the key words with a deck of flashcards.</p>
        </div>
      </section>

      <section class="toolkit-wrap">
        <div class="container toolkit-layout">
          <article class="tool-card prompt-tool">
            <div class="tool-head">
              <span class="tool-icon" aria-hidden="true">${icon('sparkles')}</span>
              <div>
                <p class="eyebrow">Prompt builder</p>
                <h2>Write a study prompt that works</h2>
                <p>Pick a task and a level. Your prompt updates as you type. Copy it into any AI assistant.</p>
              </div>
            </div>

            <div class="prompt-form">
              <div class="form-row">
                <div class="field">
                  <label for="prompt-topic">What are you studying?</label>
                  <input class="topic-input" id="prompt-topic" type="text" placeholder="e.g. photosynthesis" maxlength="80" autocomplete="off" value="${escapeHtml(promptState.topic)}">
                </div>
                <fieldset class="field">
                  <legend>Your level</legend>
                  <div class="segmented" id="level-options">
                    ${promptLevels.map((level) => `
                      <button type="button" data-level="${level}" aria-pressed="false">${level}</button>
                    `).join('')}
                  </div>
                </fieldset>
              </div>

              <fieldset class="field">
                <legend>What should the AI do?</legend>
                <div class="task-grid">
                  ${promptTasks.map((task) => `
                    <button type="button" class="task-btn" data-task="${task.id}" aria-pressed="false">
                      ${icon(task.icon)}
                      <span class="task-text">
                        <strong>${task.label}</strong>
                        <span>${task.hint}</span>
                      </span>
                    </button>
                  `).join('')}
                </div>
              </fieldset>
            </div>

            <div class="prompt-output-wrap">
              <div class="prompt-output-head">
                <label for="prompt-output">Your prompt</label>
                <button type="button" class="btn btn-small btn-outline" id="copy-prompt" disabled>${icon('copy')} Copy prompt</button>
              </div>
              <textarea class="prompt-output" id="prompt-output" rows="11" readonly spellcheck="false" aria-live="polite" placeholder="Type a topic above and your prompt will appear here."></textarea>
            </div>
            <p class="form-note">${icon('shield')} <span>Keep private details out. Never paste names, addresses, passwords, or another person’s personal information. Check important facts after the AI answers.</span></p>
          </article>

          <article class="tool-card flashcard-tool">
            <div class="tool-head">
              <span class="tool-icon tool-icon-coral" aria-hidden="true">${icon('cards')}</span>
              <div>
                <p class="eyebrow">Flashcards</p>
                <h2>12 terms worth knowing</h2>
                <p>Tap a card to flip it. Be honest: mark the ones you can explain without looking.</p>
              </div>
            </div>
            <div id="flashcard-stage"></div>
          </article>
        </div>
      </section>
    `;

    updatePromptUI();
    renderDeck();
  }

  /* ---------- Auth views ---------- */

  function renderAuthShell(title, subtitle, body) {
    const main = qs('#main');
    main.innerHTML = `
      <section class="page-head">
        <div class="container">
          <p class="eyebrow">Account</p>
          <h1>${title}</h1>
          <p class="page-lead">${subtitle}</p>
        </div>
      </section>
      <section class="auth-wrap">
        <div class="container">
          <div class="auth-card">${body}</div>
        </div>
      </section>
    `;
  }

  function renderLogin() {
    if (currentUser) {
      window.location.hash = '#/account';
      return;
    }
    if (!isFirebaseConfigured()) {
      renderAuthShell('Sign in', 'Login is not set up yet.', `
        <p class="auth-note">Firebase is not configured. Add your Firebase config to <code>firebase-config.js</code>, then reload. See the setup steps in <code>FIREBASE_SETUP.md</code>.</p>
        <p class="auth-links"><a href="#/home">Back home</a></p>
      `);
      return;
    }
    renderAuthShell('Sign in', 'Use your email and password to continue.', `
      <form id="login-form" class="auth-form" novalidate>
        <div class="field">
          <label for="login-email">Email</label>
          <input id="login-email" type="email" autocomplete="email" required>
        </div>
        <div class="field">
          <label for="login-password">Password</label>
          <input id="login-password" type="password" autocomplete="current-password" required>
        </div>
        <p class="auth-error" id="login-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-full">Sign in ${icon('arrow')}</button>
      </form>
      <p class="auth-links">No account yet? <a href="#/signup">Create one</a></p>
    `);
  }

  function renderSignup() {
    if (currentUser) {
      window.location.hash = '#/account';
      return;
    }
    if (!isFirebaseConfigured()) {
      renderAuthShell('Create account', 'Login is not set up yet.', `
        <p class="auth-note">Firebase is not configured. Add your Firebase config to <code>firebase-config.js</code>, then reload. See the setup steps in <code>FIREBASE_SETUP.md</code>.</p>
        <p class="auth-links"><a href="#/home">Back home</a></p>
      `);
      return;
    }
    renderAuthShell('Create account', 'Use an email and a password (at least 6 characters).', `
      <form id="signup-form" class="auth-form" novalidate>
        <div class="field">
          <label for="signup-email">Email</label>
          <input id="signup-email" type="email" autocomplete="email" required>
        </div>
        <div class="field">
          <label for="signup-password">Password</label>
          <input id="signup-password" type="password" autocomplete="new-password" required minlength="6">
        </div>
        <p class="auth-error" id="signup-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-full">Create account ${icon('arrow')}</button>
      </form>
      <p class="auth-links">Already have an account? <a href="#/login">Sign in</a></p>
    `);
  }

  function renderAccount() {
    if (!currentUser) {
      window.location.hash = '#/login';
      return;
    }
    renderAuthShell('Your account', 'You are signed in.', `
      <div class="account-info">
        <p><strong>Email:</strong> ${escapeHtml(currentUser.email || '')}</p>
        <p class="auth-note">Your lesson progress is saved in this browser. Signing in keeps your identity; progress sync across devices is not enabled yet.</p>
      </div>
      <button type="button" class="btn btn-dark btn-full" id="logout-btn">Sign out</button>
      <p class="auth-links"><a href="#/home">Back home</a></p>
    `);
  }

  /* ---------- Event handling ---------- */

  function handleMainClick(event) {
    const target = event.target;

    const quizBtn = target.closest('[data-quiz]');
    if (quizBtn) {
      handleQuizAction(quizBtn.dataset.quiz);
      return;
    }

    const quizOption = target.closest('[data-quiz-option]');
    if (quizOption) {
      if (!quiz.started || quiz.finished || quiz.selected !== null) return;
      const index = Number(quizOption.dataset.quizOption);
      if (!Number.isInteger(index)) return;
      quiz.selected = index;
      quiz.answers[quiz.index] = index;
      renderQuizStage();
      const feedback = qs('#quiz-shell .quiz-feedback');
      if (feedback) feedback.focus();
      return;
    }

    const checkOption = target.closest('[data-check-option]');
    if (checkOption) {
      if (lessonView.selected !== null) return;
      const index = Number(checkOption.dataset.checkOption);
      if (!Number.isInteger(index)) return;
      lessonView.selected = index;
      renderRoute();
      const feedback = qs('.quick-feedback');
      if (feedback) feedback.focus({ preventScroll: true });
      return;
    }

    const toggle = target.closest('[data-action="toggle-complete"]');
    if (toggle) {
      const lessonId = toggle.dataset.lessonId;
      if (!lessonId) return;
      if (isDone(lessonId)) {
        progress.completed = progress.completed.filter((id) => id !== lessonId);
        showToast('Lesson marked as not complete.');
      } else {
        progress.completed = [...new Set([...progress.completed, lessonId])];
        showToast('Lesson complete. Nice work.');
      }
      saveProgress();
      renderRoute();
      const newButton = qs('.js-complete-btn');
      if (newButton) newButton.focus({ preventScroll: true });
      return;
    }

    const levelBtn = target.closest('[data-level]');
    if (levelBtn) {
      promptState.level = levelBtn.dataset.level;
      updatePromptUI();
      return;
    }

    const taskBtn = target.closest('[data-task]');
    if (taskBtn) {
      promptState.taskId = taskBtn.dataset.task;
      updatePromptUI();
      return;
    }

    if (target.closest('#copy-prompt')) {
      copyPrompt();
      return;
    }

    if (target.closest('#logout-btn')) {
      if (firebaseAuth) {
        firebaseAuth.signOut().then(() => {
          showToast('Signed out.');
          window.location.hash = '#/home';
        }).catch(() => showToast('Could not sign out.'));
      }
      return;
    }

    if (target.closest('#flashcard')) {
      deck.flipped = !deck.flipped;
      renderDeck();
      focusFlashcard();
      return;
    }

    const deckBtn = target.closest('[data-deck]');
    if (deckBtn) {
      handleDeckAction(deckBtn.dataset.deck);
      return;
    }

    const masterBtn = target.closest('[data-master]');
    if (masterBtn) {
      markCard(masterBtn.dataset.master);
    }
  }

  function setAuthError(id, message) {
    const el = qs(id);
    if (el) el.textContent = message || '';
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    if (!firebaseAuth) return;
    const email = qs('#login-email').value.trim();
    const password = qs('#login-password').value;
    setAuthError('#login-error', '');
    try {
      await firebaseAuth.signInWithEmailAndPassword(email, password);
      showToast('Signed in.');
      window.location.hash = '#/account';
    } catch (error) {
      setAuthError('#login-error', friendlyAuthError(error));
    }
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();
    if (!firebaseAuth) return;
    const email = qs('#signup-email').value.trim();
    const password = qs('#signup-password').value;
    setAuthError('#signup-error', '');
    try {
      await firebaseAuth.createUserWithEmailAndPassword(email, password);
      showToast('Account created.');
      window.location.hash = '#/account';
    } catch (error) {
      setAuthError('#signup-error', friendlyAuthError(error));
    }
  }

  function friendlyAuthError(error) {
    const code = error && error.code ? error.code : '';
    const map = {
      'auth/invalid-email': 'That email looks wrong.',
      'auth/user-disabled': 'This account is disabled.',
      'auth/user-not-found': 'No account found with that email.',
      'auth/wrong-password': 'Wrong password.',
      'auth/invalid-credential': 'Wrong email or password.',
      'auth/email-already-in-use': 'That email is already in use.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/too-many-requests': 'Too many tries. Wait a moment and try again.',
      'auth/network-request-failed': 'Network problem. Check your connection.'
    };
    return map[code] || (error && error.message ? error.message : 'Something went wrong.');
  }

  function handleMainSubmit(event) {
    if (event.target && event.target.id === 'login-form') {
      handleLoginSubmit(event);
      return;
    }
    if (event.target && event.target.id === 'signup-form') {
      handleSignupSubmit(event);
      return;
    }
  }

  function handleMainInput(event) {
    if (event.target && event.target.id === 'prompt-topic') {
      promptState.topic = event.target.value;
      updatePromptUI();
    }
  }

  function init() {
    const header = qs('#site-header');
    const toggle = qs('#menu-toggle');
    const main = qs('#main');

    if (toggle) toggle.addEventListener('click', toggleMenu);

    qsa('.main-nav a').forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('click', (event) => {
      if (!event.target.closest('#site-header')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('hashchange', () => {
      closeMenu();
      renderRoute({ scroll: true });
      if (main) main.focus({ preventScroll: true });
    });

    window.addEventListener('scroll', () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });

    main.addEventListener('click', handleMainClick);
    main.addEventListener('input', handleMainInput);
    main.addEventListener('submit', handleMainSubmit);

    const skipLink = qs('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', (event) => {
        event.preventDefault();
        main.focus();
        main.scrollIntoView({ block: 'start' });
      });
    }

    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);

    initFirebase();
    updateHeaderAuth();
    renderRoute();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
