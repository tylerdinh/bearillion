/**
 * @fileoverview Paper-cut St. Louis landmarks along the walk, drawn from
 * docs/research/st-louis-locations.md and checked against reference photos
 * in docs/research/landmark-verification.md. Each entry reserves a stretch of a
 * background layer (so the generic silhouettes leave room) and cuts its
 * own pieces of paper. Colors are the research file's approximations.
 */

import * as THREE from 'three';

/**
 * @param {!Array<!Array<number>>} pts
 * @return {!THREE.Shape}
 */
function poly(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return s;
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @return {!THREE.Shape}
 */
function rect(x, y, w, h) {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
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
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @return {!THREE.Path}
 */
function rectHole(x, y, w, h) {
  const p = new THREE.Path();
  p.moveTo(x, y);
  p.lineTo(x + w, y);
  p.lineTo(x + w, y + h);
  p.lineTo(x, y + h);
  p.lineTo(x, y);
  return p;
}

/**
 * A round-topped opening.
 * @param {number} cx
 * @param {number} y0
 * @param {number} w
 * @param {number} h
 * @param {boolean=} hole Path for a hole, or a solid Shape.
 * @return {!THREE.Path|!THREE.Shape}
 */
function arch(cx, y0, w, h, hole = true) {
  const r = w / 2;
  const p = hole ? new THREE.Path() : new THREE.Shape();
  p.moveTo(cx - r, y0);
  p.lineTo(cx + r, y0);
  p.lineTo(cx + r, y0 + h - r);
  p.absarc(cx, y0 + h - r, r, 0, Math.PI, false);
  p.lineTo(cx - r, y0);
  return p;
}

/**
 * A Gothic pointed opening.
 * @param {number} cx
 * @param {number} y0
 * @param {number} w
 * @param {number} h
 * @return {!THREE.Path}
 */
function pointed(cx, y0, w, h) {
  const r = w / 2;
  const p = new THREE.Path();
  p.moveTo(cx - r, y0);
  p.lineTo(cx + r, y0);
  p.lineTo(cx + r, y0 + h * 0.62);
  p.quadraticCurveTo(cx + r, y0 + h * 0.9, cx, y0 + h);
  p.quadraticCurveTo(cx - r, y0 + h * 0.9, cx - r, y0 + h * 0.62);
  p.lineTo(cx - r, y0);
  return p;
}

/**
 * @param {number} cx
 * @param {number} cy
 * @param {number} rx
 * @param {number=} ry
 * @return {!THREE.Shape}
 */
function disc(cx, cy, rx, ry = rx) {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false);
  return s;
}

/**
 * Upper half of an ellipse sitting on y0, as a solid.
 * @param {number} cx
 * @param {number} y0
 * @param {number} rx
 * @param {number} ry
 * @return {!THREE.Shape}
 */
function dome(cx, y0, rx, ry) {
  const s = new THREE.Shape();
  s.moveTo(cx + rx, y0);
  s.absellipse(cx, y0, rx, ry, 0, Math.PI, false);
  s.lineTo(cx + rx, y0);
  return s;
}

/**
 * @param {number} r
 * @return {!THREE.Shape} A five-point star centered on the origin.
 */
function star(r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return poly(pts);
}

/**
 * Punches an even grid of openings into a shape.
 * @param {!THREE.Shape} shape
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} cols
 * @param {number} rows
 * @param {number} ww
 * @param {number} wh
 * @param {string=} kind 'rect', 'arch' or 'pointed'.
 */
function grid(shape, x, y, w, h, cols, rows, ww, wh, kind = 'rect') {
  const gx = w / cols;
  const gy = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hx = x + c * gx + (gx - ww) / 2;
      const hy = y + r * gy + (gy - wh) / 2;
      if (kind === 'arch') shape.holes.push(arch(hx + ww / 2, hy, ww, wh));
      else if (kind === 'pointed') shape.holes.push(pointed(hx + ww / 2, hy, ww, wh));
      else shape.holes.push(rectHole(hx, hy, ww, wh));
    }
  }
}

/**
 * Crenellated top edge from (x0, y) to (x1, y), drawn onto a shape.
 * @param {!THREE.Shape} s
 * @param {number} x0
 * @param {number} x1
 * @param {number} y
 * @param {number} c Merlon size.
 */
function crenels(s, x0, x1, y, c) {
  for (let px = x0; px < x1 - c * 1.5; px += c * 2) {
    s.lineTo(px, y + c);
    s.lineTo(px + c, y + c);
    s.lineTo(px + c, y);
    s.lineTo(px + c * 2, y);
  }
  s.lineTo(x1, y);
}

/**
 * A rectangular block with a crenellated top.
 * @param {number} x
 * @param {number} w
 * @param {number} h
 * @param {number} c
 * @return {!THREE.Shape}
 */
function battlemented(x, w, h, c) {
  const s = new THREE.Shape();
  s.moveTo(x, 0);
  s.lineTo(x, h);
  crenels(s, x, x + w, h, c);
  s.lineTo(x + w, 0);
  s.lineTo(x, 0);
  return s;
}

/**
 * A band along a curve, from its outer edge inward by a varying width.
 * @param {function(number): !Array<number>} curve s in [0, 1] -> [x, y].
 * @param {function(number): number} width s -> band width.
 * @param {number} steps
 * @return {!THREE.Shape}
 */
function band(curve, width, steps = 64) {
  const outer = [];
  const inner = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const [x, y] = curve(s);
    const [x1, y1] = curve(Math.min(1, s + 0.002));
    const [x0, y0] = curve(Math.max(0, s - 0.002));
    let nx = -(y1 - y0);
    let ny = x1 - x0;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    // Normal pointing down/inward for an arch drawn left to right.
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    outer.push([x, y]);
    inner.push([x + nx * width(s), y + ny * width(s)]);
  }
  return poly([...outer, ...inner.reverse()]);
}

/* ---------- The landmarks, in walk order ---------- */
/* Shapes follow docs/research/landmark-verification.md, which compares each
   one against reference photos. */

/**
 * Small diamond (a square on its point), for diaper brickwork.
 * @param {number} cx
 * @param {number} cy
 * @param {number} r
 * @return {!THREE.Shape}
 */
function diamond(cx, cy, r) {
  return poly([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]]);
}

/**
 * A Tudor (four-centred) pointed opening, flatter than a Gothic point.
 * @param {number} cx
 * @param {number} y0
 * @param {number} w
 * @param {number} h
 * @param {boolean=} hole
 * @return {!THREE.Path|!THREE.Shape}
 */
function tudor(cx, y0, w, h, hole = true) {
  const r = w / 2;
  const p = hole ? new THREE.Path() : new THREE.Shape();
  p.moveTo(cx - r, y0);
  p.lineTo(cx + r, y0);
  p.lineTo(cx + r, y0 + h * 0.7);
  p.quadraticCurveTo(cx + r, y0 + h * 0.86, cx + r * 0.4, y0 + h * 0.93);
  p.lineTo(cx, y0 + h);
  p.lineTo(cx - r * 0.4, y0 + h * 0.93);
  p.quadraticCurveTo(cx - r, y0 + h * 0.86, cx - r, y0 + h * 0.7);
  p.lineTo(cx - r, y0);
  return p;
}

/** Clock hands that keep turning, centered on (x, y). */
function clockHands(k, x, y, r, z, color) {
  const minute = k.cut(rect(-r * 0.06, 0, r * 0.12, r * 0.85), color, z);
  const hour = k.cut(rect(-r * 0.08, 0, r * 0.16, r * 0.55), color, z + 0.01);
  for (const hand of [minute, hour]) hand.position.set(x, y, hand.position.z);
  k.idle((t) => {
    minute.rotation.z = -t * 0.5;
    hour.rotation.z = -t * 0.042;
  });
}

