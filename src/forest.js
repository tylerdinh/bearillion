/**
 * @fileoverview A paper-cut shadow-box diorama of the walk from WashU across
 * St. Louis, built with three.js. Every layer is an extruded paper
 * silhouette; the bear is a jointed paper puppet. Text labels are DOM
 * elements projected from 3D.
 */

import * as THREE from 'three';

import {LANDMARKS} from './landmarks.js';

/** World units per metre walked. */
const U = 0.07;
const END_M = 7000;
/** Where the land ends and the river begins, in metres. */
const SHORE_M = 7070;
const FOV = 32;
const POST_Z = -0.45;
const SCREEN_BEAR_X = 0.3;
/** Length of one paper sheet; colors step from sheet to sheet. */
const SHEET = 14;
const SHEET_BOTTOM = -3.5;
const EXTRUDE = {depth: 0.1, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01,
  bevelSegments: 1, curveSegments: 6};
const THIN = {...EXTRUDE, depth: 0.05};

/** Paper layers from back to front. `scale` sizes what is cut into them. */
const LAYERS = [
  {key: 'far', z: -5, scale: 1.75, seed: 11},
  {key: 'mid', z: -3.6, scale: 1.65, seed: 23},
  {key: 'near', z: -2.2, scale: 1.7, seed: 37},
  {key: 'hedge', z: -1.05, scale: 0.4, seed: 53},
];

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

const clamp01 = (t) => Math.max(0, Math.min(1, t));
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * Pre-parses zone palettes so blending needs no string work per frame.
 * @param {!Array<!Object>} zones
 * @return {!Array<{from: number, palette: !Object}>}
 */
function parseZones(zones) {
  return zones.map((z) => {
    const palette = {};
    for (const [k, v] of Object.entries(z.palette)) {
      palette[k] = typeof v === 'string' ? new THREE.Color(v) : v;
    }
    return {from: z.from, palette};
  });
}

/**
 * Blends the palettes of the two zones that bracket a distance. Each zone
 * holds its look for most of its stretch, then eases toward the next.
 * @param {!Array<{from: number, palette: !Object}>} zones
 * @param {number} depth Metres walked.
 * @param {!Object=} out Reused result object.
 * @return {!Object}
 */
function paletteAt(zones, depth, out = {}) {
  let i = 0;
  while (i < zones.length - 1 && depth >= zones[i + 1].from) i++;
  const a = zones[i];
  const b = zones[Math.min(i + 1, zones.length - 1)];
  const span = b.from - a.from;
  const raw = span > 0 ? clamp01(((depth - a.from) / span - 0.72) / 0.28) : 0;
  const t = raw * raw * (3 - 2 * raw);
  for (const key of Object.keys(a.palette)) {
    const va = a.palette[key];
    const vb = b.palette[key];
    if (va.isColor) out[key] = (out[key] || new THREE.Color()).copy(va).lerp(vb, t);
    else out[key] = va + (vb - va) * t;
  }
  return out;
}

/**
 * Wavy offset used to make cut edges look hand-cut rather than machined.
 * @param {number} x
 * @param {number} y
 * @param {number} seed
 * @return {number} Roughly in [-1, 1].
 */
function wobble(x, y, seed) {
  return Math.sin(x * 7.3 + y * 3.1 + seed) * 0.6 + Math.sin(x * 17.9 - y * 11.3 + seed * 2.1) * 0.4;
}

/**
 * Redraws a shape's outline with small irregularities, as if cut by hand.
 * Points depend only on position, so shared edges stay matched.
 * @param {!THREE.Shape|!Array<!THREE.Shape>} shape
 * @param {number} amp How far edges wander.
 * @return {!THREE.Shape|!Array<!THREE.Shape>}
 */
function handCut(shape, amp) {
  if (Array.isArray(shape)) return shape.map((one) => handCut(one, amp));
  const {shape: outline, holes} = shape.extractPoints(6);
  const rough = (pts, step, a) => {
    const out = [];
    const n = pts.length - (pts[0].equals(pts[pts.length - 1]) ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % n];
      const len = p0.distanceTo(p1);
      const parts = step ? Math.max(1, Math.ceil(len / step)) : 1;
      for (let k = 0; k < parts; k++) {
        const x = p0.x + ((p1.x - p0.x) * k) / parts;
        const y = p0.y + ((p1.y - p0.y) * k) / parts;
        out.push(new THREE.Vector2(x + wobble(x, y, 1) * a, y + wobble(x, y, 5) * a));
      }
    }
    return out;
  };
  const cut = new THREE.Shape(rough(outline, 0.08, amp));
  cut.holes = holes.map((h) => new THREE.Path(rough(h, 0, amp * 0.4)));
  return cut;
}

/** @return {{color: !THREE.CanvasTexture, bump: !THREE.CanvasTexture}} */
function paperTextures() {
  const size = 512;
  const canvas = () => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return [c, c.getContext('2d')];
  };
  const fibers = (g, n, light, dark) => {
    g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const x = hash2(i, 1) * size;
      const y = hash2(i, 2) * size;
      const a = hash2(i, 3) * Math.PI;
      const len = 5 + hash2(i, 4) * 22;
      g.strokeStyle = hash2(i, 5) > 0.45 ? light : dark;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.6) * len * 0.5, y + Math.sin(a + 0.6) * len * 0.5,
          x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
  };
  const blotches = (g, n, color) => {
    for (let i = 0; i < n; i++) {
      const r = 12 + hash2(i, 11) * 70;
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.save();
      g.translate(hash2(i, 12) * size, hash2(i, 13) * size);
      g.fillStyle = grad;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    }
  };

  const [hc, hg] = canvas();
  const img = hg.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 150 + (hash2(i, 7) - 0.5) * 60;
    img.data.set([v, v, v, 255], i * 4);
  }
  hg.putImageData(img, 0, 0);
  blotches(hg, 140, 'rgba(255,255,255,0.10)');
  fibers(hg, 2200, 'rgba(255,255,255,0.45)', 'rgba(0,0,0,0.35)');

  const [cc, cg] = canvas();
  cg.fillStyle = '#fbf8f2';
  cg.fillRect(0, 0, size, size);
  blotches(cg, 180, 'rgba(110,90,60,0.06)');
  fibers(cg, 1400, 'rgba(255,255,255,0.55)', 'rgba(120,100,80,0.16)');
  for (let i = 0; i < 900; i++) {
    cg.fillStyle = `rgba(80,64,48,${0.1 + hash2(i, 21) * 0.2})`;
    cg.fillRect(hash2(i, 22) * size, hash2(i, 23) * size, 1, 1);
  }

  const wrap = (c, colorSpace) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.2, 0.2);
    tex.colorSpace = colorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  return {color: wrap(cc, THREE.SRGBColorSpace), bump: wrap(hc, THREE.NoColorSpace)};
}

/** Paper core showing at a cut edge: lighter than the face. */
const EDGE_CREAM = new THREE.Color('#fbf5e6');

/**
 * Keeps a paper material's cut-edge color in step with its face.
 * @param {!THREE.Material} mat
 */
function syncEdge(mat) {
  if (mat.userData.edge) mat.userData.edge.color.copy(mat.color).lerp(EDGE_CREAM, 0.6);
}

/**
 * Mesh for an extruded paper piece: faces get the paper, sides the lighter
 * cut edge.
 * @param {!THREE.BufferGeometry} geo
 * @param {!THREE.Material} mat
 * @return {!THREE.Mesh}
 */
