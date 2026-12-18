/**
 * @fileoverview Canvas renderer for the descent into Forest Park: a sky and
 * skyline above the treetops, ever-darker woods below, tier lines, and the
 * bear. Text labels live in a DOM layer that scrolls with the camera.
 */

const BEAR_Y = 0.42;
const INTRO_CANOPY_Y = 0.66;
const SKY_TOP = [122, 178, 220];
const SKY_LOW = [214, 232, 240];

/**
 * Returns a deterministic pseudo-random number in [0, 1) for a pair of ints.
 * @param {number} a
 * @param {number} b
 * @return {number}
 */
function hash2(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * @param {string} hex
 * @return {!Array<number>}
 */
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * @param {!Array<number>} a
 * @param {!Array<number>} b
 * @param {number} t
 * @return {!Array<number>}
 */
function mix(a, b, t) {
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
}

/**
 * @param {!Array<number>} c
 * @param {number=} alpha
 * @return {string}
 */
function css(c, alpha = 1) {
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
}

const clamp01 = (t) => Math.max(0, Math.min(1, t));
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * 0 before `a`, 1 after `b`, linear between.
 * @param {number} x
 * @param {number} a
 * @param {number} b
 * @return {number}
 */
const ramp = (x, a, b) => clamp01((x - a) / (b - a));

/**
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} r
 */
function fillRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * Draws the bear facing the viewer, centered on (0, 0).
 * @param {!CanvasRenderingContext2D} ctx Already translated and rotated.
 * @param {number} s Size in px.
 * @param {{falling: number, mood: string, gold: number, shade: number,
 *     time: number}} pose
 */
function drawBear(ctx, s, pose) {
  const tint = (base) => mix(mix(base, [222, 176, 76], pose.gold * 0.8), [18, 16, 22],
      pose.shade * (1 - pose.gold * 0.6));
  const fur = css(tint([128, 82, 48]));
  const furDark = css(tint([96, 60, 36]));
  const light = css(tint([206, 166, 122]));
  const scarf = css(mix([165, 20, 23], [70, 18, 22], pose.shade * 0.6));
  const stripe = css(mix([0, 110, 74], [8, 44, 34], pose.shade * 0.6));
  const arm = pose.falling;

  // Arms swing up as the bear drops.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.34, -s * 0.12);
    ctx.rotate(side * (0.35 + arm * 2.1));
    ctx.fillStyle = furDark;
    fillRoundRect(ctx, -s * 0.09, 0, s * 0.18, s * 0.42, s * 0.09);
    ctx.restore();
  }
  ctx.fillStyle = furDark;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * s * 0.2, s * 0.42, s * 0.13, s * 0.1 + arm * s * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, s * 0.4, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.18, s * 0.24, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = fur;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.27, -s * 0.78, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = furDark;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.27, -s * 0.78, s * 0.065, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(0, -s * 0.52, s * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.4, s * 0.17, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1414';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.46, s * 0.07, s * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1b1414';
  ctx.fillStyle = '#1b1414';
  ctx.lineWidth = Math.max(1.5, s * 0.045);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = side * s * 0.15;
    const ey = -s * 0.6;
    ctx.beginPath();
    if (pose.mood === 'happy') {
      ctx.arc(ex, ey + s * 0.03, s * 0.05, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (pose.mood === 'sad') {
      ctx.arc(ex, ey - s * 0.04, s * 0.05, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else {
      ctx.arc(ex, ey, s * 0.042, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Scarf in WashU red with a green stripe.
  ctx.fillStyle = scarf;
  fillRoundRect(ctx, -s * 0.3, -s * 0.24, s * 0.6, s * 0.13, s * 0.06);
  ctx.save();
  ctx.translate(s * 0.14, -s * 0.15);
  ctx.rotate(0.15 + Math.sin(pose.time * 6) * 0.12 * arm);
  fillRoundRect(ctx, -s * 0.06, 0, s * 0.12, s * 0.3, s * 0.04);
  ctx.fillStyle = stripe;
  ctx.fillRect(-s * 0.06, s * 0.2, s * 0.12, s * 0.04);
  ctx.restore();
  ctx.fillStyle = stripe;
  ctx.fillRect(-s * 0.3, -s * 0.19, s * 0.6, s * 0.03);
}

/**
 * Draws a Collegiate Gothic hall with a central gate tower, in silhouette.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} base
 * @param {number} u Unit size in px.
 */
function drawHall(ctx, cx, base, u) {
  ctx.beginPath();
  ctx.rect(cx - u * 9, base - u * 3.2, u * 18, u * 3.2);
  ctx.rect(cx - u * 2.2, base - u * 6.2, u * 4.4, u * 6.2);
  for (const side of [-1, 1]) {
    ctx.rect(cx + side * u * 2.2 - (side > 0 ? 0 : u * 0.7), base - u * 7, u * 0.7, u * 7);
    for (let k = 0; k < 6; k++) {
      const x = side > 0 ? cx + u * 3 + k * u * 1.05 : cx - u * 3.55 - k * u * 1.05;
      ctx.rect(x, base - u * 3.6, u * 0.55, u * 0.4);
    }
  }
  for (let k = 0; k < 4; k++) ctx.rect(cx - u * 1.9 + k * u * 1.1, base - u * 6.6, u * 0.6, u * 0.4);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.moveTo(cx - u * 0.8, base);
  ctx.lineTo(cx - u * 0.8, base - u * 1.6);
  ctx.quadraticCurveTo(cx, base - u * 2.6, cx + u * 0.8, base - u * 1.6);
  ctx.lineTo(cx + u * 0.8, base);
  ctx.fill();
  ctx.restore();
}

/**
 * A dashed line marking where one tier would land.
 * @typedef {{depth: number, label: string, sub: string, color: string,
 *     target: boolean, crossed: boolean, born: number}}
 */
let TierLine;

/** Animated descent scene bound to one canvas and one label layer. */
export class Forest {
  /**
   * @param {!HTMLCanvasElement} canvas
   * @param {!HTMLElement} layer Element whose children are world labels.
   * @param {!Array<!Array>} colors [depth, hex] stops.
   */
  constructor(canvas, layer, colors) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.layer = layer;
    this.colors = colors.map(([d, hex]) => [d, hexToRgb(hex)]);
    this.depth = 0;
    this.introMix = 1;
    this.tween = null;
    this.viewTween = null;
    this.gold = 0;
    this.goldTarget = 0;
    this.falling = 0;
    this.mood = 'plain';
    /** @type {!Array<!TierLine>} */
    this.lines = [];
    this.effect = null;
    this.effectAt = 0;
    this.bobAt = 0;
    /** @type {!Array<{depth: number, el: !HTMLElement}>} */
    this.labels = [];
    /** @type {?function(!TierLine)} */
    this.onCross = null;
    /** @type {?function(number)} */
    this.onDepth = null;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.last = performance.now();
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    requestAnimationFrame((t) => this.frame(t));
  }

  /** Matches the backing store to the canvas's CSS size. */
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The best single answer (1,000 m) spans about half the screen.
    this.ppm = (this.h * 0.46) / 1000;
    for (const label of this.labels) label.el.style.top = `${label.depth * this.ppm}px`;
  }

  /**
   * Places text labels in the world at their depths.
   * @param {!Array<{depth: number, text: string, kind: string}>} labels
   */
  setLabels(labels) {
    this.layer.replaceChildren();
    let facts = 0;
    this.labels = labels.map((l) => {
      const el = document.createElement('div');
      const side = l.kind === 'fact' ? (facts++ % 2 ? ' right' : ' left') : '';
      el.className = `world-label world-${l.kind}${side}`;
      el.textContent = l.text;
      el.style.top = `${l.depth * this.ppm}px`;
      this.layer.appendChild(el);
      return {depth: l.depth, el};
    });
  }

  /**
   * Moves the camera between the title view above the trees and play.
   * @param {string} view 'intro' or 'play'.
   * @param {number=} ms
   * @return {!Promise<void>}
   */
  setView(view, ms = 1400) {
    const to = view === 'intro' ? 1 : 0;
    if (this.reducedMotion || ms === 0) {
      this.introMix = to;
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.viewTween = {from: this.introMix, to, start: performance.now(), ms, resolve};
    });
  }

  /**
   * Shows dashed lines below the bear, one per tier.
   * @param {!Array<{depth: number, label: string, sub: string, color: string,
   *     target: boolean}>} lines
   */
  showLines(lines) {
    const now = performance.now();
    this.lines = lines.map((l, i) => ({...l, crossed: false, born: now + i * 60}));
  }

  /** Removes the tier lines. */
  clearLines() {
    this.lines = [];
  }

  /**
   * Drops the bear to a depth.
   * @param {number} depth
   * @param {number} ms
   * @return {!Promise<void>}
   */
  dropTo(depth, ms) {
    if (this.reducedMotion) ms = 200;
    this.mood = 'plain';
    return new Promise((resolve) => {
      this.tween = {from: this.depth, to: depth, start: performance.now(), ms, ease: easeInOut, resolve};
    });
  }

  /**
   * Floats back up to the treetops and then to the title view.
   * @param {number} ms
   * @return {!Promise<void>}
   */
  surface(ms) {
    this.clearLines();
    this.effect = null;
    this.mood = 'plain';
    return new Promise((resolve) => {
      this.tween = {from: this.depth, to: 0, start: performance.now(), ms, ease: easeInOut,
        resolve: () => this.setView('intro', 1000).then(resolve)};
    });
  }

  /**
   * Plays a short effect tied to a result.
   * @param {string} kind A tier id, 'miss' or 'reject'.
   */
  play(kind) {
    this.effect = kind;
    this.effectAt = performance.now();
    this.mood = kind === 'miss' ? 'sad' : kind === 'reject' ? 'plain' : 'happy';
    if (kind === 'miss') this.bobAt = performance.now();
  }

  /** Turns the bear gold for the rest of the run. */
  goldify() {
    this.goldTarget = 1;
  }

  /** Clears per-run state. */
  resetRun() {
    this.gold = 0;
    this.goldTarget = 0;
    this.effect = null;
    this.mood = 'plain';
    this.clearLines();
    this.tween = null;
    this.depth = 0;
  }

  /**
   * Jumps straight to a depth, for showing a finished walk.
   * @param {number} depth
   */
  setDepth(depth) {
    this.tween = null;
    this.depth = depth;
  }

  /** @param {number} now */
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const before = this.depth;

    if (this.tween) {
      const tw = this.tween;
      const t = clamp01((now - tw.start) / tw.ms);
      this.depth = tw.from + (tw.to - tw.from) * tw.ease(t);
      if (t >= 1) {
        this.depth = tw.to;
        this.tween = null;
        tw.resolve();
      }
    }
    if (this.viewTween) {
      const vt = this.viewTween;
      const t = clamp01((now - vt.start) / vt.ms);
      this.introMix = vt.from + (vt.to - vt.from) * easeInOut(t);
      if (t >= 1) {
        this.viewTween = null;
        vt.resolve();
      }
    }

    const dropping = this.depth > before + 0.01;
    for (const line of this.lines) {
      if (!line.crossed && dropping && this.depth >= line.depth - 0.5) {
        line.crossed = true;
        if (this.onCross) this.onCross(line);
      }
    }
    if (this.depth !== before && this.onDepth) this.onDepth(this.depth);
    this.falling += ((dropping ? 1 : 0) - this.falling) * Math.min(1, dt * 6);
    this.gold += (this.goldTarget - this.gold) * Math.min(1, dt * 1.5);
    if (this.w > 0) this.draw(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  /**
   * Forest interior color at a depth.
   * @param {number} depth
   * @return {!Array<number>}
   */
  colorAt(depth) {
    const stops = this.colors;
    if (depth <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (depth <= stops[i][0]) {
        const [d0, c0] = stops[i - 1];
        const [d1, c1] = stops[i];
        return mix(c0, c1, (depth - d0) / (d1 - d0));
      }
    }
    return stops[stops.length - 1][1];
  }

  /**
   * Background color at a world y (px, 0 at the treetops).
   * @param {number} worldY
   * @return {!Array<number>}
   */
  bgAt(worldY) {
    if (worldY < 0) return mix(SKY_LOW, SKY_TOP, clamp01(-worldY / (this.h * 0.75)));
    return this.colorAt(worldY / this.ppm);
  }

  /** @param {number} now */
  draw(now) {
    const {ctx, w, h, ppm} = this;
    const time = now / 1000;
    const bobT = (now - this.bobAt) / 900;
    const bobOffset = bobT >= 0 && bobT < 1 ? Math.sin(bobT * Math.PI) * 16 : 0;
    const playTop = this.depth * ppm - h * BEAR_Y;
    const camTop = playTop + (-h * INTRO_CANOPY_Y - playTop) * this.introMix;
    const bearScreenY = this.depth * ppm - camTop + bobOffset;
    const midDepth = Math.max(0, (camTop + h / 2) / ppm);
    const night = ramp(midDepth, 1200, 5200);
    this.layer.style.transform = `translate3d(0, ${-camTop}px, 0)`;
    this.layer.style.opacity = String(1 - this.introMix);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    for (let k = 0; k <= 4; k++) bg.addColorStop(k / 4, css(this.bgAt(camTop + (k / 4) * h)));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const canopyY = -camTop;
    if (canopyY > -h * 0.2) this.drawSky(canopyY, time);
    if (canopyY < h) this.drawWoods(camTop, canopyY, midDepth, night, time);
    if (canopyY > -h * 0.25 && canopyY < h * 1.2) this.drawCanopy(canopyY, time);
    if (canopyY < h) this.drawRuler(camTop);

    this.drawLines(now, camTop);
    this.drawEffectsBehind(now, bearScreenY);

    const s = Math.min(h * 0.075, 58);
    const sway = Math.sin(time * 3.2) * 0.12 * this.falling + Math.sin(time * 1.3) * 0.03;
    if (this.gold > 0.02) {
      const g = ctx.createRadialGradient(w / 2, bearScreenY, 0, w / 2, bearScreenY, s * 2.4);
      g.addColorStop(0, css([255, 214, 110], 0.3 * this.gold));
      g.addColorStop(1, css([255, 214, 110], 0));
      ctx.fillStyle = g;
      ctx.fillRect(w / 2 - s * 2.5, bearScreenY - s * 2.5, s * 5, s * 5);
    }
    let spin = 0;
    if (this.effect === 'tryhard') {
      const t = (now - this.effectAt) / 900;
      if (t < 1) spin = easeOut(t) * Math.PI * 2;
    }
    ctx.save();
    ctx.translate(w / 2, bearScreenY);
    ctx.rotate(sway + spin);
    drawBear(ctx, s, {falling: this.falling, mood: this.mood, gold: this.gold,
      shade: night * 0.55, time});
    ctx.restore();

    this.drawEffectsFront(now, bearScreenY, s);

    const vig = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.25, w / 2, h * 0.45, Math.max(w, h) * 0.8);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, css([0, 0, 0], 0.15 + night * 0.45));
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  /**
   * @param {number} canopyY Screen y of the treetops.
   * @param {number} time
   */
  drawSky(canopyY, time) {
    const {ctx, w, h} = this;
    const sunX = w * 0.8;
    const sunY = canopyY - h * 0.5;
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.3);
    glow.addColorStop(0, 'rgba(255,244,200,0.55)');
    glow.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.min(48, h * 0.055), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 6; i++) {
      const cw = 90 + hash2(i, 4) * 120;
      const cx = ((hash2(i, 5) * (w + 300) + time * (6 + hash2(i, 6) * 8)) % (w + 300)) - 150;
      const cy = canopyY - h * (0.3 + hash2(i, 7) * 0.45);
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw * 0.5, cw * 0.14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cw * 0.15, cy - cw * 0.08, cw * 0.22, cw * 0.15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.12, cy - cw * 0.1, cw * 0.26, cw * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const u = Math.min(w / 46, 13);
    ctx.fillStyle = 'rgba(120,138,160,0.75)';
    drawHall(ctx, w * 0.3, canopyY - h * 0.02, u);
    ctx.fillStyle = 'rgba(120,138,160,0.55)';
    ctx.fillRect(w * 0.58, canopyY - h * 0.02 - u * 2.4, u * 7, u * 2.4);
    ctx.fillRect(w * 0.62, canopyY - h * 0.02 - u * 3.6, u * 1.6, u * 1.2);
  }

  /**
   * @param {number} canopyY
   * @param {number} time
   */
  drawCanopy(canopyY, time) {
    const {ctx, w, h} = this;
    const r = Math.max(34, h * 0.06);
    const layers = [
      {dy: -r * 0.3, col: '#79ad5e', seed: 3},
      {dy: r * 0.25, col: '#5f9a52', seed: 9},
    ];
    for (const layer of layers) {
      ctx.fillStyle = layer.col;
      ctx.beginPath();
      for (let x = -r, i = 0; x < w + r; x += r * 1.2, i++) {
        const rr = r * (0.75 + hash2(i, layer.seed) * 0.5);
        const sway = Math.sin(time * 0.8 + i) * 1.5;
        ctx.moveTo(x + rr + sway, canopyY + layer.dy);
        ctx.arc(x + sway, canopyY + layer.dy, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    // The underside of the leaves fades into the woods below.
    const under = ctx.createLinearGradient(0, canopyY + r * 0.25, 0, canopyY + r * 1.6);
    under.addColorStop(0, 'rgba(95,154,82,1)');
    under.addColorStop(1, 'rgba(95,154,82,0)');
    ctx.fillStyle = under;
    ctx.fillRect(0, canopyY + r * 0.25, w, r * 1.35);
  }

  /**
   * Tree trunks, branches, light shafts and the creatures of the woods.
   * @param {number} camTop
   * @param {number} canopyY
   * @param {number} midDepth
   * @param {number} night
   * @param {number} time
   */
  drawWoods(camTop, canopyY, midDepth, night, time) {
    const {ctx, w, h} = this;
    const top = Math.max(0, canopyY);
    const bgMid = this.bgAt(camTop + h / 2);

    const rays = 1 - ramp(midDepth, 300, 1600);
    if (rays > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.22) + Math.sin(time * 0.2 + i) * 20;
        const g = ctx.createLinearGradient(0, top, 0, top + h * 0.9);
        g.addColorStop(0, css([255, 246, 200], 0.1 * rays));
        g.addColorStop(1, css([255, 246, 200], 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + 40, top);
        ctx.lineTo(x + 160, top + h);
        ctx.lineTo(x + 60, top + h);
        ctx.fill();
      }
      ctx.restore();
    }

    // Far trunks scroll slower than the camera for a sense of depth.
    const farShift = camTop * 0.45;
    ctx.fillStyle = css(mix(bgMid, [0, 0, 0], 0.28), 0.7);
    for (let i = 0; i < 9; i++) {
      const x = (hash2(i, 31) * 1.1 - 0.05) * w;
      const tw = 10 + hash2(i, 32) * 18;
      ctx.fillRect(x, top + 10, tw, h);
      for (let k = Math.floor(farShift / 240) - 1; k < (farShift + h) / 240 + 1; k++) {
        if (hash2(i * 97 + k, 33) > 0.4) continue;
        const by = k * 240 - farShift + hash2(i, k) * 120;
        if (by < top + 20) continue;
        const dir = hash2(i, k + 5) > 0.5 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(x + tw / 2, by);
        ctx.lineTo(x + tw / 2 + dir * 60, by - 30);
        ctx.lineTo(x + tw / 2 + dir * 60, by - 26);
        ctx.lineTo(x + tw / 2, by + 6);
        ctx.fill();
      }
    }

    const eyes = ramp(midDepth, 3200, 5200);
    if (eyes > 0.01) {
      for (let k = Math.floor(farShift / 300) - 1; k < (farShift + h) / 300 + 1; k++) {
        if (hash2(k, 71) > 0.5) continue;
        const ex = hash2(k, 72) * (w - 60) + 30;
        const ey = k * 300 - farShift + hash2(k, 73) * 200;
        if (ey < top) continue;
        const blink = Math.sin(time * 0.6 + k * 2.3) > 0.94 ? 0.1 : 1;
        ctx.fillStyle = css([255, 210, 110], eyes * blink * 0.85);
        ctx.fillRect(ex, ey, 3, 3);
        ctx.fillRect(ex + 8, ey, 3, 3);
      }
    }

    const nearCol = mix(bgMid, [10, 8, 6], 0.45);
    const leafCol = mix(bgMid, [150, 210, 120], 0.25 * (1 - night));
    const trunkW = Math.min(90, w * 0.13);
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -trunkW * 0.35 : w - trunkW * 0.65;
      ctx.fillStyle = css(nearCol);
      ctx.fillRect(x0, top, trunkW, h);
      ctx.fillStyle = css(mix(nearCol, [0, 0, 0], 0.25));
      for (let k = Math.floor(camTop / 70) - 1; k < (camTop + h) / 70 + 1; k++) {
        const y = k * 70 - camTop;
        if (y < top) continue;
        ctx.fillRect(x0 + trunkW * (0.2 + hash2(k, side + 9) * 0.5), y, 2, 30 + hash2(k, side) * 30);
      }
      for (let k = Math.floor(camTop / 260) - 1; k < (camTop + h) / 260 + 1; k++) {
        if (hash2(k, side + 41) > 0.55) continue;
        const y = k * 260 - camTop + hash2(k, side + 42) * 80;
        if (y < top + 10) continue;
        const len = 70 + hash2(k, side + 43) * Math.min(160, w * 0.25);
        const sx = side < 0 ? x0 + trunkW : x0;
        const ex = sx - side * len;
        ctx.strokeStyle = css(nearCol);
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, y + 16);
        ctx.quadraticCurveTo((sx + ex) / 2, y - 10, ex, y);
        ctx.stroke();
        ctx.fillStyle = css(leafCol);
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.arc(ex + side * j * 12 + (hash2(k, j) - 0.5) * 20, y - 8 + (hash2(j, k) - 0.5) * 18,
              12 + hash2(k + j, 7) * 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const leaves = 1 - ramp(midDepth, 1800, 3000);
    if (leaves > 0.01) {
      for (let i = 0; i < 16; i++) {
        const lx = (hash2(i, 51) * w + Math.sin(time * 0.9 + i) * 40 + w) % w;
        const ly = ((hash2(i, 52) * h + time * (25 + hash2(i, 53) * 25) - camTop * 0.3) % h + h) % h;
        if (ly < top) continue;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(time * 2 + i);
        ctx.fillStyle = css(i % 3 ? [196, 140, 60] : [150, 70, 40], 0.75 * leaves);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const flies = ramp(midDepth, 1400, 3000) * (1 - ramp(midDepth, 6300, 7000) * 0.4);
    if (flies > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const n = w < 700 ? 14 : 24;
      for (let i = 0; i < n; i++) {
        const fx = (hash2(i, 61) * w + Math.sin(time * 0.5 + i) * 30 + w) % w;
        const fy = ((hash2(i, 62) * h - camTop * 0.6 + Math.cos(time * 0.7 + i) * 14) % h + h) % h;
        if (fy < top) continue;
        const a = flies * (0.45 + 0.55 * Math.sin(time * 2.1 + i * 1.7));
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10);
        g.addColorStop(0, css([214, 255, 140], a));
        g.addColorStop(1, css([214, 255, 140], 0));
        ctx.fillStyle = g;
        ctx.fillRect(fx - 10, fy - 10, 20, 20);
      }
      ctx.restore();
    }

    const den = ramp(midDepth, 6400, 7000);
    if (den > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 30; i++) {
        const mx = hash2(i, 81) * w;
        const my = ((hash2(i, 82) * h - time * 12 - camTop * 0.2) % h + h) % h;
        ctx.fillStyle = css([255, 200, 90], den * 0.5 * (0.5 + 0.5 * Math.sin(time * 1.7 + i)));
        ctx.fillRect(mx, my, 2, 2);
      }
      ctx.restore();
    }
  }

  /** @param {number} camTop */
  drawRuler(camTop) {
    const {ctx, w, h, ppm} = this;
    const x = w - 14;
    const first = Math.max(0, Math.floor(camTop / ppm / 100) * 100);
    ctx.font = '500 10px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    for (let d = first; d <= (camTop + h) / ppm + 100; d += 100) {
      const y = d * ppm - camTop;
      const major = d % 500 === 0;
      ctx.fillStyle = `rgba(240,236,226,${major ? 0.55 : 0.25})`;
      ctx.fillRect(x - (major ? 10 : 5), y, major ? 10 : 5, 1);
      if (major) ctx.fillText(`${d.toLocaleString('en-US')}m`, x - 14, y + 3.5);
    }
  }

  /**
   * @param {number} now
   * @param {number} camTop
   */
  drawLines(now, camTop) {
    const {ctx, w, ppm} = this;
    const colW = Math.min(480, w - 56);
    const x0 = (w - colW) / 2;
    let prevY = -Infinity;
    ctx.font = '600 12px ui-sans-serif, system-ui, -apple-system, sans-serif';
    for (const line of this.lines) {
      const a = clamp01((now - line.born) / 300);
      if (a <= 0) continue;
      const y = line.depth * ppm - camTop;
      const col = hexToRgb(line.color);
      const lit = line.crossed;
      ctx.globalAlpha = a;
      ctx.strokeStyle = css(lit ? col : [240, 236, 226], lit ? 0.95 : 0.35);
      ctx.lineWidth = lit && line.target ? 2 : 1.25;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + colW, y);
      ctx.stroke();
      ctx.setLineDash([]);
      // Tiers 10 and 15 sit close together; drop the second label below its line.
      const labelY = y - 6 < prevY + 14 ? y + 15 : y - 6;
      prevY = labelY;
      ctx.fillStyle = css(lit ? col : [240, 236, 226], lit ? 1 : 0.6);
      ctx.textAlign = 'left';
      ctx.fillText(line.label, x0, labelY);
      ctx.textAlign = 'right';
      ctx.fillText(line.sub, x0 + colW, labelY);
      ctx.globalAlpha = 1;
    }
  }

  /**
   * @param {number} now
   * @param {number} by Bear screen y.
   */
  drawEffectsBehind(now, by) {
    const {ctx, w, h} = this;
    const t = (now - this.effectAt) / 1000;
    const cx = w / 2;
    if (this.effect === 'archive' && t < 2.6) {
      // Thurtene carnival string lights over a dimmed forest.
      const a = Math.min(1, t / 0.4) * (t > 2 ? 1 - (t - 2) / 0.6 : 1);
      ctx.fillStyle = css([6, 6, 16], 0.45 * a);
      ctx.fillRect(0, 0, w, h);
      const spot = ctx.createRadialGradient(cx, by, 0, cx, by, 140);
      spot.addColorStop(0, css([255, 240, 200], 0.22 * a));
      spot.addColorStop(1, css([255, 240, 200], 0));
      ctx.fillStyle = spot;
      ctx.fillRect(cx - 150, by - 150, 300, 300);
      const colors = [[255, 92, 92], [255, 206, 84], [110, 220, 140], [120, 170, 255], [220, 130, 255]];
      for (let k = 0; k < 13; k++) {
        const f = k / 12;
        const bx = cx - 130 + f * 260;
        const byy = by - 64 - Math.sin(f * Math.PI) * 26;
        const on = Math.sin(t * 9 + k) > -0.2 ? 1 : 0.3;
        ctx.fillStyle = css(colors[k % colors.length], a * on);
        ctx.beginPath();
        ctx.arc(bx, byy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (this.effect === 'uncommon' && t < 1.8) {
      // Paint splashes, after the student-painted Underpass.
      const a = t < 1.2 ? 1 : 1 - (t - 1.2) / 0.6;
      const colors = [[242, 92, 84], [255, 196, 61], [80, 200, 170], [96, 140, 255], [220, 110, 220]];
      for (let k = 0; k < 9; k++) {
        const grow = easeOut(clamp01((t - k * 0.04) / 0.25));
        const sx = cx + (hash2(k, 11) - 0.5) * Math.min(w * 0.8, 420);
        const sy = by + (hash2(k, 12) - 0.5) * 220;
        const r = (14 + hash2(k, 13) * 22) * grow;
        ctx.fillStyle = css(colors[k % colors.length], 0.85 * a);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx - 2, sy, 4, r * 1.6 * grow);
      }
    }
    if (this.effect === 'tryhard' && t < 1.6) {
      const grow = t < 0.6 ? easeOut(t / 0.6) : t > 1.1 ? 1 - (t - 1.1) / 0.5 : 1;
      for (const side of [-1, 1]) {
        const startX = side < 0 ? 0 : w;
        const endX = cx + side * 60;
        ctx.strokeStyle = 'rgba(70,140,70,0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const steps = 30;
        const leaves = [];
        for (let k = 0; k <= steps * grow; k++) {
          const f = k / steps;
          const x = startX + (endX - startX) * f;
          const y = by + Math.sin(f * 9) * 16;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          if (k % 4 === 2) leaves.push([x, y, f]);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(110,190,100,0.95)';
        for (const [x, y, f] of leaves) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(f * 6);
          ctx.beginPath();
          ctx.ellipse(0, -7, 5, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  /**
   * @param {number} now
   * @param {number} by Bear screen y.
   * @param {number} s Bear size.
   */
  drawEffectsFront(now, by, s) {
    const {ctx, w, h} = this;
    const t = (now - this.effectAt) / 1000;
    const cx = w / 2;
    if (this.effect === 'common' && t < 1.8) {
      // Campus bunnies hop past: they are everywhere, like common answers.
      for (let k = 0; k < 3; k++) {
        const f = clamp01((t - k * 0.18) / 1.3);
        if (f <= 0 || f >= 1) continue;
        const x = -30 + f * (w + 60);
        const hop = Math.abs(Math.sin(f * Math.PI * 5)) * 26;
        const y = by + s * 1.1 - hop + k * 10;
        ctx.fillStyle = 'rgba(236,228,214,0.95)';
        ctx.beginPath();
        ctx.ellipse(x, y, 11, 8, 0, 0, Math.PI * 2);
        ctx.moveTo(x + 16, y - 6);
        ctx.arc(x + 10, y - 6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 10, y - 16, 2.4, 7, 0.2, 0, Math.PI * 2);
        ctx.ellipse(x + 14, y - 15, 2.4, 7, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 11, y - 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (this.effect === 'solid' && t < 1.2) {
      const f = t / 1.2;
      ctx.lineWidth = 3;
      ctx.strokeStyle = css([200, 40, 40], 0.7 * (1 - f));
      ctx.beginPath();
      ctx.arc(cx, by, s * (1 + f * 2.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = css([40, 160, 110], 0.7 * (1 - f));
      ctx.beginPath();
      ctx.arc(cx, by, s * (0.8 + f * 1.6), 0, Math.PI * 2);
      ctx.stroke();
    }
    if (this.effect === 'bearillion' && t < 3) {
      const flash = Math.max(0, 1 - t / 0.6);
      if (flash > 0) {
        ctx.fillStyle = css([255, 222, 140], 0.35 * flash);
        ctx.fillRect(0, 0, w, h);
      }
      const a = t > 2.3 ? 1 - (t - 2.3) / 0.7 : 1;
      for (let k = 0; k < 12; k++) {
        const ang = t * 2.2 + (k / 12) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * s * 1.5, by + Math.sin(ang) * s * 1.1);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = css([255, 226, 130], a);
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }
  }
}