/**
 * The South 40 clock, drawn from a photo: a green cast-iron post clock on a
 * tall fluted pedestal with a round clock head and finial, standing in a wide
 * round brick planter with a pale cap and red and white flowers.
 */
function postClock(k, x) {
  const z = -0.75;
  const green = '#1f5a4c';
  const dark = '#174438';
  const gold = '#c9a14a';
  // Planter with its flowers.
  k.cut(rect(x - 1.3, 0, 2.6, 0.42), '#b5513a', z - 0.08);
  k.cut(rect(x - 1.38, 0.42, 2.76, 0.12), '#d9d2c4', z - 0.05);
  const flowers = ['#c8262a', '#f1ece0', '#c8262a', '#8a6fb0', '#f1ece0'];
  for (let i = 0; i < 22; i++) {
    const fx = x - 1.15 + (i / 21) * 2.3;
    k.cut(disc(fx, 0.6 + (i % 3) * 0.03, 0.09 + (i % 2) * 0.02), flowers[i % flowers.length], z - 0.06);
  }
  // Fluted pedestal, capital, column and collar.
  k.cut(poly([[x - 0.25, 0.54], [x + 0.25, 0.54], [x + 0.18, 1.6], [x - 0.18, 1.6]]), green, z);
  for (const fx of [-0.09, 0.09]) k.cut(rect(x + fx - 0.04, 0.72, 0.08, 0.72), dark, z + 0.04);
  k.cut(rect(x - 0.27, 0.54, 0.54, 0.07), gold, z + 0.04);
  k.cut(rect(x - 0.22, 1.6, 0.44, 0.08), green, z + 0.02);
  k.cut(rect(x - 0.06, 1.68, 0.12, 0.95), green, z);
  for (const ry of [1.68, 2.15]) k.cut(rect(x - 0.08, ry, 0.16, 0.05), gold, z + 0.04);
  k.cut(poly([[x - 0.06, 2.55], [x + 0.06, 2.55], [x + 0.2, 2.72], [x - 0.2, 2.72]]), green, z);
  // Clock head, centered on the post.
  k.cut(disc(x, 3.05, 0.38), green, z + 0.02);
  k.cut(disc(x, 3.05, 0.31), gold, z + 0.04);
  k.cut(disc(x, 3.05, 0.29), '#f3ebdd', z + 0.07);
  clockHands(k, x, 3.05, 0.27, z + 0.1, '#1d1d1d');
  // Cap and finial.
  k.cut(dome(x, 3.42, 0.3, 0.14), green, z);
  k.cut(disc(x, 3.62, 0.07), green, z + 0.02);
  k.cut(poly([[x - 0.03, 3.66], [x + 0.03, 3.66], [x, 3.85]]), gold, z + 0.02);
}

/**
 * Bear's Den, at the foot of Zetcher House, drawn from a photo of its front:
 * cream upper floors with tall windows, glass café pavilions framed in green,
 * red and green under grey metal canopies, a tan brick corner tower with a
 * big arched window, string lights, lantern posts and café tables.
 */
function bearsDen(k, x) {
  const z = k.Z.near + 0.05;
  const cream = '#ece4d6';
  // Upper floors.
  const upper = rect(x - 2.0, 0, 3.0, 3.3);
  grid(upper, x - 1.95, 1.4, 2.9, 1.75, 6, 3, 0.24, 0.46);
  k.glow(x - 1.95, 1.4, 2.9, 1.75, z, 0.75);
  k.cut(upper, cream, z);
  for (let c = 0; c <= 6; c++) k.cut(rect(x - 2.0 + c * 0.483 - 0.03, 1.3, 0.06, 1.95), '#f6f1e7', z + 0.04);
  k.cut(rect(x - 2.0, 3.22, 3.0, 0.09), '#d9cfbe', z + 0.04);
  k.cut(rect(x - 2.0, 0, 3.0, 1.3), '#d9cfbe', z + 0.02);
  // Peach section on the left with balconies, and the entrance door under
  // red striped awnings at its foot.
  const left = rect(x - 3.4, 0, 1.4, 3.15);
  grid(left, x - 3.32, 1.35, 1.24, 1.65, 2, 3, 0.3, 0.42);
  left.holes.push(rectHole(x - 2.95, 0.02, 0.5, 0.9));
  k.glow(x - 3.32, 1.35, 1.24, 1.65, z, 0.75);
  k.glow(x - 2.95, 0.02, 0.5, 0.9, z, 0.85);
  k.cut(left, '#e9c9a6', z - 0.01);
  k.cut(rect(x - 3.45, 3.1, 1.5, 0.08), '#d6b48e', z + 0.03);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const rail = rect(x - 3.32 + c * 0.62 + 0.11, 1.42 + r * 0.55, 0.4, 0.14);
      grid(rail, x - 3.32 + c * 0.62 + 0.13, 1.44 + r * 0.55, 0.36, 0.1, 6, 1, 0.035, 0.1);
      k.cut(rail, '#1f2124', z + 0.05);
    }
  }
  const door = rect(x - 2.95, 0.02, 0.5, 0.9);
  door.holes.push(rectHole(x - 2.89, 0.08, 0.17, 0.7), rectHole(x - 2.68, 0.08, 0.17, 0.7));
  k.cut(door, '#2f4a3a', z + 0.06);
  for (const ax of [-3.3, -2.45]) {
    const top = 1.12;
    const aw = poly([[x + ax - 0.06, top], [x + ax + 0.42, top], [x + ax + 0.46, top - 0.24], [x + ax - 0.1, top - 0.24]]);
    k.cut(aw, '#b8402f', z + 0.09);
    for (let st = 0; st < 3; st++) k.cut(rect(x + ax + 0.02 + st * 0.15, top - 0.22, 0.06, 0.2), '#f1e9da', z + 0.12);
  }
  for (const px of [-3.25, -2.3]) {
    k.cut(poly([[x + px - 0.12, 0], [x + px + 0.12, 0], [x + px + 0.15, 0.22], [x + px - 0.15, 0.22]]), '#a0583a', z + 0.25);
    k.cut(disc(x + px, 0.34, 0.17, 0.14), '#4f7a45', z + 0.24);
  }
  // Glass pavilions under hipped metal canopies.
  for (const [x0, w, frame] of [[-1.95, 0.95, '#5f7d62'], [-0.95, 0.8, '#b0322c'], [-0.1, 1.05, '#5f7d62']]) {
    const bay = rect(x + x0, 0, w, 1.0);
    grid(bay, x + x0 + 0.05, 0.06, w - 0.1, 0.86, 3, 2, (w - 0.1) / 3 - 0.06, 0.37);
    k.glow(x + x0 + 0.05, 0.06, w - 0.1, 0.86, z + 0.08, 0.85);
    k.cut(bay, frame, z + 0.12);
    k.cut(poly([[x + x0 - 0.07, 1.0], [x + x0 + w + 0.07, 1.0], [x + x0 + w * 0.62, 1.3],
      [x + x0 + w * 0.38, 1.3]]), '#8a8e90', z + 0.13);
  }
  // Tan brick corner tower with its big arched window.
  const tower = rect(x + 1.0, 0, 1.0, 3.9);
  tower.holes.push(arch(x + 1.5, 1.45, 0.56, 1.15), arch(x + 1.5, 0.1, 0.5, 0.95), arch(x + 1.5, 2.95, 0.3, 0.45));
  k.glow(x + 1.2, 0.1, 0.6, 3.3, z + 0.02, 0.85);
  k.cut(tower, '#c99a6a', z + 0.03);
  k.cut(rect(x + 0.96, 3.55, 1.08, 0.1), '#e6d8c0', z + 0.07);
  k.cut(rect(x + 0.98, 3.82, 1.04, 0.12), '#b8875a', z + 0.07);
  // String lights sagging across the front.
  for (const [y0, sag] of [[1.62, 0.22], [1.45, 0.16]]) {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const span = (t * 3) % 1;
      k.bulb(x - 2.0 + t * 3.0, y0 - Math.sin(span * Math.PI) * sag, z + 0.2, '#ffe3a0');
    }
  }
  // Black lantern posts and café tables out front.
  const front = z + 0.3;
  for (const px of [x - 2.05, x + 0.75, x + 1.75]) {
    k.cut(rect(px - 0.03, 0, 0.06, 1.55), '#1f2124', front);
    k.cut(poly([[px - 0.09, 1.55], [px + 0.09, 1.55], [px + 0.06, 1.75], [px - 0.06, 1.75]]), '#1f2124', front);
    k.bulb(px, 1.63, front + 0.05, '#fff0c0');
  }
  for (const tx of [x - 1.4, x - 0.5, x + 0.35]) {
    k.cut(rect(tx - 0.015, 0, 0.03, 0.3), '#3a3d40', front);
    k.cut(disc(tx, 0.31, 0.17, 0.03), '#e8e4dc', front + 0.02);
    for (const cx of [-0.22, 0.22]) k.cut(rect(tx + cx - 0.05, 0, 0.1, 0.2), '#3a3d40', front - 0.02);
  }
}

