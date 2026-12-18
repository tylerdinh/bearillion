/**
 * @fileoverview Canvas renderer for the Forest Park scene: parallax tree
 * layers, a sky that darkens with depth, trail markers, and the bear.
 */

/** Back-to-front tree layers. */
const LAYERS = [
  {parallax: 0.15, ground: 0.62, scale: 0.36, haze: 0.72, spacing: 38, seed: 11},
  {parallax: 0.35, ground: 0.7, scale: 0.48, haze: 0.48, spacing: 54, seed: 23},
  {parallax: 0.65, ground: 0.78, scale: 0.62, haze: 0.22, spacing: 84, seed: 37},
];

/** Sparse silhouettes that pass in front of the bear. */
const FOREGROUND = {parallax: 1.5, ground: 1.1, scale: 1.25, spacing: 340, seed: 53};

const TRAIL_Y = 0.84;
const BEAR_X = 0.24;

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
 * @param {string} hex Color like '#a1b2c3'.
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
function mixRgb(a, b, t) {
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

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));

/**
 * Blends the palettes of the two zones that bracket a depth.
 * @param {!Array<!Object>} zones Sorted by `from`.
 * @param {number} depth
 * @return {!Object} Palette with rgb arrays and numeric fields.
 */
export function paletteAt(zones, depth) {
  let i = 0;
  while (i < zones.length - 1 && depth >= zones[i + 1].from) i++;
  const a = zones[i];
  const b = zones[Math.min(i + 1, zones.length - 1)];
  // Hold each zone's look for most of its span, then blend into the next.
  const span = b.from - a.from;
  const t = span > 0 ? smooth(clamp01(((depth - a.from) / span - 0.5) / 0.5)) : 0;
  const out = {};
  for (const key of Object.keys(a.palette)) {
    const va = a.palette[key];
    const vb = b.palette[key];
    out[key] = typeof va === 'string' ?
      mixRgb(hexToRgb(va), hexToRgb(vb), t) :
      va + (vb - va) * t;
  }
  return out;
}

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
 * Draws one oak or cedar with its base at (x, y).
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} size Height in px.
 * @param {number} kind Random in [0, 1) choosing the shape.
 * @param {string} leaf
 * @param {string} bark
 */
