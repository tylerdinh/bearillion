/**
 * @fileoverview Bearillion controller: round flow, HUD, results and saved
 * progress.
 */

import {isMuted, setMuted, sfx, unlock} from './audio.js';
import {
  ANSWER_MS, BANDS, HOT_MS, MAX_ANSWER_LENGTH, MAX_DEPTH,
  METRES_PER_POINT, MISS, TIERS, TIER_BY_ID, ZONES,
} from './config.js';
import {
  dateOfDay, dayNumberOf, localDate, msUntilNextDay, promptsForDay,
  randomPrompts,
} from './daily.js';
import {Forest} from './forest.js';
import {Matcher, normalize} from './match.js';

const STORE_KEY = 'bearillion:v4';
/** A perfect day: 100 points on each of the seven questions. */
const MAX_POINTS = 700;
const $ = (id) => document.getElementById(id);

const el = {
  hud: $('hud'), hudDepth: $('hud-depth'),
  hudRound: $('hud-round'), segments: $('hud-segments'),
  card: $('prompt-card'), cardPrompt: $('card-prompt'),
  dock: $('dock'), input: $('answer'), message: $('dock-message'), submit: $('submit-btn'),
  timerText: $('timer-text'), timerFill: $('timer-fill'), fuse: $('fuse-fill'),
  landing: $('landing'), landingTier: $('landing-tier'),
  landingPoints: $('landing-points'), landingAnswer: $('landing-answer'),
  nextWrap: $('next-wrap'), next: $('next-btn'),
  intro: $('intro'), introStreak: $('intro-streak'),
  startBtn: $('start-btn'), about: $('about'),
  results: $('results'), resultsBody: $('results-body'),
  menu: $('menu'), menuBtn: $('menu-btn'), muteBtn: $('mute-btn'),
  archiveList: $('archive-list'), toast: $('toast'),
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
  schedule: {days: {}},
  missed: new Set(),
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
  suggestion: null,
};

let forest;

/**
 * @param {number} n
 * @return {string}
 */
const fmt = (n) => Math.round(n).toLocaleString('en-US');

/**
 * @param {number} ms
 * @return {!Promise<void>}
 */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Points shown as the distance they walk the bear.
 * @param {number} pts
 * @return {string} e.g. '1,000 m'
 */
const metres = (pts) => `${fmt(pts * METRES_PER_POINT)} m`;

/**
 * Joins the last two words with a non-breaking space so a wrapped line
 * never ends with one word alone (for browsers without text-wrap: pretty).
 * @param {string} text
 * @return {string}
 */
function noOrphan(text) {
  return String(text).replace(/ (\S+)$/, '\u00a0$1');
}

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
 * Records an anonymous GoatCounter event, if the counter has loaded.
 * @param {string} name Event name; must not start with '/'.
 * @param {string} title
 */
function track(name, title) {
  if (window.goatcounter && window.goatcounter.count) {
    window.goatcounter.count({path: name, title, event: true});
  }
}

/**
 * Reports an answer the game did not accept, once per round, so missing
 * answers can be found and added (see scripts/misses.js).
 * @param {string} typed
 */
function trackMiss(typed) {
  const slug = normalize(typed).replace(/ /g, '-').slice(0, 40);
  const key = `${state.round}:${slug}`;
  if (!slug || state.missed.has(key)) return;
  state.missed.add(key);
  track(`miss/${state.prompts[state.round].id}/${slug}`, 'Answer not accepted');
}

/**
 * The questions for a day: from the published schedule, or, for a day
 * beyond it, picked from the active questions by day number.
 * @param {number} day
 * @return {!Array<!Object>}
 */
function promptsOf(day) {
  const all = state.pack.prompts;
  const byId = new Map(all.map((p) => [p.id, p]));
  const ids = (state.schedule.days || {})[dateOfDay(day)];
  if (ids && ids.every((id) => byId.has(id))) return ids.map((id) => byId.get(id));
  const active = all.filter((p) => !p.retired);
  return promptsForDay(day, active.length).map((i) => active[i]);
}

/* ---------- HUD ---------- */

function renderHud() {
  el.hudRound.textContent = `${state.round + 1} / ${state.prompts.length}`;
  el.segments.innerHTML = '';
  for (let i = 0; i < state.prompts.length; i++) {
    const seg = document.createElement('div');
    seg.className = 'segment';
    const entry = state.log[i];
    if (entry) seg.style.background = TIER_BY_ID[entry.tier].color;
    else if (i === state.round) seg.classList.add('current');
    el.segments.appendChild(seg);
  }
}