/**
 * Brookings Hall: plain wings under long slate roofs with chimneys, and a
 * gate tower framed by four octagonal turrets around a small Tudor arch,
 * up on its hill at the head of a broad two-flight granite stair.
 */
function brookingsHall(k, x) {
  const z = k.Z.mid + 0.05;
  const hill = 0.75;
  const first = k.scene.children.length;
  const granite = '#7d6157';
  const facet = '#6a5048';
  const slate = '#929c9c';
  const lime = '#d8d0c0';
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? x - 4.4 : x + 1.0;
    k.cut(rect(x0 + 0.1, 1.9, 3.2, 0.9), slate, z - 0.08);
    for (let c = 0; c < 3; c++) k.cut(rect(x0 + 0.5 + c * 1.1, 2.6, 0.15, 0.55), granite, z - 0.1);
    const wing = rect(x0, 0, 3.4, 2.0);
    grid(wing, x0 + 0.1, 0.25, 3.2, 1.5, 10, 2, 0.2, 0.4);
    k.glow(x0 + 0.1, 0.2, 3.2, 1.6, z);
    k.cut(wing, granite, z);
    for (const sy of [0.33, 1.08]) k.cut(rect(x0 + 0.1, sy, 3.2, 0.05), lime, z + 0.06);
  }
  // Rear turrets peek up behind the tower.
  for (const tx of [x - 0.55, x + 0.55]) k.cut(battlemented(tx - 0.22, 0.44, 4.05, 0.1), facet, z - 0.04);
  const tower = battlemented(x - 1.0, 2.0, 3.4, 0.15);
  tower.holes.push(tudor(x, 0.02, 0.75, 1.0));
  tower.holes.push(rectHole(x - 0.42, 1.6, 0.35, 0.9), rectHole(x + 0.07, 1.6, 0.35, 0.9));
  k.glow(x - 0.42, 1.6, 0.84, 0.9, z + 0.02);
  k.cut(tower, granite, z + 0.03);
  const surround = tudor(x, 0, 0.98, 1.2, false);
  surround.holes.push(tudor(x, 0.02, 0.75, 1.0));
  k.cut(surround, lime, z + 0.07);
  k.cut(rect(x - 0.48, 1.24, 0.96, 0.24), lime, z + 0.07);
  k.cut(disc(x, 3.05, 0.17), lime, z + 0.07);
  // Front octagonal turrets: a lit face between two darker facets.
  for (const tx of [x - 1.0, x + 1.0]) {
    k.cut(battlemented(tx - 0.25, 0.5, 4.4, 0.1), facet, z + 0.06);
    k.cut(rect(tx - 0.13, 0, 0.26, 4.4), granite, z + 0.09);
    for (let q = 0; q < 6; q++) k.cut(rect(tx - 0.25, 0.15 + q * 0.7, 0.12, 0.2), lime, z + 0.1);
  }
  for (const m of k.scene.children.slice(first)) m.position.y += hill;
  brookingsSteps(k, x, hill, z);
}

/**
 * The lawn Brookings Hall stands on and the stair up to its arch: a lower
 * flight, a landing, and a narrower upper flight between granite cheek walls.
 * @param {!Object} k
 * @param {number} x
 * @param {number} hill Height of the terrace.
 * @param {number} z
 */
function brookingsSteps(k, x, hill, z) {
  const lawn = new THREE.Shape();
  lawn.moveTo(x - 6.4, 0);
  lawn.bezierCurveTo(x - 5.6, 0, x - 5.4, hill, x - 4.5, hill);
  lawn.lineTo(x + 4.5, hill);
  lawn.bezierCurveTo(x + 5.4, hill, x + 5.6, 0, x + 6.4, 0);
  lawn.lineTo(x - 6.4, 0);
  k.cut(lawn, '#7f9862', z + 0.12);
  const landing = hill * 0.5;
  const flights = [[0, landing, 1.35], [landing + 0.08, hill, 0.95]];
  const tread = 0.088;
  for (const [y0, y1, half] of flights) {
    const n = Math.round((y1 - y0) / tread);
    for (let i = 0; i < n; i++) {
      // Each step reads a touch wider than the one above it.
      const w = half + (n - i) * 0.03;
      const y = y0 + (i * (y1 - y0)) / n;
      k.cut(rect(x - w, y, w * 2, (y1 - y0) / n), '#b9ae9c', z + 0.15);
      k.cut(rect(x - w, y + (y1 - y0) / n - 0.025, w * 2, 0.025), '#ddd5c6', z + 0.17);
    }
  }
  k.cut(rect(x - 1.45, landing, 2.9, 0.08), '#ddd5c6', z + 0.15);
  for (const side of [-1, 1]) {
    for (const [y0, y1, half] of [[0, landing + 0.12, 1.6], [landing, hill + 0.12, 1.12]]) {
      const cx = x + side * half;
      k.cut(rect(cx - 0.13, y0, 0.26, y1 - y0), '#7d6157', z + 0.19);
      k.cut(rect(cx - 0.16, y1 - 0.06, 0.32, 0.07), '#d8d0c0', z + 0.21);
    }
  }
}

/**
 * Graham Chapel's front: a low battlemented gable between two octagonal
 * towers with lanterns, a broad traceried window and a pointed door.
 */
