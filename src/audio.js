/**
 * @fileoverview Small synthesized sound effects; no audio files.
 */

let ctx = null;
let muted = false;

/** @param {boolean} value */
export function setMuted(value) {
  muted = value;
}

/** @return {boolean} */
export function isMuted() {
  return muted;
}

/**
 * Creates the audio context on first use; browsers require a user gesture.
 * @return {?AudioContext}
 */
function audio() {
  if (muted) return null;
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/**
 * @param {number} freq
 * @param {number} start Seconds from now.
 * @param {number} dur
 * @param {{type: (string|undefined), gain: (number|undefined),
 *     slide: (number|undefined)}=} opts
 */
function tone(freq, start, dur, opts = {}) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = opts.type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slide) osc.frequency.exponentialRampToValueAtTime(opts.slide, t0 + dur);
  const peak = opts.gain ?? 0.12;
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Named effects. */
export const sfx = {
  begin() {
    [392, 494, 587].forEach((f, i) => tone(f, i * 0.08, 0.25, {type: 'triangle', gain: 0.08}));
  },
  tick() {
    tone(1200, 0, 0.04, {type: 'square', gain: 0.025});
  },
  submit() {
    tone(520, 0, 0.08, {type: 'triangle', gain: 0.07});
  },
  reject() {
    tone(220, 0, 0.16, {type: 'sawtooth', gain: 0.05, slide: 150});
  },
  suggest() {
    tone(660, 0, 0.08, {type: 'triangle', gain: 0.06});
    tone(560, 0.08, 0.1, {type: 'triangle', gain: 0.06});
  },
  post() {
    // A hollow wood-block knock as the bear passes a trail marker.
    tone(880, 0, 0.06, {type: 'sine', gain: 0.09, slide: 620});
  },
  land(points) {
    const base = 300 + points * 3;
    tone(base, 0, 0.18, {type: 'triangle', gain: 0.1});
    tone(base * 1.5, 0.09, 0.24, {type: 'triangle', gain: 0.08});
  },
  golden() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      tone(f, i * 0.07, 0.5, {type: 'sine', gain: 0.07}));
  },
  miss() {
    tone(330, 0, 0.25, {type: 'triangle', gain: 0.07, slide: 220});
    tone(247, 0.22, 0.35, {type: 'triangle', gain: 0.06, slide: 180});
  },
  home() {
    [587, 494, 392, 523].forEach((f, i) => tone(f, i * 0.12, 0.3, {type: 'triangle', gain: 0.07}));
  },
};
