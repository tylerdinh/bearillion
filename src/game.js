/**
 * @fileoverview Bearillion controller: round flow, HUD, results and saved
 * progress.
 */

import {isMuted, setMuted, sfx} from './audio.js';
import {
  ANSWER_MS, BANDS, HOT_MS, MAX_ANSWER_LENGTH, METRES_PER_POINT, MISS,
  PREVIEW_MS, ROUNDS_PER_DAY, TIERS, TIER_BY_ID, ZONES,
} from './config.js';
import {
  dateOfDay, dayNumberOf, localDate, msUntilNextDay, promptsForDay,
  randomPrompts,
} from './daily.js';
import {Forest} from './forest.js';
import {Matcher} from './match.js';

const STORE_KEY = 'bearillion:v1';
const $ = (id) => document.getElementById(id);

const el = {
  hud: $('hud'), hudDepth: $('hud-depth'), hudScore: $('hud-score'),
  hudRound: $('hud-round'), segments: $('hud-segments'),
  card: $('prompt-card'), cardRound: $('card-round'), cardPrompt: $('card-prompt'),
  cardHint: $('card-hint'), preview: $('preview-pill'),
  dock: $('dock'), input: $('answer'), message: $('dock-message'),
  timerText: $('timer-text'), timerFill: $('timer-fill'), fuse: $('fuse-fill'),
  feedback: $('feedback'), fbTier: $('fb-tier'), fbPoints: $('fb-points'),
  fbAnswer: $('fb-answer'), fbQuip: $('fb-quip'), next: $('next-btn'),
  intro: $('intro'), introDay: $('intro-day'), introMeta: $('intro-meta'),
  introActions: $('intro-actions'), tierTable: $('tier-table'),
  results: $('results'), resultsBody: $('results-body'),
  menu: $('menu'), menuBtn: $('menu-btn'), muteBtn: $('mute-btn'),
  archiveList: $('archive-list'), zoneToast: $('zone-toast'),
  landmark: $('landmark'), toast: $('toast'),
};

/** Saved progress. */
const store = {
  data: {days: {}, archive: {}, muted: false},

  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) this.data = {...this.data, ...JSON.parse(raw)};
    } catch (e) {
      // Private mode or corrupt data: play without saving.
    }
  },

  save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.data));
    } catch (e) {
      // Storage full or blocked; progress just won't persist.
    }
  },
};

const state = {
  pack: null,
  mode: 'daily',
  dayNumber: 1,
  prompts: [],
  matchers: [],
  round: 0,
  score: 0,
  depth: 0,
  log: [],
  phase: 'idle',
  deadline: 0,
  timerRaf: 0,
  previewTimer: 0,
  suggestion: null,
  zoneIndex: 0,
  seenLandmarks: new Set(),
};

let forest;

/**
 * @param {number} n
 * @return {string}
 */
const fmt = (n) => Math.round(n).toLocaleString('en-US');

/**
 * @param {!Array<T>} list
 * @return {T}
 * @template T
 */
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * Escapes text for safe use inside innerHTML.
 * @param {string} text
 * @return {string}
 */
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;'})[c]);
}

/** @return {number} Today's day number in St. Louis. */
function today() {
  return dayNumberOf(localDate(new Date()));
}

/**
 * @param {string} text
 * @param {number=} ms
 */
function toast(text, ms = 1800) {
  el.toast.textContent = text;
  el.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.toast.classList.remove('show'), ms);
}

/**
 * Days in a row with a finished daily walk, ending today or yesterday.
 * @return {number}
 */
function streak() {
  let day = today();
  if (!store.data.days[day]) day--;
  let count = 0;
  while (store.data.days[day]) {
    count++;
    day--;
  }
  return count;
}

/** @return {{played: number, average: number, best: number}} */
function logbook() {
  const scores = Object.values(store.data.days).map((d) => d.score);
  const played = scores.length;
  return {
    played,
    average: played ? scores.reduce((a, b) => a + b, 0) / played : 0,
    best: played ? Math.max(...scores) : 0,
  };
}

/**
 * @param {number} score
 * @return {!Object}
 */
function bandFor(score) {
  return BANDS.find((b) => score >= b.min);
}

/**
 * @param {number} depth
 * @return {number}
 */
function zoneIndexAt(depth) {
  let i = 0;
  while (i < ZONES.length - 1 && depth >= ZONES[i + 1].from) i++;
  return i;
}