function grahamChapel(k, x) {
  const z = k.Z.far + 0.05;
  const granite = '#93594a';
  const lime = '#d8d0c0';
  const face = new THREE.Shape();
  face.moveTo(x - 1.0, 0);
  face.lineTo(x + 1.0, 0);
  face.lineTo(x + 1.0, 2.8);
  // Battlemented raking edges up to the apex and back down.
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    const px = x + 1.0 - (i / steps) * 1.0;
    const py = 2.8 + (i / steps) * 0.6;
    face.lineTo(px + 0.08, py - 0.05);
    face.lineTo(px + 0.08, py + 0.08);
    face.lineTo(px, py + 0.08);
  }
  for (let i = steps - 1; i >= 0; i--) {
    const px = x - 1.0 + ((steps - i) / steps) * 1.0;
    const py = 2.8 + (i / steps) * 0.6;
    face.lineTo(px, py + 0.08);
    face.lineTo(px - 0.08, py + 0.08);
    face.lineTo(px - 0.08, py - 0.05);
  }
  face.lineTo(x - 1.0, 2.8);
  face.lineTo(x - 1.0, 0);
  face.holes.push(tudor(x, 1.1, 1.1, 1.1));
  face.holes.push(tudor(x, 0, 0.4, 0.62));
  k.glow(x - 0.55, 1.1, 1.1, 1.1, z);
  k.cut(face, granite, z);
  for (const mx of [-0.2, 0.2]) k.cut(rect(x + mx - 0.025, 1.1, 0.05, 0.95), granite, z + 0.05);
  k.cut(rect(x - 0.3, 0, 0.6, 0.78), lime, z + 0.03);
  k.cut(tudor(x, 0, 0.36, 0.58, false), '#6b3a20', z + 0.06);
  k.cut(poly([[x - 0.05, 3.45], [x + 0.05, 3.45], [x, 3.85]]), lime, z);
  for (const tx of [x - 1.0, x + 1.0]) {
    const shaft = battlemented(tx - 0.225, 0.45, 3.6, 0.07);
    k.cut(shaft, '#7f4b3f', z + 0.04);
    k.cut(rect(tx - 0.11, 0, 0.22, 3.6), granite, z + 0.07);
    for (let q = 0; q < 5; q++) k.cut(rect(tx - 0.225, 0.2 + q * 0.7, 0.1, 0.18), lime, z + 0.08);
    const lantern = rect(tx - 0.16, 3.6, 0.32, 0.5);
    lantern.holes.push(arch(tx, 3.68, 0.14, 0.32));
    k.cut(lantern, granite, z + 0.04);
    k.cut(poly([[tx - 0.16, 4.1], [tx + 0.16, 4.1], [tx, 4.45]]), granite, z + 0.04);
  }
}

/**
 * The Tivoli: a four-story buff terra-cotta front with brown bands, a fan
 * crest, a full-width marquee and a maroon keyhole blade sign.
 */
function tivoli(k, x) {
  const z = k.Z.near + 0.06;
  const facade = rect(x - 1.3, 0, 2.6, 3.3);
  for (let r = 0; r < 3; r++) {
    for (const bx of [-1.05, -0.35, 0.35]) {
      facade.holes.push(rectHole(x + bx, 1.6 + r * 0.58, 0.22, 0.38), rectHole(x + bx + 0.28, 1.6 + r * 0.58, 0.22, 0.38));
    }
  }
  facade.holes.push(rectHole(x - 1.2, 0.05, 2.4, 0.8));
  k.glow(x - 1.2, 0.05, 2.4, 3.0, z);
  k.cut(facade, '#dcc79b', z);
  for (const by of [1.5, 2.08, 2.66]) k.cut(rect(x - 1.3, by, 2.6, 0.07), '#5b3d2c', z + 0.04);
  const crest = dome(x + 0.6, 3.3, 0.5, 0.5);
  k.cut(crest, '#dcc79b', z);
  for (let f = 0; f < 5; f++) {
    const a = Math.PI * (0.15 + f * 0.175);
    const rib = rect(-0.02, 0, 0.04, 0.42);
    const m = k.cut(rib, '#c4ac7c', z + 0.04);
    m.position.set(x + 0.6, 3.3, m.position.z);
    m.rotation.z = a - Math.PI / 2;
  }
  k.cut(rect(x - 1.3, 0.88, 2.6, 0.48), '#7a2a2e', z + 0.08);
  const bulbs = [];
  for (let b = 0; b < 3; b++) {
    const bx = x - 1.18 + b * 0.82;
    k.cut(rect(bx, 0.96, 0.72, 0.32), '#f1e3c2', z + 0.11);
    for (let i = 0; i < 6; i++) bulbs.push(k.bulb(bx + 0.06 + i * 0.12, 0.92, z + 0.13));
  }
  // Keyhole blade sign: disc above a narrow shaft with a pointed foot.
  const sx = x + 0.6;
  const keyhole = (grow) => {
    const s = new THREE.Shape();
    s.moveTo(sx, 1.38 - grow);
    s.lineTo(sx + 0.18 + grow, 1.5);
    s.lineTo(sx + 0.18 + grow, 3.05);
    s.absarc(sx, 3.25, 0.28 + grow, -Math.atan2(0.2, 0.18), Math.PI + Math.atan2(0.2, 0.18), false);
    s.lineTo(sx - 0.18 - grow, 1.5);
    s.lineTo(sx, 1.38 - grow);
    return s;
  };
  k.cut(keyhole(0.04), '#2f5a3a', z + 0.15);
  k.cut(keyhole(0), '#7a2a2e', z + 0.18);
  k.text('TIVOLI', sx, 2.28, 0.26, 1.4, z + 0.24, '#f1e3c2');
  k.idle((t) => {
    bulbs.forEach((b, i) => {
      b.face.emissiveIntensity = (Math.floor(t * 6) + i) % 3 === 0 ? 0.25 : 1.8;
    });
  });
}

/**
 * Moonrise Hotel: a tan stucco block with cream floor bands, a glass stair
 * tower, and a corner pylon carrying the revolving moon and a blue sign.
 */
function moonrise(k, x) {
  const z = k.Z.mid + 0.05;
  const block = rect(x - 1.2, 0, 2.0, 4.4);
  grid(block, x - 1.1, 0.35, 1.8, 3.85, 4, 7, 0.2, 0.3);
  k.glow(x - 1.1, 0.3, 1.8, 3.9, z);
  k.cut(block, '#cdb79a', z);
  for (let b = 0; b < 8; b++) k.cut(rect(x - 1.2, 0.27 + b * 0.55, 2.0, 0.05), '#ece2cf', z + 0.04);
  k.cut(rect(x - 1.6, 0, 0.4, 4.4), '#7fb5c8', z - 0.02);
  const cap = k.cut(rect(x - 1.62, 4.4, 0.44, 0.3), '#5fd0d0', z - 0.02);
  cap.face.emissive.set('#5fd0d0');
  cap.face.emissiveIntensity = 0.6;
  const pylon = rect(x + 0.8, 0, 0.55, 5.2);
  k.cut(pylon, '#c4ad8f', z + 0.03);
  const sign = poly([[x + 0.95, 1.2], [x + 1.2, 1.2], [x + 1.2, 3.9], [x + 1.075, 4.15], [x + 0.95, 3.9]]);
  const blue = k.cut(sign, '#2a6fd0', z + 0.07);
  blue.face.emissive.set('#2a6fd0');
  blue.face.emissiveIntensity = 0.7;
  k.text('MOONRISE', x + 1.075, 2.6, 0.18, 2.3, z + 0.12, '#eaf4ff');
  const moon = k.cut(disc(0, 0, 0.42), '#d9d6cc', z + 0.06);
  moon.position.set(x + 1.075, 5.62, moon.position.z);
  moon.face.emissive.set('#e6e2d6');
  moon.face.emissiveIntensity = 0.3;
  for (const [cx, cy, r] of [[0.14, 0.12, 0.08], [-0.15, -0.06, 0.1], [0.08, -0.2, 0.05]]) {
    const crater = k.cut(disc(cx, cy, r), '#b9b5aa', 0.03, moon);
    crater.position.z = 0.04;
  }
  k.idle((t) => {
    moon.rotation.y = t * 0.6;
  });
}

/**
 * A Loop trolley (car 001: red with cream), with a clerestory roof and a
 * single-arm pantograph under the wire. It glides back and forth.
 */