/** Pops the distance readout when the bear lands. */
function bumpDistance() {
  el.hudDepth.classList.remove('bump');
  void el.hudDepth.offsetWidth;
  el.hudDepth.classList.add('bump');
}

/* ---------- Run flow ---------- */

/**
 * Starts a seven-prompt walk.
 * @param {string} mode 'daily', 'free' or 'archive'.
 * @param {number} dayNumber
 */
function beginRun(mode, dayNumber) {
  const active = state.pack.prompts.filter((p) => !p.retired);
  Object.assign(state, {
    mode, dayNumber, round: 0, score: 0, depth: 0, log: [], phase: 'starting',
    missed: new Set(),
    prompts: mode === 'free' ?
      randomPrompts(active.length).map((i) => active[i]) : promptsOf(dayNumber),
  });
  state.matchers = state.prompts.map((p) => new Matcher(p.answers));
  forest.resetRun();
  el.hudDepth.textContent = '0 m';
  closeOverlays();
  el.intro.hidden = true;
  el.hud.hidden = false;
  renderHud();
  sfx.begin();
  // The first question appears while the camera glides down to the bear.
  forest.setView('play', 1600);
  startRound(0);
}

function closeOverlays() {
  el.results.hidden = true;
  el.about.hidden = true;
  closeMenu();
}

/** @param {number} index */
function startRound(index) {
  state.round = index;
  state.suggestion = null;
  forest.clearLines();
  forest.mood = 'plain';
  $('world').classList.remove('dim');
  renderHud();

  el.landing.hidden = true;
  el.nextWrap.hidden = true;
  el.dock.hidden = true;
  el.card.classList.remove('leaving');
  el.card.hidden = true;
  void el.card.offsetWidth;
  el.card.hidden = false;
  el.cardPrompt.textContent = noOrphan(state.prompts[index].prompt);
  openAnswering();
}

function openAnswering() {
  state.phase = 'answering';
  el.dock.hidden = false;
  el.dock.classList.remove('hot', 'leaving', 'accepted');
  el.submit.textContent = 'Go';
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
    if (hot && secs !== lastSecond && secs > 0) sfx.warn();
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
    el.message.textContent = `${result.answer.name}?`;
    sfx.suggest();
    return;
  }
  el.message.textContent = 'Not accepted';
  trackMiss(typed);
  el.input.classList.remove('shake');
  void el.input.offsetWidth;
  el.input.classList.add('shake');
  forest.play('reject');
  sfx.reject();
}

function timeUp() {
  const result = state.matchers[state.round].check(el.input.value);
  if (result.kind !== 'match') trackMiss(el.input.value);
  finishRound(result.kind === 'match' ? result.answer : null, el.input.value);
}

/**
 * Scores the round and drops the bear to its tier's line.
 * @param {?Object} answer The matched answer, or null for a miss.
 * @param {string} typed
 */
async function finishRound(answer, typed) {
  state.phase = 'dropping';
  cancelAnimationFrame(state.timerRaf);
  el.input.blur();
  el.dock.classList.remove('hot');
  const tier = answer ? TIER_BY_ID[answer.tier] : MISS;
  if (answer) {
    // A green tick confirms the answer before the dock leaves.
    sfx.submit();
    el.dock.classList.add('accepted');
    el.submit.textContent = '✓';
    await wait(220);
  }
  el.dock.classList.add('leaving');
  el.card.classList.add('leaving');
  await wait(200);
  el.dock.hidden = true;
  el.dock.classList.remove('leaving', 'accepted');
  el.card.hidden = true;
  state.log.push({
    promptId: state.prompts[state.round].id,
    tier: tier.id,
    answer: answer ? answer.name : '',
    typed: typed.trim(),
  });

  if (!answer) {
    sfx.miss();
    forest.play('miss');
    showLanding(tier, null);
    return;
  }

  const base = state.depth;
  $('world').classList.add('dim');
  forest.showLines(TIERS.map((t) => ({
    depth: base + t.pts * METRES_PER_POINT,
    label: t.name,
    sub: `+${metres(t.pts)}`,
    color: t.color,
    target: t.id === tier.id,
  })));
  await wait(650);
  sfx.sink();
  state.depth = base + tier.pts * METRES_PER_POINT;
  await forest.dropTo(state.depth, tier.dropMs);
  // Every landing looks and sounds the same; only the distance differs.
  forest.play('land');
  state.score += tier.pts;
  sfx.land(tier.pts / 100);
  bumpDistance();
  showLanding(tier, answer);
}

/**
 * @param {!Object} tier
 * @param {?Object} answer
 */