/* ---------- HUD ---------- */

function renderSegments() {
  el.segments.innerHTML = '';
  for (let i = 0; i < state.prompts.length; i++) {
    const seg = document.createElement('div');
    seg.className = 'segment';
    const entry = state.log[i];
    if (entry) {
      seg.style.background = TIER_BY_ID[entry.tier].color;
    } else if (i === state.round) {
      seg.classList.add('current');
    }
    el.segments.appendChild(seg);
  }
}

function renderHud() {
  el.hudScore.textContent = fmt(state.score);
  el.hudRound.textContent = `Prompt ${state.round + 1} of ${state.prompts.length}`;
  renderSegments();
}

/** @param {number} depth */
function onDepth(depth) {
  if (state.phase === 'home') return;
  el.hudDepth.textContent = `${fmt(depth)} m`;
  const zi = zoneIndexAt(depth);
  if (zi > state.zoneIndex) {
    state.zoneIndex = zi;
    showZone(ZONES[zi].name);
  }
  for (const lm of state.pack.landmarks || []) {
    if (depth >= lm.depth && !state.seenLandmarks.has(lm.depth)) {
      state.seenLandmarks.add(lm.depth);
      showLandmark(lm.text);
    }
  }
}

/** @param {string} name */
function showZone(name) {
  el.zoneToast.innerHTML = `<small>Entering</small>${esc(name)}`;
  el.zoneToast.classList.remove('show');
  void el.zoneToast.offsetWidth;
  el.zoneToast.classList.add('show');
}

/** @param {string} text */
function showLandmark(text) {
  el.landmark.innerHTML = `<strong>Trail note</strong>${esc(text)}`;
  el.landmark.classList.add('show');
  clearTimeout(showLandmark.timer);
  showLandmark.timer = setTimeout(() => el.landmark.classList.remove('show'), 5200);
}

/* ---------- Run flow ---------- */

/**
 * Starts a seven-prompt walk.
 * @param {string} mode 'daily', 'wander' or 'archive'.
 * @param {number} dayNumber
 */
function beginRun(mode, dayNumber) {
  const pool = state.pack.prompts;
  const indices = mode === 'wander' ?
    randomPrompts(pool.length) :
    promptsForDay(dayNumber, pool.length);
  Object.assign(state, {
    mode, dayNumber, round: 0, score: 0, depth: 0, log: [], phase: 'idle',
    prompts: indices.map((i) => pool[i]), zoneIndex: 0, seenLandmarks: new Set(),
  });
  state.matchers = state.prompts.map((p) => new Matcher(p.answers));
  forest.resetRun();
  el.hudDepth.textContent = '0 m';
  closeOverlays();
  el.hud.hidden = false;
  sfx.begin();
  startRound(0);
}

function closeOverlays() {
  el.intro.hidden = true;
  el.results.hidden = true;
  closeMenu();
}

/** @param {number} index */
function startRound(index) {
  state.round = index;
  state.phase = 'preview';
  state.suggestion = null;
  const prompt = state.prompts[index];
  forest.clearMarkers();
  renderHud();

  el.feedback.hidden = true;
  el.dock.hidden = true;
  el.card.hidden = false;
  el.card.style.animation = 'none';
  void el.card.offsetWidth;
  el.card.style.animation = '';
  el.cardRound.textContent = `Prompt ${index + 1}`;
  el.cardPrompt.textContent = prompt.prompt;
  el.cardHint.textContent = prompt.hint || 'Any valid answer counts. Rarer ones walk deeper.';
  el.preview.hidden = false;

  const started = performance.now();
  const tickPreview = () => {
    const left = Math.ceil((PREVIEW_MS - (performance.now() - started)) / 1000);
    if (left <= 0) {
      openAnswering();
      return;
    }
    el.preview.textContent = `Clock starts in ${left}`;
    state.previewTimer = setTimeout(tickPreview, 100);
  };
  tickPreview();
}