function trolley(k, x) {
  const z = -0.64;
  const car = new THREE.Group();
  k.scene.add(car);
  k.cut(roundRect(-1.3, 0.22, 2.6, 0.9, 0.12), '#a3202c', 0, car);
  const upper = rect(-1.2, 0.62, 2.4, 0.43);
  grid(upper, -1.15, 0.66, 2.3, 0.36, 10, 1, 0.16, 0.3, 'arch');
  k.cut(rect(-1.15, 0.64, 2.3, 0.38), '#e8b860', -0.04, car).face.emissive.set('#6a4a10');
  k.cut(upper, '#efe3c8', 0.04, car);
  k.cut(roundRect(-1.28, 1.1, 2.56, 0.12, 0.05), '#6b6e72', 0.02, car);
  k.cut(rect(-0.85, 1.2, 1.7, 0.12), '#6b6e72', 0.01, car);
  for (let i = 0; i < 8; i++) k.cut(rect(-0.78 + i * 0.2, 1.23, 0.12, 0.06), '#e8b860', 0.05, car);
  for (const ex of [-1.18, 1.0]) k.cut(rect(ex, 0.98, 0.18, 0.1), '#2b2a33', 0.06, car);
  k.cut(rect(-1.2, 0.12, 2.4, 0.14), '#2b2a33', 0.05, car);
  const wheels = [-0.95, -0.7, 0.7, 0.95].map((wx) => {
    const w = k.cut(disc(0, 0, 0.08), '#1d1d22', 0.07, car);
    w.position.set(wx, 0.1, 0.07);
    return w;
  });
  // Pantograph: a Z of two arms and a collector bar along the wire.
  const arm1 = k.cut(rect(-0.015, 0, 0.03, 0.36), '#2b2a33', 0.03, car);
  arm1.position.set(-0.05, 1.32, 0.03);
  arm1.rotation.z = -0.7;
  const arm2 = k.cut(rect(-0.015, 0, 0.03, 0.36), '#2b2a33', 0.03, car);
  arm2.position.set(0.2, 1.58, 0.03);
  arm2.rotation.z = 0.7;
  k.cut(rect(-0.2, 1.86, 0.4, 0.035), '#2b2a33', 0.03, car);
  car.position.set(x, 0, z);
  const wire = new THREE.Mesh(new THREE.BoxGeometry(24, 0.014, 0.014),
      new THREE.MeshBasicMaterial({color: '#2b2a33'}));
  wire.position.set(x - 3, 1.91, z);
  k.scene.add(wire);
  k.idle((t) => {
    const s = Math.sin(t * 0.18);
    car.position.x = x + s * 3;
    for (const w of wheels) w.rotation.z = -s * 30;
  });
}

/** Brass Walk of Fame stars, each with its bronze plaque, along the curb. */
function walkOfFame(k, x0) {
  for (let m = 0; m < 950; m += 60) {
    const s = k.cut(star(0.11), '#b9a85a', 0.68);
    s.position.set(x0 + m * k.U, -0.28, s.position.z);
    const plaque = k.cut(rect(-0.09, -0.05, 0.18, 0.1), '#5a5040', 0.68);
    plaque.position.set(x0 + m * k.U + 0.25, -0.3, plaque.position.z);
  }
}

/**
 * Art Hill: a long lawn slope up to the Art Museum (Corinthian portico,
 * pediment with a thermal window, blind wings), with the statue of Saint
 * Louis on a pale plinth in front.
 */
function artHill(k, x) {
  const z = k.Z.mid;
  const stone = '#cfcabd';
  const shade = '#b3ad9f';
  const base = 1.4;
  const portico = rect(x - 1.3, base, 2.6, 1.6);
  grid(portico, x - 1.0, base + 0.15, 2.0, 1.2, 7, 1, 0.12, 1.2);
  k.glow(x - 1.0, base + 0.15, 2.0, 1.2, z - 0.2, 0.15);
  k.cut(portico, stone, z - 0.2);
  k.cut(rect(x - 1.35, base + 1.55, 2.7, 0.14), shade, z - 0.16);
  const attic = rect(x - 1.25, base + 1.69, 2.5, 0.6);
  const thermal = new THREE.Path();
  thermal.moveTo(x + 0.5, base + 1.72);
  thermal.absarc(x, base + 1.72, 0.5, 0, Math.PI, false);
  thermal.lineTo(x + 0.5, base + 1.72);
  attic.holes.push(thermal);
  k.glow(x - 0.5, base + 1.72, 1.0, 0.5, z - 0.22, 0.15);
  k.cut(attic, stone, z - 0.22);
  for (const mx of [-0.25, 0, 0.25]) k.cut(rect(x + mx - 0.015, base + 1.72, 0.03, 0.48), shade, z - 0.17);
  k.cut(poly([[x - 1.4, base + 2.29], [x + 1.4, base + 2.29], [x, base + 2.69]]), stone, z - 0.2);
  for (let i = 0; i < 6; i++) {
    const sx = x - 1.0 + (i / 5) * 2.0;
    k.cut(poly([[sx - 0.04, base + 1.69], [sx + 0.04, base + 1.69], [sx + 0.03, base + 1.9], [sx, base + 1.95],
      [sx - 0.03, base + 1.9]]), shade, z - 0.14);
  }
  for (const side of [-1, 1]) {
    const wx = side < 0 ? x - 3.3 : x + 1.3;
    const wing = rect(wx, base, 2.0, 1.2);
    grid(wing, wx + 0.15, base + 0.9, 1.7, 0.18, 8, 1, 0.1, 0.1);
    k.cut(wing, stone, z - 0.24);
    const endX = side < 0 ? wx - 0.1 : wx + 1.55;
    const end = rect(endX, base, 0.55, 1.35);
    end.holes.push(arch(endX + 0.275, base + 0.3, 0.22, 0.6));
    k.cut(end, stone, z - 0.22);
    k.cut(poly([[endX - 0.05, base + 1.35], [endX + 0.6, base + 1.35], [endX + 0.45, base + 1.5],
      [endX + 0.1, base + 1.5]]), '#c8b68c', z - 0.25);
  }
  const hill = new THREE.Shape();
  hill.moveTo(x - 8, 0);
  hill.bezierCurveTo(x - 6, 0.25, x - 3.5, 1.15, x - 2.4, base + 0.05);
  hill.lineTo(x + 2.4, base + 0.05);
  hill.bezierCurveTo(x + 3.5, 1.15, x + 6, 0.25, x + 8, 0);
  hill.lineTo(x - 8, 0);
  k.cut(hill, '#8DAA5E', z + 0.02);

  // Saint Louis on horseback: a foreleg raised, the sword held upright.
  const sz = z + 0.16;
  const by = base + 0.85;
  k.cut(rect(x - 0.3, base - 0.15, 0.6, 1.0), '#c9c3b5', sz);
  k.cut(rect(x - 0.36, by - 0.06, 0.72, 0.08), '#bdb6a6', sz + 0.03);
  const bronze = '#4b3d32';
  k.cut(disc(x, by + 0.42, 0.42, 0.17), bronze, sz + 0.05);
  k.cut(poly([[x - 0.38, by + 0.4], [x + 0.3, by + 0.4], [x + 0.26, by + 0.18], [x - 0.34, by + 0.18]]), '#5a4a3c', sz + 0.07);
  for (const lx of [-0.3, -0.18, 0.18]) k.cut(rect(x + lx - 0.035, by, 0.07, 0.42), bronze, sz + 0.05);
  k.cut(poly([[x + 0.27, by + 0.3], [x + 0.34, by + 0.3], [x + 0.46, by + 0.16], [x + 0.42, by + 0.12]]), bronze, sz + 0.05);
  k.cut(poly([[x + 0.25, by + 0.5], [x + 0.42, by + 0.88], [x + 0.6, by + 0.85], [x + 0.52, by + 0.72],
    [x + 0.4, by + 0.45]]), bronze, sz + 0.05);
  k.cut(poly([[x - 0.02, by + 0.95], [x - 0.5, by + 0.62], [x - 0.42, by + 0.5], [x + 0.02, by + 0.62]]), '#5a4a3c', sz + 0.06);
  k.cut(rect(x - 0.07, by + 0.52, 0.15, 0.42), bronze, sz + 0.08);
  k.cut(disc(x + 0.01, by + 1.0, 0.08), bronze, sz + 0.08);
  k.cut(poly([[x - 0.06, by + 1.06], [x + 0.08, by + 1.06], [x + 0.06, by + 1.14], [x + 0.01, by + 1.1],
    [x - 0.04, by + 1.14]]), '#8a7448', sz + 0.09);
  k.cut(poly([[x + 0.06, by + 0.88], [x + 0.12, by + 0.9], [x + 0.16, by + 1.18], [x + 0.11, by + 1.2]]), bronze, sz + 0.08);
  k.cut(rect(x + 0.12, by + 1.18, 0.035, 0.55), bronze, sz + 0.09);
  k.cut(rect(x + 0.05, by + 1.3, 0.18, 0.035), bronze, sz + 0.09);
}