function showLanding(tier, answer) {
  state.phase = 'landed';
  renderHud();
  el.landingTier.textContent = tier.name;
  el.landing.style.setProperty('--tier', tier.color);
  el.landingPoints.textContent = `+${metres(tier.pts)}`;
  el.landingAnswer.textContent = answer ? answer.name : '';
  el.landing.hidden = false;
  const last = state.round === state.prompts.length - 1;
  el.next.textContent = last ? 'Finish' : 'Next';
  el.nextWrap.hidden = false;
  el.next.focus({preventScroll: true});
}

function next() {
  if (state.phase !== 'landed') return;
  sfx.descend();
  if (state.round < state.prompts.length - 1) startRound(state.round + 1);
  else finishRun();
}

function finishRun() {
  state.phase = 'results';
  el.landing.hidden = true;
  el.nextWrap.hidden = true;
  el.hud.hidden = true;
  saveRun();
  track(`play-complete-${state.mode}`, `Finished a ${state.mode} play`);
  sfx.surface();
  // Results show right away while the bear floats back up behind them.
  showResults();
  forest.surface(Math.min(9000, Math.max(2500, state.depth * 1.3)));
}

function saveRun() {
  const entry = {
    score: state.score,
    tiers: state.log.map((l) => l.tier),
    answers: state.log.map((l) => l.answer),
  };
  if (state.mode === 'daily' && !store.data.days[state.dayNumber]) {
    const returning = Object.keys(store.data.days).some((d) => Number(d) < state.dayNumber);
    store.data.days[state.dayNumber] = entry;
    // Feeds the day's score curve (scripts/scores.js); sent once per day.
    track(`score/${state.dayNumber}/${state.score}`, 'Daily score');
    // Only whether this device has played an earlier day; no id, streak or
    // history leaves it.
    track(`player/${state.dayNumber}/${returning ? 'returning' : 'new'}`, 'Daily player');
  } else if (state.mode === 'archive' && !store.data.archive[state.dayNumber]) {
    store.data.archive[state.dayNumber] = entry;
  }
  store.save();
}

/* ---------- Results ---------- */

/** @return {string} */
function shareText() {
  const title = state.mode === 'free' ? 'Bearillion (unlimited)' :
    `Bearillion #${state.dayNumber}${state.mode === 'archive' ? ' (past)' : ''}`;
  const band = BANDS.find((b) => state.score >= b.min);
  const url = location.origin + location.pathname;
  return `${title}\n${metres(state.score)} of ${metres(700)}\n${band.name}\n${url}`;
}