function openAnswering() {
  state.phase = 'answering';
  el.preview.hidden = true;
  el.dock.hidden = false;
  el.dock.classList.remove('hot');
  el.input.value = '';
  el.message.textContent = '';
  el.input.focus({preventScroll: true});
  state.deadline = performance.now() + ANSWER_MS;
  let lastSecond = -1;
  const tick = () => {
    if (state.phase !== 'answering') return;
    const left = Math.max(0, state.deadline - performance.now());
    const frac = left / ANSWER_MS;
    const secs = Math.ceil(left / 1000);
    el.timerText.textContent = String(secs);
    el.timerFill.style.strokeDashoffset = String(119.4 * (1 - frac));
    el.fuse.style.transform = `scaleX(${frac})`;
    const hot = left <= HOT_MS;
    el.dock.classList.toggle('hot', hot);
    if (hot && secs !== lastSecond) sfx.tick();
    lastSecond = secs;
    if (left <= 0) {
      timeUp();
      return;
    }
    state.timerRaf = requestAnimationFrame(tick);
  };
  tick();
}

function submit() {
  if (state.phase !== 'answering') return;
  const typed = el.input.value.slice(0, MAX_ANSWER_LENGTH);
  const result = state.matchers[state.round].check(typed);
  if (result.kind === 'empty') return;
  if (result.kind === 'match') {
    finishRound(result.answer, typed);
    return;
  }
  if (result.kind === 'suggest') {
    state.suggestion = result.answer;
    el.input.value = result.answer.name;
    el.message.textContent = `Did you mean ${result.answer.name}? Press Enter to confirm.`;
    sfx.suggest();
    return;
  }
  el.message.textContent = pick([
    'Not on the trail map. Try another.',
    'The bear doesn’t recognize that one.',
    'No luck. Keep guessing.',
  ]);
  el.input.classList.remove('shake');
  void el.input.offsetWidth;
  el.input.classList.add('shake');
  forest.play('reject');
  sfx.reject();
}

function timeUp() {
  const result = state.matchers[state.round].check(el.input.value);
  finishRound(result.kind === 'match' ? result.answer : null, el.input.value);
}

/**
 * Scores the round and walks the bear.
 * @param {?Object} answer The matched answer, or null for a miss.
 * @param {string} typed
 */
async function finishRound(answer, typed) {
  state.phase = 'walking';
  cancelAnimationFrame(state.timerRaf);
  el.dock.hidden = true;
  el.input.blur();
  const tier = answer ? TIER_BY_ID[answer.tier] : MISS;
  state.log.push({
    promptId: state.prompts[state.round].id,
    tier: tier.id,
    answer: answer ? answer.name : '',
    typed: typed.trim(),
  });

  if (!answer) {
    forest.play('miss');
    sfx.miss();
    showFeedback(tier, null);
    return;
  }

  sfx.submit();
  const base = state.depth;
  forest.showMarkers(TIERS.map((t) => ({
    depth: base + t.pts * METRES_PER_POINT,
    label: t.name,
    sub: `+${t.pts}`,
    color: t.color,
    target: t.id === tier.id,
  })));
  await new Promise((r) => setTimeout(r, 750));
  state.depth = base + tier.pts * METRES_PER_POINT;
  await forest.walkTo(state.depth);
  state.score += tier.pts;
  forest.play(tier.id);
  if (tier.id === 'golden') sfx.golden();
  else sfx.land(tier.pts);
  showFeedback(tier, answer);
}

/**
 * @param {!Object} tier
 * @param {?Object} answer
 */
function showFeedback(tier, answer) {
  state.phase = 'feedback';
  renderHud();
  el.fbTier.textContent = `${tier.emoji} ${tier.name}`;
  el.fbTier.style.color = tier.color;
  el.fbPoints.textContent = answer ?
    `+${tier.pts} points, +${fmt(tier.pts * METRES_PER_POINT)} m` :
    'No steps this round';
  el.fbAnswer.textContent = answer ? answer.name : '';
  el.fbAnswer.hidden = !answer;
  el.fbQuip.textContent = pick(tier.quips);
  const last = state.round === state.prompts.length - 1;
  el.next.textContent = last ? 'Head home' : 'Keep walking';
  el.feedback.hidden = false;
  el.next.focus({preventScroll: true});
}

function next() {
  if (state.phase !== 'feedback') return;
  if (state.round < state.prompts.length - 1) {
    startRound(state.round + 1);
  } else {
    finishRun();
  }
}

async function finishRun() {
  state.phase = 'home';
  el.feedback.hidden = true;
  el.card.hidden = true;
  saveRun();
  sfx.home();
  const seconds = Math.min(8, 2.5 + state.depth / 1200);
  await forest.walkHome(seconds);
  showResults();
}