/**
 * The Grand Basin: a flat pool with a stone coping, and three fountain
 * groups of one tall jet ringed by short ones.
 */
function grandBasin(k, x) {
  const z = -1.35;
  k.cut(rect(x - 3.6, -0.3, 7.2, 0.68), '#7f97a3', z);
  k.cut(rect(x - 3.7, 0.38, 7.4, 0.08), '#d6cfc0', z + 0.04);
  const jet = (h) => {
    const s = new THREE.Shape();
    s.moveTo(-0.05, 0);
    s.quadraticCurveTo(-0.07, h * 0.55, 0, h);
    s.quadraticCurveTo(0.07, h * 0.55, 0.05, 0);
    s.lineTo(-0.05, 0);
    return s;
  };
  const jets = [];
  [[-2.2, 1.0], [0, 1.25], [2.2, 0.95]].forEach(([dx, tall]) => {
    jets.push(k.cut(jet(tall), '#eaf4f4', z - 0.03));
    jets[jets.length - 1].position.set(x + dx, 0.38, jets[jets.length - 1].position.z);
    for (const sx of [-0.45, -0.25, 0.25, 0.45]) {
      const m = k.cut(jet(0.4), '#eaf4f4', z - 0.02);
      m.position.set(x + dx + sx, 0.38, m.position.z);
      jets.push(m);
    }
  });
  k.idle((t) => {
    jets.forEach((j, i) => {
      j.scale.y = 0.85 + 0.18 * Math.sin(t * 2.6 + i * 1.3);
    });
  });
}

/**
 * The World's Fair Pavilion: two towers with open lookout stages under low
 * hipped tile roofs, joined by a seven-arch arcade.
 */
function pavilion(k, x) {
  const z = k.Z.far + 0.05;
  const stucco = '#e4dfd2';
  const tile = '#a84a32';
  const arcade = rect(x - 2.0, 0, 4.0, 1.3);
  grid(arcade, x - 1.95, 0.05, 3.9, 1.0, 7, 1, 0.38, 0.95, 'arch');
  k.cut(arcade, stucco, z);
  k.cut(poly([[x - 2.15, 1.3], [x + 2.15, 1.3], [x + 1.9, 1.6], [x - 1.9, 1.6]]), tile, z + 0.03);
  for (let b = 0; b < 9; b++) k.cut(rect(x - 2.0 + b * 0.5, 1.22, 0.05, 0.08), '#7a2e2e', z + 0.05);
  for (const tx of [x - 2.3, x + 2.3]) {
    const tower = rect(tx - 0.3, 0, 0.6, 2.6);
    tower.holes.push(arch(tx, 2.05, 0.3, 0.4));
    tower.holes.push(rectHole(tx - 0.07, 0.4, 0.14, 1.1));
    k.cut(tower, stucco, z + 0.02);
    k.cut(disc(tx, 1.75, 0.07), '#c8c0b0', z + 0.05);
    k.cut(poly([[tx - 0.45, 2.6], [tx + 0.45, 2.6], [tx + 0.2, 2.82], [tx - 0.2, 2.82]]), tile, z + 0.04);
    k.cut(poly([[tx - 0.03, 2.82], [tx + 0.03, 2.82], [tx, 2.95]]), tile, z + 0.04);
  }
}

/**
 * The Jewel Box: a tall glass nave with narrow stepped shoulders and thin
 * green mullions on a stone plinth, with a cream Art Deco entrance block.
 */
function jewelBox(k, x) {
  const z = k.Z.near + 0.05;
  const tiers = [[1.6, 1.9], [1.45, 2.3], [1.3, 2.75], [0.95, 3.2]];
  const outline = [[x - 1.6, 0.25]];
  tiers.forEach(([hw, h], i) => {
    if (i) outline.push([x - hw, tiers[i - 1][1]]);
    outline.push([x - hw, h]);
  });
  [...tiers].reverse().forEach(([hw, h], i, arr) => {
    outline.push([x + hw, h]);
    if (i < arr.length - 1) outline.push([x + hw, arr[i + 1][1]]);
  });
  outline.push([x + 1.6, 0.25]);
  const glass = poly(outline);
  const heightAt = (px) => {
    let h = 0;
    for (const [hw, th] of tiers) if (Math.abs(px - x) <= hw) h = th;
    return h;
  };
  // Tall panes; the paper left between them becomes the mullions.
  for (let px = x - 1.52; px + 0.14 < x + 1.52; px += 0.19) {
    const top = Math.min(heightAt(px + 0.01), heightAt(px + 0.13)) - 0.08;
    for (let py = 0.33; py + 0.2 < top; py += 0.73) {
      glass.holes.push(rectHole(px, py, 0.14, Math.min(0.65, top - py)));
    }
  }
  for (const [hw, h] of tiers) k.glow(x - hw + 0.05, 0.3, hw * 2 - 0.1, h - 0.35, z, 0.75);
  k.cut(glass, '#7fb8a0', z);
  k.cut(rect(x - 1.7, 0, 3.4, 0.25), '#b8ad98', z + 0.04);
  const entry = rect(x - 0.7, 0, 1.4, 1.3);
  entry.holes.push(rectHole(x - 0.22, 0.05, 0.44, 0.75));
  k.cut(entry, '#e5c8a3', z + 0.08);
  for (const fx of [-0.5, -0.36, 0.36, 0.5]) k.cut(rect(x + fx - 0.025, 0.1, 0.05, 1.0), '#cdb08a', z + 0.12);
  for (const mx of [-0.43, 0.43]) {
    const oct = [];
    for (let i = 0; i < 8; i++) oct.push([x + mx + Math.cos((i * Math.PI) / 4 + Math.PI / 8) * 0.1,
      1.17 + Math.sin((i * Math.PI) / 4 + Math.PI / 8) * 0.1]);
    k.cut(poly(oct), '#cdb08a', z + 0.12);
  }
}

/**
 * Union Station: the clock tower at the west end with belfry, tile pyramid
 * and spire; a round turret; and a long headhouse under a steep tile roof.
 */