async function copyResult() {
  try {
    await navigator.clipboard.writeText(shareText());
    toast('Copied');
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
  const band = BANDS.find((b) => state.score >= b.min);
  const title = state.mode === 'free' ? 'Unlimited' :
    state.mode === 'archive' ? `Past #${state.dayNumber}` : `#${state.dayNumber}`;
  const book = logbook();
  // One tier-colored segment per round, like the progress bar in play.
  const strip = state.log.map((l) =>
    `<span class="strip-seg" style="background:${TIER_BY_ID[l.tier].color}"></span>`).join('');

  // The route as one bar, a segment per stretch, filled as far as you got.
  const stretches = [...BANDS].reverse();
  const route = stretches.map((b, i) => {
    const hi = i < stretches.length - 1 ? stretches[i + 1].min : 700;
    const fill = Math.min(1, Math.max(0, (state.score - b.min) / (hi - b.min)));
    return `<span class="route-seg${b === band ? ' mine' : ''}" style="flex: ${hi - b.min}"
      title="${esc(b.name)}"><i style="width: ${(fill * 100).toFixed(1)}%"></i></span>`;
  }).join('');
  const next = stretches.find((b) => b.min > state.score);
  const routeNote = next ? `Next: ${esc(next.name)} at ${metres(next.min)}` :
    'Made it all the way Downtown';

  // One row per round: what you said, and every accepted answer behind it.
  const rounds = state.prompts.map((p, i) => {
    const l = state.log[i];
    const tier = TIER_BY_ID[l.tier];
    const said = l.answer || (l.typed ? `“${l.typed}”` : '—');
    return `
    <details class="reveal" data-index="${i}" style="--i: ${i}">
      <summary class="log-row">
        <span class="log-mark" style="background:${tier.color}"></span>
        <div><div class="log-prompt">${esc(noOrphan(p.prompt))}</div>
          <div class="log-answer">${esc(said)}</div></div>
        <span class="log-pts">+${metres(tier.pts)}</span>
      </summary>
      <div class="reveal-tools">
        <button type="button" class="chip on" data-tier="all">All ${p.answers.length}</button>
        ${TIERS.slice().reverse().map((t) =>
    `<button type="button" class="chip" data-tier="${t.id}">${esc(t.name)}</button>`).join('')}
      </div>
      <input class="reveal-search" type="search" placeholder="Search" aria-label="Search answers">
      <div class="answers"></div>
    </details>`;
  }).join('');

  el.resultsBody.innerHTML = `
    <div class="ticket-stub">
      <p class="eyebrow">${esc(title)}</p>
      <div class="result-score">${metres(state.score)}</div>
      <div class="result-band">${esc(band.name)}</div>
      <div class="result-strip">${strip}</div>
    </div>
    <div class="ticket-body">
      <div class="log">${rounds}</div>
      <div class="route" id="route">
        <div class="route-bar">${route}</div>
        <p class="route-note">${routeNote}</p>
      </div>
      <div class="dist" id="dist" hidden></div>
      ${state.mode === 'daily' ? `<div class="stats">
        <div><b>${streak()}</b><span>Streak</span></div>
        <div><b>${book.played}</b><span>Played</span></div>
        <div><b>${metres(Math.round(book.average))}</b><span>Average</span></div>
        <div><b>${metres(book.best)}</b><span>Best</span></div>
      </div>` : ''}
      <p class="countdown">New questions in <b id="countdown"></b></p>
      <div class="ticket-actions">
        <button class="btn btn-primary" type="button" data-act="share">Share</button>
        <button class="btn" type="button" data-act="copy">Copy</button>
        <button class="btn" type="button" data-act="free">Unlimited</button>
        <button class="btn btn-ghost" type="button" data-act="home">Home</button>
      </div>
    </div>`;

  el.resultsBody.querySelectorAll('.reveal').forEach(wireReveal);
  el.results.hidden = false;
  el.results.scrollTop = 0;
  startCountdown();
  if (state.mode !== 'free') showDistribution(state.dayNumber, state.score);
}

/**
 * Swaps the route bar for a curve of everyone's scores that day, with a
 * marker at this score, once at least three people have played.
 * @param {number} day
 * @param {number} score In points.
 */
async function showDistribution(day, score) {
  let counts;
  try {
    const res = await fetch('src/scores.json', {cache: 'no-cache'});
    counts = (await res.json()).days[day];
  } catch (e) {
    return;
  }
  const scores = Object.entries(counts || {}).flatMap(([pts, n]) => Array(n).fill(Number(pts)));
  const box = $('dist');
  if (scores.length < 3 || !box || state.dayNumber !== day) return;

  // A smoothed curve (Gaussian kernel density) over the 0–700 point range.
  const n = scores.length;
  const mean = scores.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(scores.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const h = Math.max(35, 1.06 * sd * n ** -0.2);
  const W = 300;
  const H = 40;
  const samples = Array.from({length: 121}, (_, i) => {
    const x = (i / 120) * MAX_POINTS;
    return [x, scores.reduce((a, s) => a + Math.exp(-0.5 * ((x - s) / h) ** 2), 0)];
  });
  const top = Math.max(...samples.map(([, y]) => y));
  const px = (x) => ((x / MAX_POINTS) * W).toFixed(1);
  const py = (y) => (H - 1 - (y / top) * (H - 6)).toFixed(1);
  const line = samples.map(([x, y]) => `${px(x)},${py(y)}`).join(' L');
  const below = scores.filter((s) => s < score).length + scores.filter((s) => s === score).length / 2;
  const pct = Math.round((below / n) * 100);
  const when = day === today() ? 'today' : `on #${day}`;
  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path class="dist-curve" d="M0,${H - 1} L${line} L${W},${H - 1} Z"></path>
      <line class="dist-you" x1="${px(score)}" x2="${px(score)}" y1="2" y2="${H - 1}"></line>
    </svg>
    <p class="dist-axis"><span>0 m</span><span class="dist-note">Farther than ${pct}% of ${n} players ${when}</span><span>${metres(MAX_POINTS)}</span></p>`;
  $('route').hidden = true;
  box.hidden = false;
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
            <span>${esc(a.name)}</span><span class="t">${metres(t.pts)}</span></div>`;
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

/* ---------- Title and menu ---------- */

function showIntro() {
  state.phase = 'idle';
  const day = today();
  const done = store.data.days[day];
  const s = streak();
  el.introStreak.textContent = s ? `${s} day streak` : '';
  el.startBtn.textContent = done ? `#${day} results` : `Play #${day}`;
  el.startBtn.dataset.act = done ? 'review' : 'begin';
  el.intro.hidden = false;
  el.hud.hidden = true;
  el.results.hidden = true;
  forest.setView('intro', 900);
}

/** Rebuilds a finished daily walk from storage and shows its results. */
function reviewToday() {
  const day = today();
  const saved = store.data.days[day];
  Object.assign(state, {
    mode: 'daily', dayNumber: day, score: saved.score,
    prompts: promptsOf(day),
    depth: saved.score * METRES_PER_POINT,
    log: saved.tiers.map((tier, i) => ({tier, answer: saved.answers[i] || '', typed: ''})),
    phase: 'results',
  });
  closeOverlays();
  el.intro.hidden = true;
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
      <small>${played ? metres(played.score) : dateOfDay(n).slice(5)}</small></button>`);
  }
  el.archiveList.innerHTML = items.join('');
  // With no past days there is nothing to show, so the menu stays as it is.
  el.archiveList.hidden = items.length === 0;
}

/** @return {boolean} Whether a walk is in progress. */
function midRun() {
  return ['starting', 'answering', 'dropping', 'landed'].includes(state.phase);
}

/** Stops a walk in progress without saving it. */
function abandonRun() {
  cancelAnimationFrame(state.timerRaf);
  state.phase = 'idle';
  el.card.hidden = true;
  el.dock.hidden = true;
  el.landing.hidden = true;
  el.nextWrap.hidden = true;
  forest.resetRun();
}

/**
 * @param {string} action
 */
function menuAction(action) {
  if (action === 'archive') {
    renderArchive();
    return;
  }
  if (action === 'about') {
    closeMenu();
    el.about.hidden = false;
    return;
  }
  if (midRun() && !confirm('Leave this game?')) return;
  abandonRun();
  closeMenu();
  if (action === 'daily') showIntro();
  else if (action === 'free') beginRun('free', 0);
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

/** @return {!Array<{depth: number, text: string, kind: string}>} */
function worldLabels() {
  const zones = ZONES.filter((z) => z.from > 0 && z.from <= MAX_DEPTH)
      .map((z) => ({depth: z.from, text: z.name, kind: 'zone'}));
  const ticks = [];
  for (let d = 500; d <= MAX_DEPTH; d += 500) {
    ticks.push({depth: d, text: `${d.toLocaleString('en-US')} m`, kind: 'tick'});
  }
  return [...zones, ...ticks];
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
    if (e.key === 'Escape') {
      closeMenu();
      el.about.hidden = true;
    }
    if (e.key === 'Enter' && state.phase === 'landed' && e.target !== el.next) {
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
      if (midRun() && !confirm('Leave this game?')) return;
      abandonRun();
      beginRun('archive', Number(dayBtn.dataset.day));
    }
  });
  el.about.addEventListener('click', (e) => {
    if (e.target === el.about) el.about.hidden = true;
  });
  el.muteBtn.addEventListener('click', () => {
    setMuted(!isMuted());
    if (!isMuted()) unlock();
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
    else if (act === 'free') beginRun('free', 0);
    else if (act === 'share') shareResult();
    else if (act === 'about') el.about.hidden = false;
    else if (act === 'close-about') el.about.hidden = true;
    else if (act === 'copy') copyResult();
    else if (act === 'home') showIntro();
    else if (act === 'archive') {
      openMenu();
      renderArchive();
    }
  });
  trackKeyboard();
  // Browsers only allow sound after a gesture; start audio on the first one.
  for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, unlock, {once: true, capture: true});
  }
}

async function main() {
  store.load();
  setMuted(Boolean(store.data.muted));
  updateMuteIcon();
  // Start fetching prompts before building the scene; the page preloads it.
  const promptsReq = fetch('src/prompts.json');
  const scheduleReq = fetch('src/schedule.json');
  forest = new Forest($('scene'), $('world'), ZONES);
  forest.onDepth = (d) => {
    el.hudDepth.textContent = `${fmt(d)} m`;
  };
  forest.onCross = (line) => (line.target ? null : sfx.cross());
  forest.onStep = (speed) => sfx.step(speed);
  wire();
  try {
    const [res, sched] = await Promise.all([promptsReq, scheduleReq]);
    state.pack = await res.json();
    state.schedule = sched.ok ? await sched.json() : {days: {}};
  } catch (e) {
    el.startBtn.textContent = 'Could not load. Refresh.';
    el.startBtn.disabled = true;
    return;
  }
  forest.setLabels(worldLabels());
  showIntro();
}

main();