function saveRun() {
  const entry = {
    score: state.score,
    tiers: state.log.map((l) => l.tier),
    answers: state.log.map((l) => l.answer),
  };
  if (state.mode === 'daily' && !store.data.days[state.dayNumber]) {
    store.data.days[state.dayNumber] = entry;
  } else if (state.mode === 'archive' && !store.data.archive[state.dayNumber]) {
    store.data.archive[state.dayNumber] = entry;
  }
  store.save();
}

/* ---------- Results ---------- */

/** @return {string} */
function shareText() {
  const title = state.mode === 'wander' ? 'Bearillion (wander)' :
    state.mode === 'archive' ? `Bearillion #${state.dayNumber} (archive)` :
    `Bearillion #${state.dayNumber}`;
  const emojis = state.log.map((l) => TIER_BY_ID[l.tier].emoji).join('');
  const url = location.origin + location.pathname;
  return `${title}\n${state.score} points, ${fmt(state.depth)} m into Forest Park\n${emojis}\n${url}`;
}

async function copyResult() {
  try {
    await navigator.clipboard.writeText(shareText());
    toast('Copied to clipboard');
  } catch (e) {
    toast('Could not copy');
  }
}

async function shareResult() {
  if (navigator.share) {
    try {
      await navigator.share({text: shareText()});
    } catch (e) {
      // The user closed the share sheet.
    }
  } else {
    copyResult();
  }
}

function showResults() {
  state.phase = 'results';
  el.hud.hidden = true;
  const band = bandFor(state.score);
  const title = state.mode === 'wander' ? 'Wander complete' :
    state.mode === 'archive' ? `Archive walk #${state.dayNumber}` :
    `Walk #${state.dayNumber} complete`;
  const book = logbook();
  const emojis = state.log.map((l) => TIER_BY_ID[l.tier].emoji).join('');

  const logRows = state.log.map((l, i) => {
    const tier = TIER_BY_ID[l.tier];
    const said = l.answer || (l.typed ? `“${l.typed}” (not accepted)` : 'No answer');
    return `<div class="log-row">
      <span class="log-emoji">${tier.emoji}</span>
      <div><div class="log-prompt">${esc(state.prompts[i].prompt)}</div>
        <div class="log-answer">${esc(said)}</div></div>
      <span class="log-pts">+${tier.pts}</span></div>`;
  }).join('');

  const bands = [...BANDS].reverse().map((b, i, arr) => {
    const hi = i < arr.length - 1 ? arr[i + 1].min - 1 : 700;
    return `<div class="band${b === band ? ' mine' : ''}"><span>${esc(b.name)}</span>
      <span>${b.min} to ${hi}</span></div>`;
  }).join('');

  const reveals = state.prompts.map((p, i) => `
    <details class="reveal" data-index="${i}">
      <summary><span>${esc(p.prompt)}</span><span class="count">${p.answers.length} answers</span></summary>
      <div class="reveal-tools">
        <button type="button" class="chip on" data-tier="all">All</button>
        ${TIERS.slice().reverse().map((t) =>
    `<button type="button" class="chip" data-tier="${t.id}">${t.emoji} ${t.name}</button>`).join('')}
      </div>
      <input class="reveal-search" type="search" placeholder="Search answers" aria-label="Search answers">
      <div class="answers"></div>
    </details>`).join('');

  const daily = state.mode === 'daily';
  el.resultsBody.innerHTML = `
    <div class="result-head">
      <p class="eyebrow">${esc(title)}</p>
      <div class="result-score">${state.score}</div>
      <div class="result-depth">${fmt(state.depth)} m into Forest Park</div>
      <div class="result-band">${esc(band.name)}</div>
      <div class="result-emoji">${emojis}</div>
      <div class="share-row" style="justify-content:center">
        <button class="btn btn-primary" type="button" data-act="share">Share</button>
        <button class="btn" type="button" data-act="copy">Copy result</button>
      </div>
    </div>
    <h3 class="section-title">Trail log</h3>
    <div class="log">${logRows}</div>
    <h3 class="section-title">Where you landed</h3>
    <div class="bands">${bands}</div>
    <h3 class="section-title">Every accepted answer</h3>
    ${reveals}
    ${daily ? `<h3 class="section-title">Logbook</h3>
    <div class="stats">
      <div><b>${streak()}</b><span>Day streak</span></div>
      <div><b>${book.played}</b><span>Walks</span></div>
      <div><b>${Math.round(book.average)}</b><span>Average</span></div>
      <div><b>${book.best}</b><span>Best</span></div>
    </div>` : ''}
    <p class="countdown">Next walk in <b id="countdown"></b></p>
    <div class="share-row" style="justify-content:center">
      <button class="btn" type="button" data-act="wander">Keep wandering</button>
      <button class="btn btn-quiet" type="button" data-act="archive">Archive</button>
    </div>`;

  el.resultsBody.querySelectorAll('.reveal').forEach(wireReveal);
  el.results.hidden = false;
  el.results.scrollTop = 0;
  startCountdown();
}