function unionStation(k, x) {
  const z = k.Z.mid + 0.05;
  const stone = '#b7b0a4';
  const tile = '#b25a3c';
  const hall = rect(x + 0.35, 0, 4.5, 1.7);
  grid(hall, x + 0.5, 0.08, 4.2, 0.7, 7, 1, 0.3, 0.6, 'arch');
  grid(hall, x + 0.5, 0.95, 4.2, 0.6, 7, 1, 0.22, 0.4);
  k.glow(x + 0.45, 0.08, 4.3, 1.5, z - 0.03);
  k.cut(hall, stone, z - 0.03);
  k.cut(poly([[x + 0.3, 1.7], [x + 4.9, 1.7], [x + 4.4, 2.9], [x + 0.8, 2.9]]), tile, z - 0.06);
  for (const dx of [1.9, 3.4]) {
    k.cut(poly([[dx + x - 0.25, 2.1], [dx + x + 0.25, 2.1], [dx + x + 0.25, 2.35], [dx + x + 0.15, 2.35],
      [dx + x + 0.15, 2.5], [dx + x - 0.15, 2.5], [dx + x - 0.15, 2.35], [dx + x - 0.25, 2.35]]), stone, z - 0.03);
  }
  const turret = rect(x + 0.45, 0, 0.8, 2.3);
  grid(turret, x + 0.5, 0.5, 0.7, 1.4, 1, 2, 0.2, 0.45, 'arch');
  k.cut(turret, stone, z);
  k.cut(poly([[x + 0.4, 2.3], [x + 1.3, 2.3], [x + 0.85, 3.4]]), tile, z);
  const tower = rect(x - 0.35, 0, 0.7, 4.8);
  tower.holes.push(arch(x - 0.13, 4.25, 0.16, 0.42), arch(x + 0.13, 4.25, 0.16, 0.42));
  grid(tower, x - 0.25, 0.5, 0.5, 2.6, 1, 3, 0.16, 0.5, 'arch');
  k.glow(x - 0.25, 0.5, 0.5, 4.2, z + 0.02);
  k.cut(tower, stone, z + 0.02);
  k.cut(disc(x, 3.4, 0.2), '#f3ebdd', z + 0.06);
  clockHands(k, x, 3.4, 0.2, z + 0.1, '#2a2a2a');
  for (const px of [x - 0.35, x + 0.35]) k.cut(poly([[px - 0.06, 4.8], [px + 0.06, 4.8], [px, 5.05]]), stone, z + 0.04);
  k.cut(poly([[x - 0.42, 4.8], [x + 0.42, 4.8], [x, 5.72]]), tile, z + 0.03);
  k.cut(rect(x - 0.015, 5.7, 0.03, 0.3), '#c9a14a', z + 0.03);
}

/**
 * One Metropolitan Square: pinkish-tan granite with two setbacks, dark
 * glass at the corners, and a short copper hipped crown with corner peaks.
 */
function metSquare(k, x) {
  const z = k.Z.far + 0.05;
  const granite = '#a48e7c';
  const sections = [[1.0, 0, 2.0], [0.88, 2.0, 2.0], [0.76, 4.0, 1.7]];
  for (const [hw, y0, h] of sections) {
    const s = rect(x - hw, y0, hw * 2, h);
    grid(s, x - hw + 0.18, y0 + 0.15, hw * 2 - 0.36, h - 0.3, 5, 5, 0.12, 0.2);
    k.glow(x - hw + 0.15, y0 + 0.1, hw * 2 - 0.3, h - 0.2, z);
    k.cut(s, granite, z);
    for (const ex of [x - hw, x + hw - 0.1]) k.cut(rect(ex, y0, 0.1, h), '#3a4048', z + 0.04);
  }
  for (const ex of [x - 0.71, x + 0.71]) k.cut(poly([[ex - 0.05, 5.55], [ex + 0.05, 5.55], [ex, 5.7]]), '#3a4048', z + 0.05);
  k.cut(poly([[x - 0.82, 5.7], [x + 0.82, 5.7], [x + 0.6, 6.2], [x - 0.6, 6.2]]), '#8cc4b0', z + 0.02);
  for (const px of [x - 0.68, x + 0.68]) k.cut(poly([[px - 0.12, 6.0], [px + 0.12, 6.0], [px, 6.35]]), '#8cc4b0', z + 0.03);
}

/**
 * The Eagleton Courthouse: a pale cream tower with a dark glass spine, a
 * colonnaded top story and drum, under a shallow gray dome.
 */
function eagleton(k, x) {
  const z = k.Z.far + 0.08;
  const cream = '#e8e0d2';
  const tower = rect(x - 1.0, 0, 2.0, 4.8);
  grid(tower, x - 0.9, 0.3, 0.6, 3.8, 3, 10, 0.1, 0.2);
  grid(tower, x + 0.3, 0.3, 0.6, 3.8, 3, 10, 0.1, 0.2);
  grid(tower, x - 0.9, 4.35, 1.8, 0.38, 12, 1, 0.07, 0.34);
  k.glow(x - 0.9, 0.3, 1.8, 4.45, z);
  k.cut(tower, cream, z);
  k.cut(rect(x - 0.15, 0.3, 0.3, 4.0), '#3a4048', z + 0.04);
  const drum = rect(x - 0.55, 4.8, 1.1, 0.7);
  grid(drum, x - 0.5, 4.88, 1.0, 0.54, 8, 1, 0.06, 0.5);
  k.glow(x - 0.5, 4.88, 1.0, 0.54, z - 0.01);
  k.cut(drum, cream, z - 0.01);
  k.cut(dome(x, 5.5, 0.58, 0.28), '#8e9aa6', z);
}

/**
 * Busch Stadium's street front: flat-topped brick piers with arched
 * windows, dark steel between them, a steel-arch gate, and lattice light
 * masts behind.
 */
function stadium(k, x) {
  const z = k.Z.mid + 0.05;
  const steel = '#2b302e';
  const infill = rect(x - 4.5, 0, 9.0, 1.8);
  k.cut(infill, steel, z - 0.04);
  for (const dy of [0.7, 1.35]) k.cut(rect(x - 4.5, dy, 9.0, 0.05), '#4a514e', z - 0.01);
  for (let i = 0; i < 5; i++) {
    const px = x - 4.5 + i * 2.025;
    const pier = rect(px, 0, 0.9, 2.4);
    pier.holes.push(arch(px + 0.45, 0.35, 0.4, 1.3));
    k.glow(px + 0.25, 0.35, 0.4, 1.3, z, 0.6);
    k.cut(pier, '#9A4A3A', z);
    k.cut(rect(px - 0.04, 2.36, 0.98, 0.08), '#d9cdb8', z + 0.04);
  }
  const ax0 = x - 4.5 + 2 * 2.025 + 0.9;
  const ax1 = ax0 + 1.125;
  k.cut(band((s) => [ax0 + (ax1 - ax0) * s, 1.0 + 0.6 * Math.sin(Math.PI * s)], () => 0.08, 30), '#4a514e', z + 0.02);
  for (const lx of [-3.3, 3.3]) {
    const mx = x + lx;
    k.cut(rect(mx - 0.18, 1.6, 0.04, 2.8), steel, z - 0.08);
    k.cut(rect(mx + 0.14, 1.6, 0.04, 2.8), steel, z - 0.08);
    for (let j = 0; j < 7; j++) {
      const brace = k.cut(rect(-0.015, 0, 0.03, 0.5), steel, z - 0.08);
      brace.position.set(mx - 0.16, 1.6 + j * 0.4, brace.position.z);
      brace.rotation.z = j % 2 ? 0.62 : -0.62;
      if (j % 2) brace.position.x = mx + 0.16;
    }
    k.cut(rect(mx - 0.32, 4.4, 0.64, 0.4), steel, z - 0.07);
    for (let i = 0; i < 4; i++) k.bulb(mx - 0.22 + i * 0.15, 4.6, z - 0.03, '#fff4d0');
  }
}

/**
 * The Old Courthouse: white walls, a pedimented portico and end wings, and
 * a tall dome assembly: two drums, a ribbed copper dome, a lantern and a
 * gold finial.
 */