function drawTree(ctx, x, y, size, kind, leaf, bark) {
  const trunkW = size * 0.08;
  ctx.fillStyle = bark;
  ctx.fillRect(x - trunkW / 2, y - size * 0.45, trunkW, size * 0.45);
  ctx.fillStyle = leaf;
  if (kind < 0.62) {
    const r = size * 0.24;
    const cy = y - size * 0.62;
    ctx.beginPath();
    ctx.arc(x, cy - r * 0.55, r, 0, Math.PI * 2);
    ctx.arc(x - r * 0.75, cy + r * 0.1, r * 0.82, 0, Math.PI * 2);
    ctx.arc(x + r * 0.75, cy + r * 0.15, r * 0.86, 0, Math.PI * 2);
    ctx.arc(x, cy + r * 0.35, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (let k = 0; k < 3; k++) {
      const w = size * (0.36 - k * 0.08);
      const top = y - size * (0.75 + k * 0.17);
      const base = y - size * (0.3 + k * 0.17);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x - w, base);
      ctx.lineTo(x + w, base);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/**
 * Draws the bear in profile, facing right, standing on (0, 0).
 * @param {!CanvasRenderingContext2D} ctx Already translated to the feet.
 * @param {number} s Body height in px.
 * @param {number} walk Walk-cycle phase in radians.
 * @param {number} moving 0..1 how much the legs swing.
 * @param {number} tilt Head tilt in radians.
 * @param {number} shade 0..1 how much night dims the bear.
 * @param {number} gold 0..1 how golden the fur is.
 */
function drawBear(ctx, s, walk, moving, tilt, shade, gold) {
  const tint = (base, night) =>
    mixRgb(mixRgb(base, [214, 168, 72], gold * 0.75), night, shade * (1 - gold * 0.5));
  const fur = css(tint([122, 78, 46], [40, 30, 34]));
  const furDark = css(tint([92, 56, 33], [28, 20, 26]));
  const muzzle = css(tint([196, 154, 112], [70, 58, 60]));
  const scarf = css(mixRgb([165, 20, 23], [80, 20, 26], shade * 0.6));
  const stripe = css(mixRgb([0, 104, 71], [10, 50, 40], shade * 0.6));
  const by = -Math.abs(Math.sin(walk)) * s * 0.03 * moving;
  const swing = Math.sin(walk) * moving;

  const leg = (lx, phase, color) => {
    ctx.save();
    ctx.translate(lx, by - s * 0.34);
    ctx.rotate(phase * 0.45);
    ctx.fillStyle = color;
    fillRoundRect(ctx, -s * 0.07, 0, s * 0.14, s * 0.34, s * 0.06);
    ctx.restore();
  };

  leg(-s * 0.3, -swing, furDark);
  leg(s * 0.22, swing, furDark);

  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-s * 0.05, by - s * 0.52, s * 0.48, s * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-s * 0.52, by - s * 0.62, s * 0.07, 0, Math.PI * 2);
  ctx.fill();

  leg(-s * 0.22, swing, fur);
  leg(s * 0.3, -swing, fur);

  ctx.save();
  ctx.translate(s * 0.48, by - s * 0.78);
  ctx.rotate(tilt);
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(-s * 0.08, -s * 0.2, s * 0.09, 0, Math.PI * 2);
  ctx.arc(s * 0.1, -s * 0.21, s * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.arc(s * 0.1, -s * 0.21, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = muzzle;
  ctx.beginPath();
  ctx.ellipse(s * 0.17, s * 0.06, s * 0.13, s * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1414';
  ctx.beginPath();
  ctx.ellipse(s * 0.28, s * 0.02, s * 0.045, s * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.07, -s * 0.06, s * 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scarf in WashU red with a green stripe.
  ctx.save();
  ctx.translate(s * 0.3, by - s * 0.66);
  ctx.rotate(-0.5);
  ctx.fillStyle = scarf;
  fillRoundRect(ctx, -s * 0.07, -s * 0.16, s * 0.15, s * 0.32, s * 0.05);
  ctx.fillStyle = stripe;
  ctx.fillRect(-s * 0.07, -s * 0.02, s * 0.15, s * 0.04);
  ctx.restore();
  ctx.save();
  ctx.translate(s * 0.2, by - s * 0.7);
  ctx.rotate(-1.9 + Math.sin(walk * 0.7) * 0.15 * moving);
  ctx.fillStyle = scarf;
  fillRoundRect(ctx, -s * 0.045, 0, s * 0.09, s * 0.3, s * 0.03);
  ctx.fillStyle = stripe;
  ctx.fillRect(-s * 0.045, s * 0.2, s * 0.09, s * 0.035);
  ctx.restore();
}

/**
 * A trail post the bear can walk past.
 * @typedef {{depth: number, label: string, sub: string, color: string,
 *     target: boolean, crossed: boolean, born: number}}
 */
let Marker;

/** Animated Forest Park scene bound to one canvas. */
export class Forest {
  /**
   * @param {!HTMLCanvasElement} canvas
   * @param {!Array<!Object>} zones Zone configs with `from` and `palette`.
   */
  constructor(canvas, zones) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.zones = zones;
    this.depth = 0;
    this.target = 0;
    this.walk = 0;
    this.moving = 0;
    this.facing = 1;
    this.gold = 0;
    this.goldTarget = 0;
    /** @type {!Array<!Marker>} */
    this.markers = [];
    this.effect = null;
    this.effectAt = 0;
    this.arrive = null;
    this.homeTrip = null;
    /** @type {?function(!Marker)} */
    this.onCross = null;
    /** @type {?function(number)} */
    this.onDepth = null;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.last = performance.now();
    this.flies = Array.from({length: 26}, (_, i) => ({
      x: hash2(i, 1), y: hash2(i, 2), phase: hash2(i, 3) * 6.28,
    }));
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
    // 1000 m (the best single answer) spans about 60% of the width.
    this.pxPerM = Math.max(0.3, (this.w * 0.6) / 1000);
    this.flyCount = this.w < 700 ? 14 : 26;
  }

  /**
   * Jumps to a depth without walking.
   * @param {number} depth
   */
  setDepth(depth) {
    this.depth = depth;
    this.target = depth;
    this.homeTrip = null;
    this.facing = 1;
  }

  /**
   * Shows a ladder of trail posts ahead of the bear.
   * @param {!Array<{depth: number, label: string, sub: string, color: string,
   *     target: boolean}>} markers
   */
  showMarkers(markers) {
    const now = performance.now();
    this.markers = markers.map((m, i) => ({...m, crossed: false, born: now + i * 70}));
  }

  /** Removes all trail posts. */
  clearMarkers() {
    this.markers = [];
  }

  /**
   * Walks the bear to a depth.
   * @param {number} depth
   * @return {!Promise<void>} Resolves when the bear arrives.
   */
  walkTo(depth) {
    this.target = depth;
    this.facing = 1;
    if (this.reducedMotion) this.depth = depth;
    return new Promise((resolve) => {
      this.arrive = resolve;
    });
  }

  /**
   * Turns around and eases back to the trailhead.
   * @param {number} seconds
   * @return {!Promise<void>}
   */
  walkHome(seconds) {
    this.facing = -1;
    this.clearMarkers();
    return new Promise((resolve) => {
      this.homeTrip = {from: this.depth, start: performance.now(), ms: seconds * 1000, resolve};
    });
  }

  /**
   * Plays a short effect tied to a result.
   * @param {string} kind A tier id, 'miss' or 'reject'.
   */
  play(kind) {
    this.effect = kind;
    this.effectAt = performance.now();
    if (kind === 'golden') this.goldTarget = 1;
  }

  /** Clears per-run state such as the golden fur. */
  resetRun() {
    this.gold = 0;
    this.goldTarget = 0;
    this.effect = null;
    this.clearMarkers();
    this.setDepth(0);
  }

  /** @param {number} now */
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const before = this.depth;

    if (this.homeTrip) {
      const trip = this.homeTrip;
      const t = clamp01((now - trip.start) / trip.ms);
      this.depth = trip.from * (1 - smooth(t));
      this.target = this.depth;
      if (t >= 1) {
        this.homeTrip = null;
        this.facing = 1;
        trip.resolve();
      }
    } else {
      const gap = this.target - this.depth;
      // Walk at a steady pace with a gentle ease at the end.
      const speed = Math.max(60, Math.min(520, Math.abs(gap) * 3));
      const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
      this.depth += step;
      if (Math.abs(this.target - this.depth) < 0.01 && this.arrive) {
        this.depth = this.target;
        const done = this.arrive;
        this.arrive = null;
        done();
      }
    }

    for (const m of this.markers) {
      if (!m.crossed && this.depth >= m.depth - 0.5 && before < m.depth - 0.5) {
        m.crossed = true;
        if (this.onCross) this.onCross(m);
      }
    }
    if (this.depth !== before && this.onDepth) this.onDepth(this.depth);

    const wantMove = Math.abs(this.depth - before) > 0.05 ? 1 : 0;
    this.moving += (wantMove - this.moving) * Math.min(1, dt * 10);
    this.walk += dt * 10 * this.moving;
    this.gold += (this.goldTarget - this.gold) * Math.min(1, dt * 2);
    if (this.w > 0) this.draw(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  /** @param {number} now Milliseconds. */
  draw(now) {
    const {ctx, w, h} = this;
    const time = now / 1000;
    const p = paletteAt(this.zones, this.depth);
    const camX = this.depth * this.pxPerM;
    const bearX = w * BEAR_X;
    const trailY = h * TRAIL_Y;

    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    sky.addColorStop(0, css(p.skyTop));
    sky.addColorStop(1, css(p.skyBottom));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (p.stars > 0.01) {
      for (let i = 0; i < 80; i++) {
        const tw = 0.6 + 0.4 * Math.sin(time * 1.3 + i);
        ctx.fillStyle = css([255, 250, 235], p.stars * tw * hash2(i, 93));
        ctx.fillRect(hash2(i, 91) * w, hash2(i, 92) * h * 0.5, 1.4, 1.4);
      }
    }

    if (p.orbAlpha > 0.01) {
      const ox = w * 0.8;
      const oy = h * p.orbY;
      const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, h * 0.24);
      glow.addColorStop(0, css(p.orb, 0.35 * p.orbAlpha));
      glow.addColorStop(1, css(p.orb, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = css(p.orb, p.orbAlpha);
      ctx.beginPath();
      ctx.arc(ox, oy, h * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    LAYERS.forEach((layer, li) => this.drawLayer(layer, li, p, camX, time));

    const fogGrad = ctx.createLinearGradient(0, h * 0.45, 0, h);
    fogGrad.addColorStop(0, css(p.fog, 0));
    fogGrad.addColorStop(1, css(p.fog, p.fogAlpha));
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = css(p.ground);
    ctx.fillRect(0, trailY - h * 0.03, w, h);
    ctx.fillStyle = css(p.trail);
    ctx.fillRect(0, trailY - h * 0.012, w, h * 0.045);
    for (let i = Math.floor(camX / 34) - 1; i < (camX + w) / 34 + 1; i++) {
      ctx.fillStyle = css(p.trail, 0.45);
      ctx.fillRect(i * 34 - camX, trailY + h * 0.05 + hash2(i, 5) * h * 0.08, 10, 2);
    }

    const bearSize = Math.min(h * 0.2, w * 0.24);
    this.drawMarkers(now, p, bearX + bearSize * 0.6, trailY, bearSize);
    this.drawEffectsBehind(now, bearX, trailY);

    const elapsed = (now - this.effectAt) / 1000;
    let hop = 0;
    let tilt = 0;
    if (this.effect && this.effect !== 'miss' && this.effect !== 'reject' && elapsed < 0.55) {
      const k = this.effect === 'golden' ? 1.6 : this.effect === 'squirrel' ? 0.5 : 1;
      hop = Math.sin((elapsed / 0.55) * Math.PI) * h * 0.05 * k;
      tilt = -0.15 * Math.sin((elapsed / 0.55) * Math.PI);
    } else if (this.effect === 'reject' && elapsed < 0.5) {
      tilt = Math.sin(elapsed * 34) * 0.16 * (1 - elapsed / 0.5);
    } else if (this.effect === 'miss' && elapsed < 1.6) {
      tilt = 0.35 * Math.sin(Math.min(1, elapsed / 0.4) * Math.PI / 2) *
          (elapsed > 1.2 ? 1 - (elapsed - 1.2) / 0.4 : 1);
    }
    if (this.gold > 0.02) {
      const g = ctx.createRadialGradient(bearX, trailY - bearSize * 0.6, 0,
          bearX, trailY - bearSize * 0.6, bearSize * 1.3);
      g.addColorStop(0, css([255, 210, 110], 0.28 * this.gold));
      g.addColorStop(1, css([255, 210, 110], 0));
      ctx.fillStyle = g;
      ctx.fillRect(bearX - bearSize * 1.4, trailY - bearSize * 2, bearSize * 2.8, bearSize * 2.4);
    }
    ctx.save();
    ctx.translate(bearX, trailY + h * 0.01 - hop);
    ctx.scale(this.facing, 1);
    drawBear(ctx, bearSize, this.walk, this.moving, tilt, p.bearShade, this.gold);
    ctx.restore();

    if (p.fireflies > 0.01) this.drawFireflies(p, camX, time);
    this.drawEffectsFront(now, bearX, trailY, bearSize);

    const fgOff = camX * FOREGROUND.parallax;
    const fgFirst = Math.floor((fgOff - 300) / FOREGROUND.spacing);
    const fgLast = Math.ceil((fgOff + w + 300) / FOREGROUND.spacing);
    for (let i = fgFirst; i <= fgLast; i++) {
      if (hash2(i, FOREGROUND.seed) > 0.35) continue;
      drawTree(ctx, i * FOREGROUND.spacing - fgOff, h * FOREGROUND.ground,
          h * FOREGROUND.scale, 0.2, css(p.silhouette), css(p.silhouette));
    }

    const vignette = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.3, w / 2, h * 0.45,
        Math.max(w, h) * 0.75);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, css([0, 0, 0], p.vignette));
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  /**
   * @param {!Object} layer
   * @param {number} li
   * @param {!Object} p
   * @param {number} camX
   * @param {number} time
   */
  drawLayer(layer, li, p, camX, time) {
    const {ctx, w, h} = this;
    const leaf = css(mixRgb(p.leaf, p.fog, layer.haze));
    const bark = css(mixRgb(p.bark, p.fog, layer.haze));
    const off = camX * layer.parallax;
    const gy = h * layer.ground;
    const ridge = (x) => gy - Math.sin((x + off) * 0.004 + li) * h * 0.02;

    ctx.fillStyle = css(mixRgb(p.ground, p.fog, layer.haze * 0.9));
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, ridge(x));
    ctx.lineTo(w, h);
    ctx.fill();

    const first = Math.floor((off - 120) / layer.spacing);
    const last = Math.ceil((off + w + 120) / layer.spacing);
    for (let i = first; i <= last; i++) {
      // Density follows the zone a tree stands in, so trees never pop.
      const treeDepth = (i * layer.spacing) / (layer.parallax * this.pxPerM);
      if (hash2(i, layer.seed) > paletteAt(this.zones, treeDepth).density) continue;
      const x = i * layer.spacing - off + (hash2(i, layer.seed + 1) - 0.5) * layer.spacing * 0.8;
      const size = h * layer.scale * (0.55 + hash2(i, layer.seed + 2) * 0.5);
      drawTree(ctx, x, ridge(x) + 2, size, hash2(i, layer.seed + 3), leaf, bark);
    }

    if (li === 1 && p.eyes > 0.02) {
      for (let i = first; i <= last; i++) {
        if (hash2(i, 77) > 0.2) continue;
        const blink = Math.sin(time * 0.7 + i * 3.1) > 0.93 ? 0.1 : 1;
        const ex = i * layer.spacing - off + 20;
        const ey = gy - h * 0.05 - hash2(i, 78) * h * 0.08;
        ctx.fillStyle = css([255, 214, 120], p.eyes * blink * 0.85);
        ctx.fillRect(ex, ey, 2.4, 2.4);
        ctx.fillRect(ex + 6, ey, 2.4, 2.4);
      }
    }
  }

  /**
   * @param {number} now
   * @param {!Object} p
   * @param {number} anchorX Screen x of the bear's front paws.
   * @param {number} trailY
   * @param {number} bearSize
   */
  drawMarkers(now, p, anchorX, trailY, bearSize) {
    const {ctx, h} = this;
    // Tall enough that labels clear the bear's head.
    const postH = bearSize * 1.25;
    ctx.textAlign = 'center';
    let prevRight = -Infinity;
    let prevRaised = false;
    for (const m of this.markers) {
      const a = clamp01((now - m.born) / 300);
      if (a <= 0) continue;
      const x = anchorX + (m.depth - this.depth) * this.pxPerM;
      if (x < -80 || x > this.w + 80) continue;
      const lit = m.crossed;
      const col = hexToRgb(m.color);
      ctx.globalAlpha = a * (lit || m.target ? 1 : 0.75);

      ctx.strokeStyle = css(lit ? col : [235, 228, 210], lit ? 0.9 : 0.35);
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, trailY + h * 0.03);
      ctx.lineTo(x, trailY - postH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = css(mixRgb([88, 62, 40], p.fog, 0.2));
      ctx.fillRect(x - 2.5, trailY - postH * 0.35, 5, postH * 0.35 + h * 0.02);

      const label = m.label;
      ctx.font = '600 12px ui-sans-serif, system-ui, -apple-system, sans-serif';
      const tw = Math.max(ctx.measureText(label).width, ctx.measureText(m.sub).width) + 16;
      // Close tiers (10 and 15 points) would overlap, so stagger their labels.
      const raised = x - tw / 2 < prevRight + 4 && !prevRaised;
      prevRight = x + tw / 2;
      prevRaised = raised;
      const top = trailY - postH - 34 - (raised ? 38 : 0);
      ctx.fillStyle = lit ? css(col, 0.95) : 'rgba(20,22,24,0.62)';
      fillRoundRect(ctx, x - tw / 2, top, tw, 32, 6);
      ctx.fillStyle = lit ? '#14110d' : css(col);
      ctx.fillText(label, x, top + 14);
      ctx.font = '500 10.5px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.fillStyle = lit ? 'rgba(20,17,13,0.75)' : 'rgba(235,230,220,0.7)';
      ctx.fillText(m.sub, x, top + 26);
      ctx.globalAlpha = 1;
    }
  }

  /**
   * @param {number} now
   * @param {number} bearX
   * @param {number} trailY
   */
  drawEffectsBehind(now, bearX, trailY) {
    const {ctx, w, h} = this;
    const t = (now - this.effectAt) / 1000;
    if (this.effect === 'owl' && t < 2.2) {
      // A pair of large eyes opens in the trees, then blinks shut.
      const a = Math.min(1, t / 0.4) * (t > 1.8 ? 1 - (t - 1.8) / 0.4 : 1);
      const ex = bearX + w * 0.3;
      const ey = h * 0.42;
      const open = Math.min(1, t / 0.3);
      for (const dx of [-14, 14]) {
        ctx.fillStyle = css([255, 200, 80], 0.9 * a);
        ctx.beginPath();
        ctx.ellipse(ex + dx, ey, 9, 9 * open, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css([10, 8, 6], a);
        ctx.beginPath();
        ctx.ellipse(ex + dx, ey, 3.5, 5 * open, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (this.effect === 'fox' && t < 1.4) {
      const x = -60 + (t / 1.4) * (w + 120);
      const y = trailY - h * 0.02;
      ctx.fillStyle = css([226, 112, 58], 0.9);
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 14, y - 14);
      ctx.lineTo(x + 28, y - 10);
      ctx.lineTo(x + 14, y - 5);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x - 24, y - 12, 12, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css([248, 240, 228], 0.9);
      ctx.beginPath();
      ctx.arc(x - 34, y - 15, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.effect === 'peacock' && t < 1.3) {
      // A show-off fan of feathers flares behind the bear.
      const a = Math.sin(clamp01(t / 1.3) * Math.PI);
      const cx = bearX - h * 0.02;
      const cy = trailY - h * 0.08;
      for (let k = 0; k < 9; k++) {
        const ang = -Math.PI + (k / 8) * Math.PI;
        const r = h * 0.22 * a;
        const fx = cx + Math.cos(ang) * r;
        const fy = cy + Math.sin(ang) * r;
        ctx.strokeStyle = css([63, 176, 165], 0.6 * a);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.fillStyle = css([63, 176, 165], 0.8 * a);
        ctx.beginPath();
        ctx.ellipse(fx, fy, 7, 10, ang + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css([40, 70, 160], 0.9 * a);
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * @param {number} now
   * @param {number} bearX
   * @param {number} trailY
   * @param {number} bearSize
   */
  drawEffectsFront(now, bearX, trailY, bearSize) {
    const {ctx, w, h} = this;
    const t = (now - this.effectAt) / 1000;
    if (this.effect === 'golden' && t < 2.4) {
      const flash = Math.max(0, 1 - t / 0.5);
      if (flash > 0) {
        ctx.fillStyle = css([255, 224, 140], 0.35 * flash);
        ctx.fillRect(0, 0, w, h);
      }
      const a = t > 1.8 ? 1 - (t - 1.8) / 0.6 : 1;
      for (let k = 0; k < 10; k++) {
        const ang = t * 2.4 + (k / 10) * Math.PI * 2;
        const sx = bearX + Math.cos(ang) * bearSize * 0.8;
        const sy = trailY - bearSize * 0.6 + Math.sin(ang) * bearSize * 0.45;
        ctx.fillStyle = css([255, 226, 130], a);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-2.5, -2.5, 5, 5);
        ctx.restore();
      }
    }
    if (this.effect === 'owl' && t < 0.6) {
      ctx.fillStyle = css([8, 10, 24], 0.3 * Math.sin((t / 0.6) * Math.PI));
      ctx.fillRect(0, 0, w, h);
    }
  }

  /**
   * @param {!Object} p
   * @param {number} camX
   * @param {number} time
   */
  drawFireflies(p, camX, time) {
    const {ctx, w, h} = this;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.flyCount; i++) {
      const f = this.flies[i];
      const fx = ((f.x * w * 1.4 - camX * 0.8 + Math.sin(time * 0.5 + f.phase) * 30) % w + w) % w;
      const fy = h * (0.35 + f.y * 0.45) + Math.cos(time * 0.8 + f.phase) * 12;
      const a = p.fireflies * (0.5 + 0.5 * Math.sin(time * 2.2 + f.phase));
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 9);
      g.addColorStop(0, css([214, 255, 140], a));
      g.addColorStop(1, css([214, 255, 140], 0));
      ctx.fillStyle = g;
      ctx.fillRect(fx - 9, fy - 9, 18, 18);
    }
    ctx.restore();
  }
}