/**
 * Fills one answer list and hooks up its tier filter and search.
 * @param {!HTMLDetailsElement} details
 */
function wireReveal(details) {
  const index = Number(details.dataset.index);
  const prompt = state.prompts[index];
  const mine = state.log[index] && state.log[index].answer;
  const list = details.querySelector('.answers');
  const search = details.querySelector('.reveal-search');
  const order = Object.fromEntries(TIERS.map((t, i) => [t.id, i]));
  const sorted = [...prompt.answers].sort((a, b) =>
    order[b.tier] - order[a.tier] || a.name.localeCompare(b.name));
  let tierFilter = 'all';

  const render = () => {
    const q = search.value.trim().toLowerCase();
    list.innerHTML = sorted
        .filter((a) => tierFilter === 'all' || a.tier === tierFilter)
        .filter((a) => !q || a.name.toLowerCase().includes(q) ||
          (a.aliases || []).some((al) => al.toLowerCase().includes(q)))
        .map((a) => {
          const t = TIER_BY_ID[a.tier];
          return `<div class="answer-item${a.name === mine ? ' yours' : ''}">
            <span>${esc(a.name)}</span><span class="t">${t.emoji} ${t.pts}</span></div>`;
        }).join('');
  };
  details.querySelector('.reveal-tools').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    tierFilter = chip.dataset.tier;
    details.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === chip));
    render();
  });
  search.addEventListener('input', render);
  render();
}