function oldCourthouse(k, x) {
  const z = k.Z.mid + 0.05;
  const white = '#efede6';
  const body = rect(x - 1.9, 0, 3.8, 1.2);
  grid(body, x - 1.75, 0.2, 3.5, 0.8, 9, 2, 0.12, 0.25);
  k.glow(x - 1.75, 0.2, 3.5, 0.8, z);
  k.cut(body, white, z);
  for (const wx of [x - 1.95, x + 1.05]) {
    k.cut(rect(wx, 0, 0.9, 1.3), white, z + 0.03);
    k.cut(poly([[wx - 0.04, 1.3], [wx + 0.94, 1.3], [wx + 0.45, 1.55]]), white, z + 0.03);
  }
  const portico = rect(x - 0.8, 0, 1.6, 1.25);
  grid(portico, x - 0.72, 0.08, 1.44, 1.0, 5, 1, 0.16, 1.0);
  k.cut(portico, white, z + 0.06);
  k.cut(poly([[x - 0.9, 1.25], [x + 0.9, 1.25], [x, 1.6]]), white, z + 0.06);
  k.cut(rect(x - 1.9, 1.2, 3.8, 0.06), '#5a5760', z - 0.02);
  k.cut(rect(x - 0.75, 1.2, 1.5, 0.9), white, z - 0.02);
  const upper = rect(x - 0.7, 2.1, 1.4, 1.3);
  grid(upper, x - 0.62, 2.2, 1.24, 1.0, 7, 1, 0.08, 0.85, 'arch');
  k.glow(x - 0.62, 2.2, 1.24, 1.0, z - 0.03);
  k.cut(upper, white, z - 0.03);
  for (let o = 0; o < 6; o++) k.cut(disc(x - 0.5 + o * 0.2, 3.47, 0.045), '#5a5760', z);
  k.cut(dome(x, 3.55, 0.75, 0.85), '#6fb5a3', z - 0.03);
  for (let r = 0; r < 7; r++) {
    const rx = -0.6 + r * 0.2;
    const hgt = 0.85 * Math.sqrt(Math.max(0, 1 - (rx / 0.75) ** 2)) - 0.05;
    k.cut(rect(x + rx - 0.015, 3.57, 0.03, hgt), '#4f8f7e', z + 0.01);
  }
  const lantern = rect(x - 0.18, 4.35, 0.36, 0.8);
  lantern.holes.push(arch(x - 0.07, 4.5, 0.08, 0.4), arch(x + 0.07, 4.5, 0.08, 0.4));
  k.cut(lantern, white, z - 0.03);
  k.cut(dome(x, 5.15, 0.2, 0.14), '#6fb5a3', z - 0.03);
  k.cut(disc(x, 5.36, 0.08), '#d9b44a', z - 0.02);
}

/**
 * The Gateway Arch: a weighted catenary as wide as it is tall (shape
 * constant C = 3.0), legs tapering about 3:1, with a bright strip on the
 * lit side.
 */
function gatewayArch(k, x) {
  const z = -4.4;
  const half = 2.7;
  const height = 5.4;
  const curve = (s) => {
    const u = -1 + 2 * s;
    return [x + u * half, height * (1 - (Math.cosh(3.0 * u) - 1) / (Math.cosh(3.0) - 1))];
  };
  const taper = (s) => 0.2 + 0.42 * Math.abs(1 - 2 * s) ** 1.6;
  const steel = k.cut(band(curve, taper, 128), '#D9DDE0', z);
  steel.face.emissive.set('#7f8896');
  steel.face.emissiveIntensity = 0.35;
  const shine = k.cut(band(curve, (s) => taper(s) * 0.22, 128), '#F7F8F8', z + 0.06);
  shine.face.emissive.set('#c9d0d8');
  shine.face.emissiveIntensity = 0.4;
}

/**
 * The Eads Bridge: three braced steel arches (double chords with lattice)
 * on granite piers, a road deck with the rail deck below, and a stone
 * abutment with arched openings on the St. Louis side.
 */
function eadsBridge(k, x) {
  const z = k.Z.near;
  const steel = '#2f3236';
  const span = 5.6;
  const spring = -0.5;
  const deck = spring + 1.06;
  k.cut(rect(x - 0.2, deck, span * 3 + 0.6, 0.18), steel, z + 0.04);
  k.cut(rect(x - 0.2, deck - 0.32, span * 3 + 0.6, 0.06), steel, z + 0.03);
  const abut = rect(x - 1.8, -1.4, 1.8, 2.15);
  abut.holes.push(arch(x - 1.35, -0.3, 0.4, 0.75), arch(x - 0.65, -0.3, 0.4, 0.75));
  k.cut(abut, '#9c8f7e', z + 0.02);
  for (let i = 1; i <= 3; i++) k.cut(rect(x + i * span - 0.34, -1.4, 0.67, deck + 1.4), '#9c8f7e', z + 0.02);
  for (let i = 0; i < 3; i++) {
    const a = x + i * span + 0.05;
    const b = x + (i + 1) * span - 0.34;
    const upper = (s) => [a + (b - a) * s, spring + 0.73 * Math.sin(Math.PI * s)];
    const lower = (s) => [a + (b - a) * s, spring - 0.12 + 0.73 * Math.sin(Math.PI * s)];
    k.cut(band(upper, () => 0.05, 48), steel, z + 0.03);
    k.cut(band(lower, () => 0.05, 48), steel, z + 0.03);
    for (let j = 0; j < 12; j++) {
      const [lx, ly] = lower(j / 12);
      const [ux, uy] = upper((j + 1) / 12);
      const brace = k.cut(rect(-0.012, 0, 0.024, Math.hypot(ux - lx, uy - ly)), steel, z + 0.02);
      brace.position.set(lx, ly, brace.position.z);
      brace.rotation.z = -Math.atan2(ux - lx, uy - ly);
      const [px, py] = upper((j + 0.5) / 12);
      k.cut(rect(px - 0.015, py, 0.03, deck - py), steel, z + 0.01);
    }
  }
}

/**
 * Landmarks in walk order. `at` is metres along the walk; `reserve` keeps
 * generic silhouettes out of [from, to] metres (before scaling) on the named
 * layers so the landmark stays in view. `scale` sets real-world size: street
 * fronts are about 0.45 units per metre (Bear's Den's five stories about
 * four times the 4.5 m clock), and things on the layers behind are drawn
 * smaller for their distance.
 */
export const LANDMARKS = [
  {at: 48, reserve: {}, build: postClock, scale: 0.62},
  {at: 1160, reserve: {near: [1105, 1210], hedge: [1108, 1205]}, build: bearsDen, scale: 2.3},
  {at: 1675, reserve: {mid: [1600, 1750], near: [1630, 1720]}, build: brookingsHall, scale: 1.45},
  {at: 2060, reserve: {far: [2030, 2090], mid: [2020, 2100], near: [2025, 2095]}, build: grahamChapel, scale: 1.35},
  {at: 2500, reserve: {}, build: walkOfFame, scale: 1},
  {at: 2750, reserve: {near: [2725, 2775]}, build: tivoli, scale: 2.2},
  {at: 3000, reserve: {mid: [2970, 3025], near: [2975, 3025]}, build: moonrise, scale: 1.5},
  {at: 3250, reserve: {}, build: trolley, scale: 1.3},
  {at: 3700, reserve: {mid: [3580, 3820], near: [3600, 3800]}, build: artHill, scale: 1.6},
  {at: 3880, reserve: {hedge: [3820, 3940], near: [3830, 3930]}, build: grandBasin, scale: 1.8},
  {at: 3980, reserve: {far: [3940, 4020], mid: [3950, 4010]}, build: pavilion, scale: 1.25},
  {at: 4150, reserve: {near: [4120, 4180]}, build: jewelBox, scale: 2.1},
  {at: 4650, reserve: {mid: [4640, 4725], near: [4640, 4725]}, build: unionStation, scale: 1.33},
  {at: 5100, reserve: {far: [5080, 5120], mid: [5075, 5125], near: [5080, 5120]}, build: metSquare, scale: 1.3},
  {at: 5300, reserve: {far: [5280, 5320], mid: [5275, 5325], near: [5280, 5320]}, build: eagleton, scale: 1.35},
  {at: 5560, reserve: {mid: [5490, 5630], near: [5500, 5620]}, build: stadium, scale: 1.6},
  {at: 5950, reserve: {mid: [5915, 5985], near: [5915, 5985]}, build: oldCourthouse, scale: 1.45},
  {at: 6800, reserve: {mid: [6580, 7020], near: [6640, 6960]}, build: gatewayArch, scale: 1.55},
  {at: 7070, reserve: {}, build: eadsBridge, scale: 1.6},
];
