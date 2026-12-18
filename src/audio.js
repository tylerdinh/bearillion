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
 * Creates or resumes the audio context. Call from a user gesture so the
 * browser allows sound for the rest of the visit.
 */
export function unlock() {
  audio();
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
    [392, 494, 587, 784].forEach((f, i) => tone(f, i * 0.09, 0.3, {type: 'triangle', gain: 0.07}));
  },
  descend() {
    tone(330, 0, 0.18, {type: 'triangle', gain: 0.06, slide: 220});
  },
  warn() {
    // Two quick pulses each second while the clock runs out.
    tone(880, 0, 0.06, {type: 'square', gain: 0.035});
    tone(880, 0.12, 0.06, {type: 'square', gain: 0.035});
  },
  submit() {
    tone(1046, 0, 0.12, {type: 'sine', gain: 0.08});
  },
  reject() {
    tone(196, 0, 0.22, {type: 'sawtooth', gain: 0.045, slide: 120});
  },
  suggest() {
    tone(660, 0, 0.08, {type: 'triangle', gain: 0.06});
    tone(560, 0.08, 0.1, {type: 'triangle', gain: 0.06});
  },
  sink() {
    tone(420, 0, 0.9, {type: 'sine', gain: 0.05, slide: 90});
  },
  cross() {
    // A soft wood knock as the bear passes a tier line.
    tone(900, 0, 0.07, {type: 'triangle', gain: 0.06, slide: 700});
  },
  land(points) {
    if (points <= 15) {
      tone(180, 0, 0.25, {type: 'sine', gain: 0.12, slide: 90});
      return;
    }
    tone(110, 0, 0.5, {type: 'sine', gain: 0.14, slide: 55});
    tone(392 + points * 2, 0.12, 0.3, {type: 'triangle', gain: 0.07});
    tone(523 + points * 3, 0.24, 0.35, {type: 'triangle', gain: 0.06});
  },
  legend() {
    tone(80, 0, 0.8, {type: 'sine', gain: 0.14, slide: 45});
    [659, 784, 988, 1319, 1568].forEach((f, i) =>
      tone(f, 0.1 + i * 0.12, 0.6, {type: 'triangle', gain: 0.06}));
  },
  miss() {
    tone(294, 0, 0.3, {type: 'triangle', gain: 0.07, slide: 196});
    tone(220, 0.25, 0.45, {type: 'triangle', gain: 0.06, slide: 147});
  },
  surface() {
    tone(160, 0, 1.4, {type: 'sine', gain: 0.07, slide: 640});
    [523, 659, 784].forEach((f, i) => tone(f, 0.9 + i * 0.12, 0.35, {type: 'triangle', gain: 0.05}));
  },
};