function paperMesh(geo, mat) {
  const m = new THREE.Mesh(geo, mat.userData.edge ? [mat, mat.userData.edge] : mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** @return {!THREE.CanvasTexture} A soft round glow. */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- 2D silhouettes ---------- */

/**
 * @param {number} cx
 * @param {number} cy
 * @param {number} rx
 * @param {number=} ry
 * @return {!THREE.Shape}
 */
function ellipse(cx, cy, rx, ry = rx) {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false);
  return s;
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} r
 * @return {!THREE.Shape}
 */
function roundRect(x, y, w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * @param {number} r Outer radius.
 * @return {!THREE.Shape} A five-point star.
 */
function star(r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  return s;
}

/**
 * @param {!Array<!Array<number>>} pts
 * @return {!THREE.Shape}
 */
function poly2(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return s;
}

/**
 * Adds a window grid to a shape as holes.
 * @param {!THREE.Shape} s
 * @param {number} x Left of the wall.
 * @param {number} w
 * @param {number} y0 Bottom of the wall.
 * @param {number} h
 * @param {number} sc Layer scale.
 * @param {number} seed
 * @param {boolean} tall Narrow Gothic windows.
 */
function addWindows(s, x, w, y0, h, sc, seed, tall) {
  const ww = (tall ? 0.09 : 0.12) * sc;
  const wh = (tall ? 0.26 : 0.17) * sc;
  const gx = 0.3 * sc;
  const gy = (tall ? 0.5 : 0.36) * sc;
  const margin = 0.18 * sc;
  const cols = Math.floor((w - 2 * margin + (gx - ww)) / gx);
  const rows = Math.floor((h - 0.45 * sc) / gy);
  if (cols < 1 || rows < 1) return;
  const offset = x + (w - (cols * gx - (gx - ww))) / 2;
  let made = 0;
  for (let r = 0; r < rows && made < 36; r++) {
    for (let c = 0; c < cols && made < 36; c++) {
      if (hash2(seed * 31 + r, c * 17 + seed) > 0.62) continue;
      const hx = offset + c * gx;
      const hy = y0 + 0.3 * sc + r * gy;
      const hole = new THREE.Path();
      hole.moveTo(hx, hy);
      hole.lineTo(hx + ww, hy);
      hole.lineTo(hx + ww, hy + wh);
      hole.lineTo(hx, hy + wh);
      hole.lineTo(hx, hy);
      s.holes.push(hole);
      made++;
    }
  }
}

/** Draws silhouette features along a sheet's top edge, left to right. */
const Cut = {
  /** Pine: stacked tiers on a short trunk. */
  pine(s, x, w, h, b) {
    const c = x + w / 2;
    s.lineTo(c - w * 0.07, b);
    s.lineTo(c - w * 0.07, b + h * 0.12);
    s.lineTo(x, b + h * 0.12);
    s.lineTo(c - w * 0.18, b + h * 0.42);
    s.lineTo(x + w * 0.1, b + h * 0.42);
    s.lineTo(c - w * 0.12, b + h * 0.7);
    s.lineTo(x + w * 0.22, b + h * 0.7);
    s.lineTo(c, b + h);
    s.lineTo(x + w * 0.78, b + h * 0.7);
    s.lineTo(c + w * 0.12, b + h * 0.7);
    s.lineTo(x + w * 0.9, b + h * 0.42);
    s.lineTo(c + w * 0.18, b + h * 0.42);
    s.lineTo(x + w, b + h * 0.12);
    s.lineTo(c + w * 0.07, b + h * 0.12);
    s.lineTo(c + w * 0.07, b);
    s.lineTo(x + w, b);
  },

  /** Oak: a lobed crown on a trunk. */
  oak(s, x, w, h, b) {
    const c = x + w / 2;
    const tw = w * 0.07;
    s.lineTo(c - tw, b);
    s.lineTo(c - tw, b + h * 0.36);
    s.quadraticCurveTo(x + w * 0.08, b + h * 0.3, x + w * 0.04, b + h * 0.56);
    s.quadraticCurveTo(x, b + h * 0.86, x + w * 0.3, b + h * 0.88);
    s.quadraticCurveTo(x + w * 0.36, b + h * 1.06, c + w * 0.04, b + h);
    s.quadraticCurveTo(x + w * 0.86, b + h * 1.04, x + w * 0.88, b + h * 0.74);
    s.quadraticCurveTo(x + w, b + h * 0.52, x + w * 0.8, b + h * 0.4);
    s.quadraticCurveTo(c + w * 0.14, b + h * 0.3, c + tw, b + h * 0.36);
    s.lineTo(c + tw, b);
    s.lineTo(x + w, b);
  },

  /** Bush: a low lumpy mound. */
  bush(s, x, w, h, b) {
    s.quadraticCurveTo(x + w * 0.02, b + h * 0.9, x + w * 0.35, b + h * 0.82);
    s.quadraticCurveTo(x + w * 0.5, b + h * 1.2, x + w * 0.7, b + h * 0.9);
    s.quadraticCurveTo(x + w, b + h * 0.9, x + w, b);
  },

  /** Hill: one smooth swell. */
  hill(s, x, w, h, b) {
    s.quadraticCurveTo(x + w / 2, b + h * 2, x + w, b);
  },

  /** Picket fence. */
  wall(s, x, w, h, b) {
    s.lineTo(x + 0.06, b);
    s.lineTo(x + 0.06, b + h);
    for (let px = x + 0.12; px < x + w - 0.12; px += 0.24) {
      s.lineTo(px, b + h);
      s.lineTo(px, b + h * 1.35);
      s.lineTo(px + 0.06, b + h * 1.35);
      s.lineTo(px + 0.06, b + h);
    }
    s.lineTo(x + w - 0.06, b + h);
    s.lineTo(x + w - 0.06, b);
    s.lineTo(x + w, b);
  },

  /**
   * Building with battlements, a spire or a cornice, and window holes.
   * @param {!THREE.Shape} s
   * @param {number} x
   * @param {number} w
   * @param {number} h
   * @param {number} b
   * @param {{gothic: boolean, gable: boolean, sc: number, seed: number,
   *     windows: boolean}} o
   */
  building(s, x, w, h, b, o) {
    // A slim gap between neighbors: flush walls would run back over the same
    // line, and the hand-cut wobble would make those edges cross.
    const right = x + w;
    x += 0.06;
    w -= 0.12;
    s.lineTo(x, b);
    s.lineTo(x, b + h);
    const sc = o.sc;
    if (o.gable) {
      s.lineTo(x + w * 0.5, b + h + Math.min(w * 0.75, 1.1 * sc));
      s.lineTo(x + w, b + h);
    } else if (o.gothic) {
      const cw = 0.14 * sc;
      for (let px = x; px < x + w - cw * 1.5; px += cw * 2) {
        s.lineTo(px, b + h + cw);
        s.lineTo(px + cw, b + h + cw);
        s.lineTo(px + cw, b + h);
        s.lineTo(px + cw * 2, b + h);
      }
      s.lineTo(x + w, b + h);
    } else if (h > 3.5 * sc && hash2(o.seed, 9) > 0.55) {
      s.lineTo(x + w * 0.3, b + h);
      s.lineTo(x + w * 0.5, b + h + w * 0.45);
      s.lineTo(x + w * 0.7, b + h);
      s.lineTo(x + w, b + h);
    } else {
      s.lineTo(x + w * 0.08, b + h);
      s.lineTo(x + w * 0.08, b + h + 0.08 * sc);
      s.lineTo(x + w * 0.92, b + h + 0.08 * sc);
      s.lineTo(x + w * 0.92, b + h);
      s.lineTo(x + w, b + h);
    }
    s.lineTo(x + w, b);
    s.lineTo(right, b);
    if (o.windows) addWindows(s, x, w, b, h, sc, o.seed, o.gothic);
  },

  /** A Collegiate Gothic gate hall with a central tower and archway. */
  gate(s, x, w, h, b, sc) {
    const c = x + w / 2;
    const tw = 1.5 * sc;
    const cw = 0.14 * sc;
    const crenels = (from, to, y) => {
      for (let px = from; px < to - cw * 1.5; px += cw * 2) {
        s.lineTo(px, y + cw);
        s.lineTo(px + cw, y + cw);
        s.lineTo(px + cw, y);
        s.lineTo(px + cw * 2, y);
      }
      s.lineTo(to, y);
    };
    const t0 = c - tw / 2 - 0.3 * sc;
    const t1 = c + tw / 2 + 0.3 * sc;
    s.lineTo(x, b + h);
    crenels(x, t0, b + h);
    s.lineTo(t0, b + h * 1.95);
    s.lineTo(c - tw / 2, b + h * 1.95);
    s.lineTo(c - tw / 2, b + h * 1.7);
    crenels(c - tw / 2, c + tw / 2, b + h * 1.7);
    s.lineTo(c + tw / 2, b + h * 1.95);
    s.lineTo(t1, b + h * 1.95);
    s.lineTo(t1, b + h);
    crenels(t1, x + w, b + h);
    s.lineTo(x + w, b);
    const arch = new THREE.Path();
    const ar = 0.32 * sc;
    arch.moveTo(c - ar, b + 0.05);
    arch.lineTo(c + ar, b + 0.05);
    arch.lineTo(c + ar, b + h * 0.42);
    arch.absarc(c, b + h * 0.42, ar, 0, Math.PI, false);
    arch.lineTo(c - ar, b + 0.05);
    s.holes.push(arch);
    addWindows(s, x + 0.1, t0 - x - 0.2, b + 0.2, h - 0.3, sc, 5, true);
    addWindows(s, t1 + 0.1, x + w - t1 - 0.2, b + 0.2, h - 0.3, sc, 6, true);
  },
};

/* ---------- The paper bear ---------- */

/**
 * Builds the bear as a jointed paper puppet facing +x, feet at the origin.
 * @param {function(string): !THREE.Material} paper
 * @return {!Object}
 */
function buildBear(paper) {
  const mats = {
    fur: paper('#8a5a36'), dark: paper('#6a4128'), light: paper('#dcb68c'),
    black: paper('#1d1717'),
  };
  const piece = (shape, mat, z, parent) => {
    const m = paperMesh(new THREE.ExtrudeGeometry(handCut(shape, 0.006), THIN), mat);
    m.position.z = z;
    parent.add(m);
    return m;
  };
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const legs = [];
  const leg = (x, z, mat) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.52, z);
    piece(roundRect(-0.12, -0.52, 0.24, 0.56, 0.1), mat, 0, pivot);
    body.add(pivot);
    legs.push(pivot);
  };
  leg(0.36, -0.09, mats.dark);
  leg(-0.38, -0.09, mats.dark);
  piece(ellipse(-0.66, 0.84, 0.1), mats.fur, -0.03, body);
  piece(ellipse(0, 0.7, 0.68, 0.38), mats.fur, 0, body);
  leg(0.32, 0.07, mats.fur);
  leg(-0.42, 0.07, mats.fur);

  const head = new THREE.Group();
  head.position.set(0.58, 1.0, 0.04);
  body.add(head);
  piece(ellipse(0.12, 0.33, 0.11), mats.dark, -0.05, head);
  piece(ellipse(0.06, 0.06, 0.32), mats.fur, 0, head);
  piece(ellipse(-0.08, 0.32, 0.11), mats.fur, 0.04, head);
  piece(ellipse(-0.08, 0.32, 0.055), mats.light, 0.08, head);
  piece(ellipse(0.32, -0.02, 0.17, 0.12), mats.light, 0.05, head);
  piece(ellipse(0.47, 0.02, 0.06, 0.045), mats.black, 0.1, head);
  const eye = new THREE.Group();
  eye.position.set(0.17, 0.12, 0);
  head.add(eye);
  piece(ellipse(0, 0, 0.038), mats.black, 0.09, eye);

  const base = Object.fromEntries(Object.entries(mats).map(([k, m]) => [k, m.color.clone()]));
  return {group, body, head, legs, eye, mats, base};
}