function startCountdown() {
  clearInterval(startCountdown.timer);
  const tick = () => {
    const node = document.getElementById('countdown');
    if (!node) return;
    const s = Math.floor(msUntilNextDay(new Date()) / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    node.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  tick();
  startCountdown.timer = setInterval(tick, 1000);
}

/* ---------- Intro and menu ---------- */

function showIntro() {
  state.phase = 'idle';
  const day = today();
  const done = store.data.days[day];
  const book = logbook();
  el.introDay.textContent = `Walk #${day}`;
  el.tierTable.innerHTML = TIERS.slice().reverse().map((t) =>
    `<span>${t.emoji}</span><span>${t.name}</span><span class="pts">${t.pts} pts</span>`).join('') +
    `<span>${MISS.emoji}</span><span>No valid answer</span><span class="pts">0 pts</span>`;
  el.introMeta.innerHTML = `
    <div><b>${streak()}</b>Day streak</div>
    <div><b>${book.played}</b>Walks</div>
    ${done ? `<div><b>${done.score}</b>Today</div>` : ''}`;
  el.introActions.innerHTML = done ?
    `<button class="btn btn-primary" type="button" data-act="review">See today’s walk</button>
     <button class="btn" type="button" data-act="wander">Wander</button>` :
    `<button class="btn btn-primary" type="button" data-act="begin">Begin today’s walk</button>
     <button class="btn btn-quiet" type="button" data-act="wander">Wander instead</button>`;
  el.intro.hidden = false;
  el.results.hidden = true;
  el.hud.hidden = true;
}

/** Rebuilds a finished daily walk from storage and shows its results. */
function reviewToday() {
  const day = today();
  const saved = store.data.days[day];
  const pool = state.pack.prompts;
  const prompts = promptsForDay(day, pool.length).map((i) => pool[i]);
  Object.assign(state, {
    mode: 'daily', dayNumber: day, prompts, score: saved.score,
    depth: saved.score * METRES_PER_POINT,
    log: saved.tiers.map((tier, i) => ({tier, answer: saved.answers[i] || '', typed: ''})),
  });
  closeOverlays();
  forest.setDepth(state.depth);
  showResults();
}

function openMenu() {
  el.menu.hidden = false;
  el.menuBtn.setAttribute('aria-expanded', 'true');
  el.archiveList.hidden = true;
}

function closeMenu() {
  el.menu.hidden = true;
  el.menuBtn.setAttribute('aria-expanded', 'false');
}

function renderArchive() {
  const day = today();
  const items = [];
  for (let n = day - 1; n >= 1; n--) {
    const played = store.data.days[n] || store.data.archive[n];
    items.push(`<button type="button" data-day="${n}">#${n}
      <small>${played ? `${played.score} pts` : dateOfDay(n).slice(5)}</small></button>`);
  }
  el.archiveList.innerHTML = items.join('') ||
    '<p class="archive-empty">No past walks yet. Come back tomorrow.</p>';
  el.archiveList.hidden = false;
}

/**
 * @return {boolean} Whether leaving now would abandon a walk in progress.
 */
function midRun() {
  return ['preview', 'answering', 'walking', 'feedback'].includes(state.phase);
}

/**
 * Stops a walk in progress without saving it.
 */
function abandonRun() {
  clearTimeout(state.previewTimer);
  cancelAnimationFrame(state.timerRaf);
  state.phase = 'idle';
  el.card.hidden = true;
  el.dock.hidden = true;
  el.feedback.hidden = true;
}

/**
 * @param {string} action
 */
function menuAction(action) {
  if (action === 'archive') {
    renderArchive();
    return;
  }
  if (midRun() && !confirm('Leave this walk? Progress on it will be lost.')) return;
  abandonRun();
  closeMenu();
  if (action === 'daily') {
    if (store.data.days[today()]) reviewToday();
    else showIntro();
  } else if (action === 'wander') {
    beginRun('wander', 0);
  } else if (action === 'howto') {
    showIntro();
    el.intro.querySelector('.howto').open = true;
  }
}

/* ---------- Wiring ---------- */

function updateMuteIcon() {
  const muted = isMuted();
  el.muteBtn.setAttribute('aria-pressed', String(muted));
  el.muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  $('mute-icon').setAttribute('d', muted ?
    'M4 9h4l5-4v14l-5-4H4z M16.5 9.5l5 5 M21.5 9.5l-5 5' :
    'M4 9h4l5-4v14l-5-4H4z M16 9c1.5 1.5 1.5 4.5 0 6 M18.5 6.5c3 3 3 8 0 11');
}

/** Keeps the dock above the on-screen keyboard on mobile. */
function trackKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  const update = () => {
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--kb', `${kb}px`);
  };
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
}

function wire() {
  el.dock.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  });
  el.input.addEventListener('input', () => {
    if (state.suggestion && el.input.value !== state.suggestion.name) {
      state.suggestion = null;
      el.message.textContent = '';
    }
  });
  el.next.addEventListener('click', next);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.menu.hidden) closeMenu();
    if (e.key === 'Enter' && state.phase === 'feedback' && e.target !== el.next) {
      e.preventDefault();
      next();
    }
  });
  el.menuBtn.addEventListener('click', () => (el.menu.hidden ? openMenu() : closeMenu()));
  el.menu.addEventListener('click', (e) => {
    if (e.target === el.menu) {
      closeMenu();
      return;
    }
    const item = e.target.closest('[data-action]');
    if (item) menuAction(item.dataset.action);
    const dayBtn = e.target.closest('[data-day]');
    if (dayBtn) {
      if (midRun() && !confirm('Leave this walk? Progress on it will be lost.')) return;
      abandonRun();
      beginRun('archive', Number(dayBtn.dataset.day));
    }
  });
  el.muteBtn.addEventListener('click', () => {
    setMuted(!isMuted());
    store.data.muted = isMuted();
    store.save();
    updateMuteIcon();
  });
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'begin') beginRun('daily', today());
    else if (act === 'review') reviewToday();
    else if (act === 'wander') beginRun('wander', 0);
    else if (act === 'share') shareResult();
    else if (act === 'copy') copyResult();
    else if (act === 'archive') {
      openMenu();
      renderArchive();
    }
  });
  trackKeyboard();
}

async function main() {
  store.load();
  setMuted(Boolean(store.data.muted));
  updateMuteIcon();
  forest = new Forest($('scene'), ZONES);
  forest.onDepth = onDepth;
  forest.onCross = (m) => (m.target ? sfx.land(0) : sfx.post());
  wire();
  try {
    const res = await fetch('src/prompts.json', {cache: 'no-cache'});
    state.pack = await res.json();
  } catch (e) {
    el.introActions.innerHTML = '<p class="lede">Could not load today’s prompts. Refresh to try again.</p>';
    el.intro.hidden = false;
    return;
  }
  showIntro();
}

main();