/**
 * A signpost marking where one tier would land.
 * @typedef {{depth: number, label: string, sub: string, color: string,
 *     target: boolean, crossed: boolean, born: number, el: !HTMLElement,
 *     post: !Object}}
 */
let TierLine;

/** The diorama bound to one canvas and one label layer. */
export class Forest {
  /**
   * @param {!HTMLCanvasElement} canvas
   * @param {!HTMLElement} layer Holds labels projected from the scene.
   * @param {!Array<!Object>} zones Zone configs with `from` and `palette`.
   */
  constructor(canvas, layer, zones) {
    this.canvas = canvas;
    this.layer = layer;
    this.zones = parseZones(zones);
    this.pal = {};
    this.depth = 0;
    this.introMix = 1;
    this.tween = null;
    this.viewTween = null;
    this.facing = 0;
    this.walkPhase = 0;
    this.speed = 0;
    this.moving = 0;
    this.lead = 0;
    this.gold = 0;
    this.goldTarget = 0;
    this.mood = 'plain';
    this.effect = null;
    this.effectAt = 0;
    this.sway = new THREE.Vector2();
    this.swayTarget = new THREE.Vector2();
    /** @type {!Array<!TierLine>} */
    this.lines = [];
    /** @type {!Array<{pos: !THREE.Vector3, el: !HTMLElement}>} */
    this.labels = [];
    /** @type {?function(!TierLine)} */
    this.onCross = null;
    /** @type {?function(number)} */
    this.onDepth = null;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.tmp = new THREE.Vector3();
    this.white = new THREE.Color(1, 1, 1);
    this.goldColor = new THREE.Color('#e2b24c');
    this.last = performance.now();

    this.renderer = new THREE.WebGLRenderer({canvas, antialias: true});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    // PCFSoftShadowMap was removed in r186; PCF with a blur radius gives the soft edge.
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color();
    this.scene.fog = new THREE.FogExp2(0xffffff, 0.03);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    this.tex = paperTextures();
    // Scenery past the opening stretch is queued and built a few
    // milliseconds per frame, nearest first, so the first frame is instant.
    this.jobs = [];
    this.eagerX = 24;
    this.camX = 0;
    this.glow = glowTexture();
    this.paperCache = new Map();

    this.buildLights();
    this.backdropMat = this.paper('#f4e9d3', false);
    this.backdropMat.fog = false;
    this.backdrop = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), this.backdropMat);
    this.backdrop.position.z = -6.8;
    this.backdrop.receiveShadow = true;
    this.scene.add(this.backdrop);
    this.buildSheets();
    this.buildGround();
    this.idlers = [];
    this.buildLandmarks();
    this.buildHangings();
    this.buildLamps();
    this.buildParticles();
    this.buildPosts();
    this.buildEffects();
    this.bear = buildBear((hex) => this.paper(hex, false));
    this.scene.add(this.bear.group);

    window.addEventListener('pointermove', (e) => {
      this.swayTarget.set((e.clientX / window.innerWidth - 0.5) * 2,
          (e.clientY / window.innerHeight - 0.5) * 2);
    });
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    requestAnimationFrame((t) => this.frame(t));
  }

  /**
   * Matte cardstock material, shared per color unless asked otherwise.
   * @param {string|!THREE.Color} color
   * @param {boolean=} shared
   * @return {!THREE.MeshStandardMaterial}
   */
  paper(color, shared = true) {
    const key = typeof color === 'string' ? color : `#${color.getHexString()}`;
    if (shared && this.paperCache.has(key)) return this.paperCache.get(key);
    const make = (c, rough) => new THREE.MeshStandardMaterial({color: c, roughness: rough,
      metalness: 0, map: this.tex.color, bumpMap: this.tex.bump, bumpScale: 1.6});
    const mat = make(key, 0.94);
    mat.userData.edge = make(new THREE.Color(key).lerp(EDGE_CREAM, 0.6), 1);
    if (shared) this.paperCache.set(key, mat);
    return mat;
  }

  /**
   * Extrudes a shape into a paper sheet at depth z.
   * @param {!THREE.Shape|!Array<!THREE.Shape>} shape
   * @param {!THREE.Material} mat
   * @param {number} z
   * @param {!Object=} opts
   * @return {!THREE.Mesh}
   */
  sheet(shape, mat, z, opts = EXTRUDE, eager = false) {
    const first = shape.getPoint(0);
    if (!eager && first.x > this.eagerX) {
      this.jobs.push({x: first.x, run: () => this.sheet(shape, mat, z, opts, true)});
      return null;
    }
    const m = paperMesh(new THREE.ExtrudeGeometry(handCut(shape, 0.018), opts), mat);
    // Neighboring sheets sit a hair apart, like separate pieces. (No tilt:
    // geometry is in world coordinates, so any rotation would pivot on the
    // origin and swing distant sheets out of their layer.)
    const jitter = hash2(Math.round(first.x * 10), Math.round(z * 10));
    m.position.z = z + (jitter - 0.5) * 0.04;
    this.scene.add(m);
    return m;
  }

  /* ---------- Scene construction ---------- */

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x887766, 1);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.5);
    this.sun.castShadow = true;
    const size = this.small ? 1024 : 2048;
    this.sun.shadow.mapSize.set(size, size);
    this.sun.shadow.radius = 6;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.camera.near = 0.5;
    this.sun.shadow.camera.far = 50;
    this.scene.add(this.sun, this.sun.target);
    // Warm light between the back sheets, so their edges glow.
    this.backLight = new THREE.PointLight(0xffd6a8, 6, 16, 1.6);
    this.scene.add(this.backLight);
    this.bearLight = new THREE.PointLight(0xffd9a0, 0, 7, 1.6);
    this.scene.add(this.bearLight);
  }

  /** Cuts the background layers into silhouettes along the whole route. */
  buildSheets() {
    const p = {};
    const at = (x) => paletteAt(this.zones, THREE.MathUtils.clamp(x / U, 0, END_M), p);
    const shore = SHORE_M * U;
    const glowDark = new THREE.Color('#2e2a3a');
    const glowWarm = new THREE.Color('#ffd68a');

    for (const layer of LAYERS) {
      const sc = layer.scale;
      const end = layer.key === 'far' ? shore + 40 : shore - 0.6;
      let x = -24;
      let k = 0;
      let sheetStart = x;
      let shape = null;
      let lit = [];
      const awnings = [];
      const roofs = [];
      const open = (from) => {
        shape = new THREE.Shape();
        shape.moveTo(from, SHEET_BOTTOM);
        shape.lineTo(from, 0);
        sheetStart = from;
        lit = [];
      };
      const close = (to) => {
        shape.lineTo(to, 0);
        shape.lineTo(to, SHEET_BOTTOM);
        shape.lineTo(sheetStart, SHEET_BOTTOM);
        at((sheetStart + to) / 2);
        this.sheet(shape, this.paper(p[layer.key].clone()), layer.z);
        if (lit.length) {
          // Warm light behind each building's cut-out windows, brighter as
          // night falls. One quad per building so the sky stays clear.
          const pos = [];
          const z = layer.z - 0.06;
          for (const [bx, bw, bh] of lit) {
            // Match the building's inset so no glow shows between neighbors.
            const x0 = bx + 0.12;
            const x1 = bx + bw - 0.12;
            pos.push(x0, 0, z, x1, 0, z, x1, bh - 0.05, z, x0, 0, z, x1, bh - 0.05, z, x0, bh - 0.05, z);
          }
          const color = glowDark.clone().lerp(glowWarm, p.glow);
          this.later(sheetStart, () => {
            const geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            this.scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color})));
          });
        }
      };
      open(x);

      // Landmarks own some stretches; leave those bare.
      const reserved = LANDMARKS.filter((l) => l.reserve[layer.key]).map((l) => {
        const [a, b] = l.reserve[layer.key];
        const sl = l.scale || 1;
        return [(l.at + (a - l.at) * sl) * U, (l.at + (b - l.at) * sl) * U];
      });

      while (x < end) {
        k++;
        const hold = reserved.find(([a, b]) => x + 2.5 * sc > a && x < b);
        if (hold) {
          shape.lineTo(hold[1], 0);
          x = hold[1];
          continue;
        }
        at(x);
        const r = hash2(k, layer.seed);
        const weights = layer.key === 'hedge' ?
          [['bush', 0.6 + p.trees * 0.5], ['wall', p.city * 0.6], ['gap', 0.45]] :
          [['tree', p.trees], ['building', p.city],
            ['hill', layer.key === 'far' ? p.hills * 0.8 : 0], ['gap', 0.22]];
        const total = weights.reduce((sum, [, wt]) => sum + wt, 0);
        let pick = r * total;
        let kind = 'gap';
        for (const [name, wt] of weights) {
          if (pick < wt) {
            kind = name;
            break;
          }
          pick -= wt;
        }
        const h1 = hash2(k, layer.seed + 1);
        const h2 = hash2(k, layer.seed + 2);
        let w;
        if (kind === 'tree') {
          w = (1.2 + h1 * 0.9) * sc;
          const h = (2.0 + h2 * 1.5) * sc;
          (hash2(k, layer.seed + 3) < 0.55 ? Cut.oak : Cut.pine)(shape, x, w, h, 0);
        } else if (kind === 'building') {
          w = (1.1 + h1 * 1.5) * sc;
          // Keep the street front low and the skyline under One Metropolitan
          // Square, so landmarks behind stay in view.
          const cap = ({far: 7.0, mid: 7.2, near: 7.4}[layer.key] || 1) * (0.78 + 0.22 * h2);
          const h = Math.min(cap, (1.3 + h2 * 1.6 + h2 ** 4 * 2.6) * sc * p.towers);
          Cut.building(shape, x, w, h, 0, {gothic: p.gothic > 0.5, gable: p.gable > 0.5, sc,
            seed: k * 7 + layer.seed, windows: layer.key !== 'hedge'});
          lit.push([x, w, h]);
          if (layer.key === 'near' && p.awnings > 0.5) awnings.push([x, w, k]);
          if (p.gable > 0.5) roofs.push([x + 0.06, w - 0.12, h]);
        } else if (kind === 'hill') {
          w = (5 + h1 * 6) * sc;
          Cut.hill(shape, x, w, (0.9 + h2 * 1.1) * sc, 0);
        } else if (kind === 'bush') {
          w = (0.8 + h1 * 1.2) * sc * 2;
          Cut.bush(shape, x, w, (0.5 + h2 * 0.6) * sc * 1.6, 0);
        } else if (kind === 'wall') {
          w = (1.2 + h1 * 1.6) * sc * 2;
          Cut.wall(shape, x, w, 0.55 * sc, 0);
        } else {
          w = (0.25 + h1 * 0.9) * sc;
          shape.lineTo(x + w, 0);
        }
        x += w;
        if (x - sheetStart > SHEET && x < end) {
          close(x);
          open(x);
        }
      }
      close(x);

      // Steep slate roofs over the South 40's brick halls.
      for (const [rx, rw, rh] of roofs) {
        const rise = Math.min(rw * 0.75, 1.1 * sc);
        this.sheet(poly2([[rx - 0.04, rh - 0.02], [rx + rw + 0.04, rh - 0.02], [rx + rw / 2, rh + rise]]),
            this.paper('#5f6a5b'), layer.z + 0.12);
      }

      // Striped shop awnings along the Loop's storefronts.
      const colors = ['#B8402F', '#3F7F73', '#C9772F'];
      for (const [ax, aw, ak] of awnings) {
        const a = new THREE.Shape();
        const top = 0.95;
        a.moveTo(ax + 0.08, top);
        a.lineTo(ax + aw - 0.08, top);
        a.lineTo(ax + aw - 0.02, top - 0.22);
        for (let px = ax + aw - 0.02; px > ax + 0.1; px -= 0.16) {
          a.quadraticCurveTo(px - 0.08, top - 0.32, px - 0.16, top - 0.22);
        }
        a.lineTo(ax + 0.08, top);
        this.sheet(a, this.paper(colors[ak % colors.length]), layer.z + 0.13);
      }
    }

  }

  /**
   * Cuts each St. Louis landmark with a small paper toolkit. Each landmark is
   * drawn in its own frame, centered on 0, then placed and scaled to its
   * real size (see LANDMARKS for each one's scale).
   */
  buildLandmarks() {
    const glowDark = new THREE.Color('#2e2a3a');
    const glowWarm = new THREE.Color('#ffd68a');
    const p = {};
    const Z = Object.fromEntries(LAYERS.map((l) => [l.key, l.z]));
    for (const landmark of LANDMARKS) {
      this.later(landmark.at * U - 12, () => this.buildLandmark(landmark, glowDark, glowWarm, p, Z));
    }
  }

  /**
   * Cuts one landmark into its own scaled group.
   * @param {!Object} landmark
   * @param {!THREE.Color} glowDark
   * @param {!THREE.Color} glowWarm
   * @param {!Object} p Scratch palette.
   * @param {!Object<string, number>} Z Layer depths.
   */
  buildLandmark(landmark, glowDark, glowWarm, p, Z) {
    {
      const s = landmark.scale || 1;
      const X = landmark.at * U;
      const group = new THREE.Group();
      group.position.x = X;
      group.scale.set(s, s, 1);
      this.scene.add(group);
      const kit = {
        U: U / s,
        Z,
        scene: group,
        /** Cuts a shape from paper of one color, onto the landmark or a parent. */
        cut: (shape, color, z, parent = null) => {
          // Thin card, so stacked details (trim, signs, clock hands) sit proud.
          const m = paperMesh(new THREE.ExtrudeGeometry(handCut(shape, 0.008 / s), {...EXTRUDE, depth: 0.035}),
              this.paper(color, false));
          m.position.z = z;
          m.face = m.material[0] || m.material;
          (parent || group).add(m);
          return m;
        },
        /** Warm light behind cut-out windows, brighter where night has fallen. */
        glow: (x, y, w, h, z, min = 0) => {
          paletteAt(this.zones, THREE.MathUtils.clamp((X + x * s) / U, 0, END_M), p);
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
            color: glowDark.clone().lerp(glowWarm, Math.max(min, p.glow))}));
          m.position.set(x + w / 2, y + h / 2, z - 0.06);
          group.add(m);
        },
        /** A small glowing paper bulb. */
        bulb: (x, y, z, color = '#FFD47A') => {
          const mat = this.paper(color, false);
          mat.emissive.set(color);
          mat.emissiveIntensity = 1.6;
          const m = paperMesh(new THREE.ExtrudeGeometry(handCut(ellipse(0, 0, 0.04), 0.003),
              {...THIN, depth: 0.03}), mat);
          m.position.set(x, y, z);
          m.face = mat;
          group.add(m);
          return m;
        },
        /** Sign lettering painted onto the paper, stacked or in a line. */
        text: (word, x, y, w, h, z, color, vertical = true) => {
          const c = document.createElement('canvas');
          c.width = vertical ? 64 : 320;
          c.height = vertical ? 320 : 64;
          const g = c.getContext('2d');
          g.fillStyle = color;
          g.font = '700 46px Georgia, serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          if (vertical) [...word].forEach((ch, i) => g.fillText(ch, 32, ((i + 0.5) * 320) / word.length));
          else g.fillText(word, 160, 34);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
              new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: 0.9}));
          m.position.set(x, y, z);
          group.add(m);
          return m;
        },
        idle: (fn) => this.idlers.push(fn),
      };
      landmark.build(kit, 0);
    }
  }

  /** The ground strip the bear walks on, the foreground, and the river. */
  buildGround() {
    const p = {};
    const at = (x) => paletteAt(this.zones, THREE.MathUtils.clamp(x / U, 0, END_M), p);
    const shore = SHORE_M * U;
    for (let x0 = -24; x0 < shore; x0 += SHEET) {
      const x1 = Math.min(shore, x0 + SHEET);
      at((x0 + x1) / 2);
      const grassy = p.trees > 0.3 && p.city < 0.5;
      const s = new THREE.Shape();
      s.moveTo(x0, -4);
      s.lineTo(x0, 0.06);
      for (let x = x0 + 0.2; x < x1 - 0.4; x += 0.3) {
        if (grassy && hash2(Math.round(x * 10), 3) > 0.45) {
          s.lineTo(x, 0.06);
          s.lineTo(x + 0.05, 0.16);
          s.lineTo(x + 0.1, 0.07);
          s.lineTo(x + 0.15, 0.13);
          s.lineTo(x + 0.2, 0.06);
        }
      }
      s.lineTo(x1, 0.06);
      s.lineTo(x1, -4);
      s.lineTo(x0, -4);
      this.sheet(s, this.paper(p.ground.clone()), 0.55);

      const f = new THREE.Shape();
      f.moveTo(x0, -4);
      f.lineTo(x0, -0.55);
      let x = x0;
      let k = Math.round(x0 * 7);
      while (x < x1 - 1.6) {
        k++;
        const w = 0.6 + hash2(k, 61) * 0.9;
        if (hash2(k, 62) < 0.45) Cut.bush(f, x, w, 0.45 + hash2(k, 63) * 0.4, -0.55);
        else f.lineTo(x + w, -0.55);
        x += w;
      }
      f.lineTo(x1, -0.55);
      f.lineTo(x1, -4);
      f.lineTo(x0, -4);
      this.sheet(f, this.paper(p.fore.clone()), 1.4);
    }

    // The Mississippi: two wavy sheets of blue paper past the shore.
    this.waves = [];
    for (const [z, y, color] of [[0.55, -0.1, '#2c3d6e'], [1.2, -0.45, '#1f2c55']]) {
      const s = new THREE.Shape();
      s.moveTo(shore, -4);
      s.lineTo(shore, y);
      for (let x = shore; x < shore + 60; x += 0.6) {
        s.quadraticCurveTo(x + 0.3, y + 0.14, x + 0.6, y);
      }
      s.lineTo(shore + 60, -4);
      s.lineTo(shore, -4);
      this.waves.push(this.sheet(s, this.paper(color, false), z, EXTRUDE, true));
    }
  }

  /** Paper clouds on strings, the sun or moon, and paper birds. */
  buildHangings() {
    const p = {};
    const stringMat = new THREE.MeshBasicMaterial({color: '#5a5048'});
    const stringGeo = new THREE.BoxGeometry(0.012, 1, 0.012);
    const cloudShape = (w) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0);
      s.quadraticCurveTo(-w / 2 - 0.1, 0.3, -w * 0.28, 0.32);
      s.quadraticCurveTo(-w * 0.2, 0.72, w * 0.05, 0.58);
      s.quadraticCurveTo(w * 0.22, 0.86, w * 0.34, 0.4);
      s.quadraticCurveTo(w / 2 + 0.12, 0.36, w / 2, 0);
      s.lineTo(-w / 2, 0);
      return s;
    };
    this.clouds = [];
    for (let k = 0; k * 7 < SHORE_M * U + 20; k++) {
      const x = k * 7 - 6 + hash2(k, 71) * 3;
      paletteAt(this.zones, THREE.MathUtils.clamp(x / U, 0, END_M), p);
      const pivot = new THREE.Group();
      pivot.position.set(x, 9.5, -4.3 - hash2(k, 72) * 0.6);
      this.clouds.push({pivot, phase: hash2(k, 75) * 6.28});
      this.scene.add(pivot);
      const cloudColor = p.sky.clone().lerp(this.white, 0.55);
      this.later(x, () => {
        const drop = 3.6 + hash2(k, 73) * 1.4;
        const w = 1.3 + hash2(k, 74) * 1.1;
        const cloud = paperMesh(new THREE.ExtrudeGeometry(handCut(cloudShape(w), 0.012), THIN),
            this.paper(cloudColor));
        cloud.position.y = -drop;
        const str = new THREE.Mesh(stringGeo, stringMat);
        str.scale.y = drop;
        str.position.y = -drop / 2 + 0.3;
        pivot.add(cloud, str);
      });
    }

    this.orbPivot = new THREE.Group();
    this.orbMat = this.paper('#fff6e0', false);
    this.orbMat.emissive.set('#fff2d0');
    this.orbMat.emissiveIntensity = 0.25;
    this.orb = paperMesh(new THREE.ExtrudeGeometry(handCut(ellipse(0, 0, 0.55), 0.01), THIN), this.orbMat);
    this.orbString = new THREE.Mesh(stringGeo, stringMat);
    this.orbPivot.add(this.orb, this.orbString);
    this.scene.add(this.orbPivot);

    const wing = new THREE.Shape();
    wing.moveTo(0, 0);
    wing.quadraticCurveTo(0.12, 0.16, 0.3, 0.05);
    wing.lineTo(0, 0);
    const wingGeo = new THREE.ExtrudeGeometry(wing, {...THIN, depth: 0.02});
    const birdMat = this.paper('#3b3946', false);
    this.birds = Array.from({length: 5}, (_, i) => {
      const g = new THREE.Group();
      const left = new THREE.Mesh(wingGeo, birdMat);
      const right = new THREE.Mesh(wingGeo, birdMat);
      right.scale.x = -1;
      g.add(left, right);
      this.scene.add(g);
      return {g, left, right, seed: i};
    });
  }

  /** Paper streetlamps wherever the route turns to city. */
  buildLamps() {
    const p = {};
    const lampMat = this.paper('#2c2b36', false);
    const lamp = new THREE.Shape();
    lamp.moveTo(-0.03, 0);
    lamp.lineTo(0.03, 0);
    lamp.lineTo(0.03, 1.7);
    lamp.lineTo(0.12, 1.72);
    lamp.lineTo(0.08, 1.86);
    lamp.lineTo(-0.08, 1.86);
    lamp.lineTo(-0.12, 1.72);
    lamp.lineTo(-0.03, 1.7);
    lamp.lineTo(-0.03, 0);
    const geo = new THREE.ExtrudeGeometry(handCut(lamp, 0.004), THIN);
    const heads = [];
    for (let x = 1.5; x < SHORE_M * U - 1; x += 3.1) {
      paletteAt(this.zones, THREE.MathUtils.clamp(x / U, 0, END_M), p);
      if (p.lamps < 0.2) continue;
      const m = paperMesh(geo, lampMat);
      m.position.set(x, 0, -0.8);
      this.scene.add(m);
      heads.push(x, 1.76, -0.72);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(heads), 3));
    this.lampMat = new THREE.PointsMaterial({color: 0xffe0a0, size: 0.9, map: this.glow,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0});
    this.scene.add(new THREE.Points(g, this.lampMat));
  }

  buildParticles() {
    const points = (n, color, size) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const mat = new THREE.PointsMaterial({color, size, map: this.glow, transparent: true,
        depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0});
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      this.scene.add(pts);
      return pts;
    };
    this.flies = points(this.small ? 30 : 60, 0xd6ff8c, 0.16);
    this.stars = points(140, 0xfffbe8, 0.14);
  }

  buildPosts() {
    this.posts = [];
    const postMat = this.paper('#8a6a48', false);
    const sign = new THREE.Shape();
    sign.moveTo(-0.3, 1.36);
    sign.lineTo(0.22, 1.36);
    sign.lineTo(0.36, 1.5);
    sign.lineTo(0.22, 1.64);
    sign.lineTo(-0.3, 1.64);
    sign.lineTo(-0.3, 1.36);
    const postGeo = new THREE.ExtrudeGeometry(handCut(roundRect(-0.04, 0, 0.08, 1.62, 0.02), 0.004), THIN);
    const signGeo = new THREE.ExtrudeGeometry(handCut(sign, 0.006), THIN);
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const post = paperMesh(postGeo, postMat);
      const signMat = this.paper('#efe4cf', false);
      const board = paperMesh(signGeo, signMat);
      board.position.z = 0.05;
      g.add(post, board);
      g.position.z = POST_Z;
      g.visible = false;
      this.scene.add(g);
      this.posts.push({group: g, signMat});
    }
  }

  buildEffects() {
    const fx = {};
    const piece = (shape, mat) => {
      const m = paperMesh(new THREE.ExtrudeGeometry(handCut(shape, 0.005), {...THIN, depth: 0.03}), mat);
      m.visible = false;
      this.scene.add(m);
      return m;
    };
    const bunnyMat = this.paper('#f3ecdc', false);
    const bunny = [ellipse(0, 0.16, 0.2, 0.13), ellipse(0.18, 0.27, 0.1),
      roundRect(0.13, 0.32, 0.05, 0.18, 0.02), roundRect(0.2, 0.32, 0.05, 0.17, 0.02),
      ellipse(-0.2, 0.2, 0.06)];
    fx.bunnies = [0, 1, 2].map(() => piece(bunny, bunnyMat));

    const leaf = new THREE.Shape();
    leaf.moveTo(0, -0.1);
    leaf.quadraticCurveTo(0.08, 0, 0, 0.12);
    leaf.quadraticCurveTo(-0.08, 0, 0, -0.1);
    fx.ivy = Array.from({length: 16}, (_, i) => piece(leaf, this.paper(i % 2 ? '#5fb65a' : '#3f8f47')));

    fx.confetti = Array.from({length: 28}, (_, i) => ({
      mesh: piece(roundRect(-0.04, -0.06, 0.08, 0.12, 0.01), this.paper(i % 2 ? '#a51417' : '#0f6e4a')),
      vx: (hash2(i, 41) - 0.5) * 5, vy: 3 + hash2(i, 42) * 3, spin: (hash2(i, 43) - 0.5) * 12,
    }));

    const paint = ['#f25c54', '#ffc43d', '#50c8aa', '#608cff', '#dc6edc'];
    fx.splats = Array.from({length: 14}, (_, i) => ({
      mesh: piece(ellipse(0, 0, 0.1), this.paper(paint[i % 5])),
      vx: (hash2(i, 3) - 0.25) * 5, vy: 2.5 + hash2(i, 4) * 3,
    }));

    fx.bulbs = Array.from({length: 15}, (_, i) => {
      const mat = this.paper(paint[i % 5], false);
      mat.emissive.set(paint[i % 5]);
      return piece(ellipse(0, 0, 0.07), mat);
    });

    const goldMat = this.paper('#f2c14e', false);
    goldMat.emissive.set('#c98f1e');
    goldMat.emissiveIntensity = 0.6;
    fx.stars = Array.from({length: 10}, () => piece(star(0.12), goldMat));

    // Paper dust kicked up by the paws, and streaks at a full run.
    const dustMat = this.paper('#dccbab', false);
    fx.dust = Array.from({length: 24}, () => ({mesh: piece(ellipse(0, 0, 1), dustMat), born: -1e9}));
    const streakMat = this.paper('#fbf5e6', false);
    fx.streaks = Array.from({length: 6}, () => piece(roundRect(-0.5, -0.02, 1, 0.04, 0.02), streakMat));
    this.nextDust = 0;
    this.fx = fx;
  }

  /**
   * Runs a build step now if it is in the opening stretch, otherwise queues
   * it by position.
   * @param {number} x World x the step builds at.
   * @param {function()} run
   */
  later(x, run) {
    if (x <= this.eagerX) run();
    else this.jobs.push({x, run});
  }

  /**
   * Builds queued scenery: anything near the camera right away, the rest a
   * few milliseconds per frame, nearest first.
   */
  runJobs() {
    if (!this.jobs.length) return;
    if (!this.jobsSorted) {
      this.jobs.sort((a, b) => a.x - b.x);
      this.jobsSorted = true;
    }
    const needed = this.camX + this.visibleW * 1.6 + 8;
    const start = performance.now();
    while (this.jobs.length && (this.jobs[0].x < needed || performance.now() - start < 6)) {
      this.jobs.shift().run();
    }
  }

  /* ---------- Public API ---------- */

  /** Matches the renderer and camera to the canvas's CSS size. */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;
    if (!this.w || !this.h) return;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // Show about 10 units (250 m) across on wide screens; pull back on
    // narrow ones so the bear and the posts ahead still fit.
    this.camDist = THREE.MathUtils.clamp(13.2 / (2 * tanHalf * this.camera.aspect), 14.4, 24);
    this.visibleW = 2 * this.camDist * tanHalf * this.camera.aspect;
    this.camBaseY = 3.1;
    const sc = this.sun.shadow.camera;
    const reach = this.visibleW * 0.9 + 6;
    sc.left = -reach;
    sc.right = reach;
    sc.top = 10;
    sc.bottom = -6;
    sc.updateProjectionMatrix();
  }

  /**
   * Places text labels in the world at their distances.
   * @param {!Array<{depth: number, text: string, kind: string}>} labels
   */
  setLabels(labels) {
    this.layer.replaceChildren();
    let facts = 0;
    const rank = {zone: 0, tick: 1, fact: 2};
    const sorted = [...labels].sort((a, b) => rank[a.kind] - rank[b.kind] || a.depth - b.depth);
    this.labels = sorted.map((l) => {
      const el = document.createElement('div');
      el.className = `world-label world-${l.kind}`;
      el.textContent = l.text;
      this.layer.appendChild(el);
      const y = l.kind === 'zone' ? 6.9 : l.kind === 'tick' ? -0.35 : (facts++ % 2 ? 3.55 : 2.95);
      const z = l.kind === 'tick' ? 0.7 : -1.6;
      return {pos: new THREE.Vector3(l.depth * U, y, z), el};
    });
  }

  /**
   * Moves the camera between the title framing and play.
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
   * Plants a paper signpost ahead of the bear for each tier.
   * @param {!Array<{depth: number, label: string, sub: string, color: string,
   *     target: boolean}>} lines
   */
  showLines(lines) {
    this.clearLines();
    const now = performance.now();
    this.lines = lines.map((l, i) => {
      const el = document.createElement('div');
      el.className = 'post-label';
      const name = document.createElement('span');
      name.textContent = l.label;
      const pts = document.createElement('b');
      pts.textContent = l.sub;
      el.append(name, pts);
      el.style.setProperty('--tier', l.color);
      this.layer.appendChild(el);
      const post = this.posts[i];
      post.group.position.x = l.depth * U;
      post.group.visible = true;
      post.signMat.color.set('#efe4cf');
      post.signMat.emissive.set('#000000');
      syncEdge(post.signMat);
      return {...l, crossed: false, born: now + i * 70, el, post};
    });
  }

  /** Removes the signposts. */
  clearLines() {
    for (const line of this.lines) {
      line.el.remove();
      line.post.group.visible = false;
    }
    this.lines = [];
  }

  /**
   * Runs the bear to a distance.
   * @param {number} depth
   * @param {number} ms
   * @return {!Promise<void>}
   */
  dropTo(depth, ms) {
    if (this.reducedMotion) ms = 200;
    this.mood = 'plain';
    this.facing = 0;
    this.runStart = performance.now();
    return new Promise((resolve) => {
      this.tween = {from: this.depth, to: depth, start: performance.now(), ms, ease: easeInOut,
        resolve: () => {
          this.skidAt = performance.now();
          const x = this.depth * U;
          for (let k = 0; k < 5; k++) this.puff(x + 0.4, 0.1, 0.6 + k * 0.35, 0.16 + k * 0.03);
          resolve();
        }};
    });
  }

  /**
   * Turns around and heads back to campus, then frames the title.
   * @param {number} ms
   * @return {!Promise<void>}
   */
  surface(ms) {
    this.clearLines();
    this.effect = null;
    this.mood = 'plain';
    this.facing = Math.PI;
    return new Promise((resolve) => {
      this.tween = {from: this.depth, to: 0, start: performance.now(), ms, ease: easeInOut,
        resolve: () => {
          this.facing = 0;
          this.setView('intro', 1000).then(resolve);
        }};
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
    this.facing = 0;
  }

  /**
   * Jumps straight to a distance.
   * @param {number} depth
   */
  setDepth(depth) {
    this.tween = null;
    this.depth = depth;
  }

  /* ---------- Per frame ---------- */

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

    const forward = this.depth > before + 0.01;
    for (const line of this.lines) {
      if (!line.crossed && forward && this.depth >= line.depth - 0.5) {
        line.crossed = true;
        line.el.classList.add('lit');
        line.post.signMat.color.set(line.color);
        line.post.signMat.emissive.set(line.color).multiplyScalar(0.25);
        syncEdge(line.post.signMat);
        if (this.onCross) this.onCross(line);
      }
    }
    if (this.depth !== before && this.onDepth && this.facing === 0) this.onDepth(this.depth);

    const unitsPerSec = (Math.abs(this.depth - before) * U) / Math.max(dt, 1e-3);
    this.speed += (unitsPerSec - this.speed) * Math.min(1, dt * 8);
    this.moving += ((this.speed > 0.1 ? 1 : 0) - this.moving) * Math.min(1, dt * 10);
    this.walkPhase += dt * Math.min(32, 7 + this.speed * 1.1) * this.moving;
    this.gold += (this.goldTarget - this.gold) * Math.min(1, dt * 1.5);
    if (this.reducedMotion) this.sway.set(0, 0);
    else this.sway.lerp(this.swayTarget, Math.min(1, dt * 3));

    this.runJobs();
    if (this.w > 0) this.render(now, dt);
    requestAnimationFrame((t) => this.frame(t));
  }

  /**
   * @param {number} now
   * @param {number} dt
   */
  render(now, dt) {
    const time = now / 1000;
    const p = paletteAt(this.zones, this.depth, this.pal);
    const bearX = this.depth * U;
    // Lead the camera ahead of a running bear so upcoming posts come into view.
    // Lead a running bear a little so posts come into view, but never so far
    // that the bear leaves the screen; pull back at speed for more sense of it.
    const leadTarget = this.facing === 0 ? Math.min(this.visibleW * 0.14, this.speed * 0.12) : 0;
    this.lead += (leadTarget - this.lead) * Math.min(1, dt * 2.5);
    const pull = 1 + 0.22 * (this.run || 0);
    this.pull = (this.pull || 1) + (pull - (this.pull || 1)) * Math.min(1, dt * 2);
    const mix = this.introMix;
    const playX = bearX + this.visibleW * (0.5 - SCREEN_BEAR_X) + this.lead;
    const baseX = playX + (bearX - playX) * mix;
    this.camX = baseX;
    // The title view sits a little lower so the bear stays in frame under the buttons.
    const baseY = this.camBaseY - mix * 0.5;
    this.camera.position.set(baseX + this.sway.x * 0.55, baseY - this.sway.y * 0.32, this.camDist * this.pull);
    this.camera.lookAt(baseX + this.sway.x * 0.12, baseY - this.sway.y * 0.06, 0);

    this.scene.background.copy(p.sky);
    this.backdrop.position.set(baseX, 3, -6.8);
    this.backdropMat.color.copy(p.sky);
    this.scene.fog.color.copy(p.sky);
    this.scene.fog.density = p.fog;
    this.hemi.color.copy(p.sky).lerp(this.white, 0.4);
    this.hemi.groundColor.copy(p.ground);
    const light = this.lightScale(now);
    this.hemi.intensity = p.hemi * 0.75 * light;
    this.sun.color.copy(p.light);
    this.sun.intensity = p.lightPower * light;
    this.sun.position.set(baseX - 7, 7.5, 8);
    this.sun.target.position.set(baseX + 1, 1, -2);
    this.backLight.position.set(baseX, 3, -4.3);
    this.backLight.color.copy(p.light).lerp(p.orb, 0.5);
    this.backLight.intensity = 5 + p.glow * 8;

    this.orbPivot.position.set(baseX + this.visibleW * 0.3, 9.5, -4.8);
    const drop = 9.5 - (2.9 + p.orbY * 3.4);
    this.orb.position.y = -drop;
    this.orbString.scale.y = drop;
    this.orbString.position.y = -drop / 2 + 0.4;
    this.orbMat.color.copy(p.orb);
    this.orbMat.emissive.copy(p.orb);
    syncEdge(this.orbMat);
    this.orbPivot.rotation.z = Math.sin(time * 0.6) * 0.025;
    for (const c of this.clouds) c.pivot.rotation.z = Math.sin(time * 0.5 + c.phase) * 0.03;

    for (const bird of this.birds) {
      const t = ((time * (1.2 + bird.seed * 0.15) + bird.seed * 9) % 40) / 40;
      bird.g.visible = p.stars < 0.3;
      bird.g.position.set(baseX - 12 + t * 26,
          4.6 + bird.seed * 0.35 + Math.sin(time + bird.seed) * 0.15, -3 + bird.seed * 0.2);
      const flap = Math.sin(time * 9 + bird.seed) * 0.7;
      bird.left.rotation.x = flap;
      bird.right.rotation.x = flap;
    }
    this.waves.forEach((w, i) => {
      w.position.y = Math.sin(time * 0.8 + i * 1.7) * 0.05;
      w.position.x = Math.sin(time * 0.5 + i) * 0.15;
    });
    this.lampMat.opacity = p.lamps;
    for (const fn of this.idlers) fn(time);

    this.updateParticles(p, baseX, time);
    this.updateBear(now, dt, bearX, p);
    this.updateEffects(now, bearX);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels(now);
  }

  /**
   * Scales the light for effects that dim or flash the scene.
   * @param {number} now
   * @return {number}
   */
  lightScale(now) {
    const t = (now - this.effectAt) / 1000;
    if (this.effect === 'supersenior' && t < 2.6) {
      return 1 - 0.6 * Math.min(1, t / 0.4) * (t > 2 ? 1 - (t - 2) / 0.6 : 1);
    }
    if (this.effect === 'bearillion' && t < 0.7) return 1 + 1.2 * (1 - t / 0.7);
    return 1;
  }

  /**
   * @param {!Object} p
   * @param {number} camX
   * @param {number} time
   */
  updateParticles(p, camX, time) {
    const wrap = (base, period) => camX + ((((base - camX) % period) + period) % period) - period / 2;
    const fly = this.flies.geometry.attributes.position;
    for (let i = 0; i < fly.count; i++) {
      fly.setXYZ(i, wrap(hash2(i, 11) * 40 + Math.sin(time * 0.4 + i) * 0.6, 22),
          0.2 + hash2(i, 12) * 2.6 + Math.sin(time * 0.9 + i * 1.7) * 0.2,
          -2.8 + hash2(i, 13) * 3.2);
    }
    fly.needsUpdate = true;
    this.flies.material.opacity = p.fireflies * (0.7 + 0.3 * Math.sin(time * 2.3));

    const st = this.stars.geometry.attributes.position;
    for (let i = 0; i < st.count; i++) {
      st.setXYZ(i, camX + (hash2(i, 21) - 0.5) * 34, 3.4 + hash2(i, 22) * 6, -6.5);
    }
    st.needsUpdate = true;
    this.stars.material.opacity = p.stars * (0.8 + 0.2 * Math.sin(time * 1.3));
  }

  /**
   * Kicks up a puff of paper dust.
   * @param {number} x
   * @param {number} y
   * @param {number} vx Drift speed; negative drifts behind a right-facing bear.
   * @param {number} size
   */
  puff(x, y, vx, size) {
    const d = this.fx.dust[this.nextDust];
    this.nextDust = (this.nextDust + 1) % this.fx.dust.length;
    Object.assign(d, {born: performance.now(), x, y, vx, size});
  }

  /**
   * @param {number} now
   * @param {number} dt
   * @param {number} bearX
   * @param {!Object} p
   */
  updateBear(now, dt, bearX, p) {
    const b = this.bear;
    const t = (now - this.effectAt) / 1000;
    let hop = 0;
    let spin = 0;
    let headTilt = 0;
    let headShake = 0;
    if (this.mood === 'happy' && t < 0.6) {
      const k = this.effect === 'bearillion' ? 1.6 : this.effect === 'freshman' ? 0.6 : 1;
      hop = Math.sin((t / 0.6) * Math.PI) * 0.35 * k;
    }
    if (this.effect === 'sophomore' && t < 0.9) spin = easeOut(t / 0.9) * Math.PI * 2;
    if (this.mood === 'sad') headTilt = -0.4 * Math.min(1, t / 0.4);
    if (this.effect === 'reject' && t < 0.5) headShake = Math.sin(t * 36) * 0.25 * (1 - t / 0.5);

    // Blend from a walk (diagonal legs) into a gallop (legs in pairs, a
    // moment with all four paws off the ground) as the bear speeds up.
    const run = clamp01((this.speed - 3) / 9) * this.moving;
    const dir = this.facing === 0 ? 1 : -1;
    const ph = this.walkPhase;
    b.group.position.set(bearX, hop, 0);
    if (spin) b.group.rotation.y = spin;
    else b.group.rotation.y += (this.facing - b.group.rotation.y) * Math.min(1, dt * 8);

    const walk = Math.sin(ph) * 0.5;
    const gallop = (offset, amp) => Math.sin(ph + offset) * amp;
    const legs = [
      [walk, gallop(0.35, 0.95)],
      [-walk, gallop(Math.PI * 0.85 + 0.35, 0.9)],
      [-walk, gallop(0, 0.95)],
      [walk, gallop(Math.PI * 0.85, 0.9)],
    ];
    legs.forEach(([w, g], i) => {
      b.legs[i].rotation.z = (w * (1 - run) + g * run) * this.moving;
    });

    const pitch = Math.sin(ph + Math.PI / 2) * 0.16 * run;
    let lean = -0.14 * run + pitch;
    let lift = Math.max(0, Math.sin(ph + 0.6)) * 0.3 * run + Math.abs(Math.sin(ph)) * 0.04 * (1 - run) * this.moving;
    let squash = Math.sin(ph) * run;

    // A crouch before take-off and a lean-back skid when the run ends.
    const sinceStart = (now - (this.runStart || -1e9)) / 1000;
    if (sinceStart < 0.25) {
      const c = Math.sin((sinceStart / 0.25) * Math.PI);
      lean += 0.16 * c;
      squash -= 1.4 * c;
      lift -= 0.05 * c;
    }
    const sinceSkid = (now - (this.skidAt || -1e9)) / 1000;
    if (sinceSkid < 0.5) {
      const k = easeOut(1 - sinceSkid / 0.5);
      lean += 0.25 * k;
      b.legs[0].rotation.z += 0.55 * k;
      b.legs[2].rotation.z += 0.55 * k;
      b.legs[1].rotation.z -= 0.3 * k;
      b.legs[3].rotation.z -= 0.3 * k;
    }
    b.body.position.y = lift;
    b.body.rotation.z = lean;
    b.body.scale.set(1 + squash * 0.08, 1 - squash * 0.07, 1);
    const headTarget = headTilt + headShake - pitch * 0.6 + Math.sin(ph * 2) * 0.05 * run;
    b.head.rotation.z += (headTarget - b.head.rotation.z) * Math.min(1, dt * 14);

    // Dust each time the back paws strike the ground at speed.
    const stride = Math.floor((ph + Math.PI * 0.85) / (Math.PI * 2));
    if (stride !== this.lastStride && run > 0.3) {
      this.puff(bearX - 0.42 * dir, 0.08, -1.6 * dir, 0.12 + run * 0.12);
      this.puff(bearX - 0.3 * dir, 0.12, -0.9 * dir, 0.08 + run * 0.08);
    }
    this.lastStride = stride;
    this.run = run;
    b.eye.scale.y = Math.sin(now / 1000 * 1.3) > 0.985 ? 0.15 : 1;

    for (const key of ['fur', 'dark', 'light']) {
      const mat = b.mats[key];
      mat.color.copy(b.base[key]).lerp(this.goldColor, this.gold * 0.85);
      mat.emissive.copy(this.goldColor).multiplyScalar(this.gold * 0.22);
      syncEdge(mat);
    }
    this.bearLight.position.set(bearX + 0.3, 2.2, 1.2);
    this.bearLight.intensity = p.lamps * 3 + this.gold * 3;
  }

  /**
   * @param {number} now
   * @param {number} bearX
   */
  updateEffects(now, bearX) {
    const fx = this.fx;
    const t = (now - this.effectAt) / 1000;
    const e = this.effect;

    for (const d of fx.dust) {
      const age = (now - d.born) / 650;
      d.mesh.visible = age >= 0 && age < 1;
      if (!d.mesh.visible) continue;
      const r = d.size * Math.sin(Math.min(1, age * 1.4) * Math.PI * 0.5) * (1 - age * 0.7);
      d.mesh.position.set(d.x + d.vx * age * 0.65, d.y + age * 0.35, 0.2);
      d.mesh.scale.set(r, r * 0.8, 1);
    }
    const dir = this.facing === 0 ? 1 : -1;
    fx.streaks.forEach((s, k) => {
      const show = (this.run || 0) > 0.45;
      s.visible = show;
      if (!show) return;
      const len = 0.6 + this.run * 2.2 + Math.sin(now / 60 + k * 1.7) * 0.25;
      s.scale.set(len, 1, 1);
      s.position.set(bearX - dir * (1.1 + len / 2 + (k % 3) * 0.35), 0.35 + k * 0.17, 0.25);
    });

    // Freshman: paper bunnies hop past.
    fx.bunnies.forEach((bun, k) => {
      const f = clamp01((t - k * 0.18) / 1.6);
      bun.visible = e === 'freshman' && f > 0 && f < 1;
      if (bun.visible) bun.position.set(bearX - 3 + f * 8, Math.abs(Math.sin(f * Math.PI * 6)) * 0.35, 0.25);
    });

    // Sophomore: ivy leaves swirl while the bear spins.
    fx.ivy.forEach((leaf, k) => {
      leaf.visible = e === 'sophomore' && t < 1.6;
      if (!leaf.visible) return;
      const ang = t * 5 + (k / fx.ivy.length) * Math.PI * 2;
      const r = 0.3 + easeOut(Math.min(1, t / 0.6)) * 0.9;
      leaf.position.set(bearX + Math.cos(ang) * r, 0.3 + (k / fx.ivy.length) * 1.4 + t * 0.3,
          Math.sin(ang) * r * 0.4 + 0.2);
      leaf.rotation.set(0, 0, ang);
    });

    // Junior: red and green confetti.
    fx.confetti.forEach((c) => {
      c.mesh.visible = e === 'junior' && t < 2;
      if (!c.mesh.visible) return;
      const y = 1.2 + c.vy * t - 3.2 * t * t;
      c.mesh.position.set(bearX + c.vx * t * 0.6 + Math.sin(t * 6 + c.spin) * 0.1, Math.max(0.05, y), 0.3);
      c.mesh.rotation.set(t * c.spin * 0.5, 0, t * c.spin);
    });

    // Senior: paint flies out and sticks to the hedge.
    fx.splats.forEach((s) => {
      s.mesh.visible = e === 'senior' && t < 1.8;
      if (!s.mesh.visible) return;
      const f = Math.min(1, t / 0.45);
      s.mesh.position.set(bearX + s.vx * f * 0.6, 0.9 + s.vy * f * 0.35 - f * f * 0.6, 0.2 - f * 1.1);
      const grow = t > 0.45 ? 1.8 + Math.min(1, (t - 0.45) * 4) * 0.8 : 1;
      s.mesh.scale.set(grow, grow, 1);
    });

    // Super Senior: a string of carnival bulbs while the lights dim.
    fx.bulbs.forEach((bulb, k) => {
      bulb.visible = e === 'supersenior' && t < 2.6;
      if (!bulb.visible) return;
      const f = k / (fx.bulbs.length - 1);
      bulb.position.set(bearX - 1.4 + f * 2.8, 2.25 - Math.sin(f * Math.PI) * 0.45, 0.2);
      bulb.material.emissiveIntensity = Math.sin(t * 9 + k) > -0.2 ? 1.6 : 0.2;
    });

    // One in a Bearillion: gold paper stars orbit the bear.
    fx.stars.forEach((s, k) => {
      s.visible = e === 'bearillion' && t < 3;
      if (!s.visible) return;
      const ang = t * 2.4 + (k / fx.stars.length) * Math.PI * 2;
      s.position.set(bearX + Math.cos(ang) * 1.1, 0.8 + Math.sin(ang * 2) * 0.2 + (k % 3) * 0.25,
          Math.sin(ang) * 0.6 + 0.2);
      s.rotation.z = t * 3;
    });
    if (e === 'bearillion' && t < 1) this.bearLight.intensity += 14 * (1 - t);
    if (e === 'supersenior' && t < 2.6) this.bearLight.intensity += 5 * Math.min(1, t / 0.3);
  }

  /**
   * Projects world labels and post labels to the screen.
   * @param {number} now
   */
  updateLabels(now) {
    const {w, h, tmp} = this;
    this.layer.style.opacity = String(1 - this.introMix);
    // Show labels in priority order, skipping any that would overlap one
    // already placed so nearby facts never pile up.
    const placed = [];
    for (const label of this.labels) {
      tmp.copy(label.pos).project(this.camera);
      let visible = tmp.z < 1 && tmp.x > -1.2 && tmp.x < 1.2;
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (tmp.y * -0.5 + 0.5) * h;
      if (visible) {
        const bw = (label.el.offsetWidth || 160) / 2 + 6;
        const bh = (label.el.offsetHeight || 34) / 2 + 4;
        const box = [x - bw, y - bh, x + bw, y + bh];
        visible = !placed.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]);
        if (visible) placed.push(box);
      }
      label.el.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) label.el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    }
    let prevRight = -Infinity;
    let prevRaised = false;
    for (const line of this.lines) {
      tmp.set(line.depth * U, 1.72, POST_Z).project(this.camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (tmp.y * -0.5 + 0.5) * h;
      const half = (line.el.offsetWidth || 90) / 2;
      // Close tiers (10 and 15) would overlap; lift every other crowded label.
      const raised = x - half < prevRight + 4 && !prevRaised;
      prevRight = x + half;
      prevRaised = raised;
      line.el.style.opacity = String(clamp01((now - line.born) / 300));
      line.el.style.transform =
        `translate(-50%, -100%) translate(${x}px, ${y - (raised ? 40 : 0)}px)`;
    }
  }
}
