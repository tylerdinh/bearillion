/**
 * @fileoverview Paper-cut St. Louis landmarks along the walk, drawn from
 * docs/research/st-louis-locations.md. Each entry reserves a stretch of a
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

/** Stone gate pillars at the start of the walk. */
function startGate(k, x) {
  const z = -0.78;
  for (const px of [x - 1.0, x + 1.9]) {
    k.cut(rect(px - 0.22, 0, 0.44, 1.45), '#D9CDB8', z);
    k.cut(rect(px - 0.29, 1.45, 0.58, 0.14), '#C9BCA4', z + 0.04);
    k.cut(rect(px - 0.13, 0.55, 0.26, 0.5), '#BFB29A', z + 0.04);
  }
}

/** South 40 clock tower: brick shaft, stone bands, clock, slate cap. */
function clockTower(k, x) {
  const z = k.Z.mid + 0.05;
  const body = rect(x - 0.65, 0, 1.3, 4.2);
  grid(body, x - 0.5, 0.4, 1.0, 2.4, 2, 3, 0.16, 0.42);
  body.holes.push(arch(x - 0.25, 3.0, 0.26, 0.45), arch(x + 0.25, 3.0, 0.26, 0.45));
  k.glow(x - 0.6, 0.3, 1.2, 3.3, z);
  k.cut(body, '#9A4A3A', z);
  k.cut(poly([[x - 0.8, 4.2], [x + 0.8, 4.2], [x, 5.35]]), '#4E5A5E', z - 0.03);
  for (const y of [1.45, 2.85]) k.cut(rect(x - 0.72, y, 1.44, 0.1), '#D9CDB8', z + 0.06);
  k.cut(rect(x - 0.72, 4.12, 1.44, 0.12), '#D9CDB8', z + 0.06);
  const face = k.cut(disc(0, 0, 0.34), '#F3EBDD', z + 0.09);
  face.position.set(x, 3.65, face.position.z);
  const minute = k.cut(rect(-0.02, 0, 0.04, 0.27), '#3A3030', z + 0.12);
  const hour = k.cut(rect(-0.028, 0, 0.056, 0.18), '#3A3030', z + 0.13);
  for (const hand of [minute, hour]) hand.position.set(x, 3.65, hand.position.z);
  k.idle((t) => {
    minute.rotation.z = -t * 0.5;
    hour.rotation.z = -t * 0.042;
  });
}

/** Bear's Den: a low dining pavilion with a band of glass and wide eaves. */
function bearsDen(k, x) {
  const z = k.Z.near + 0.05;
  const body = rect(x - 1.6, 0, 3.2, 1.05);
  grid(body, x - 1.45, 0.25, 2.9, 0.55, 5, 1, 0.42, 0.45);
  k.glow(x - 1.5, 0.2, 3.0, 0.7, z);
  k.cut(body, '#A4523F', z);
  k.cut(poly([[x - 1.95, 1.02], [x + 1.95, 1.02], [x + 1.5, 1.42], [x - 1.5, 1.42]]), '#4E5A5E', z + 0.03);
}

/** Brookings Hall: granite wings, a turreted gate tower and its archway. */
function brookingsHall(k, x) {
  const z = k.Z.mid + 0.05;
  const granite = '#A0574A';
  const slate = '#5F6E66';
  const lime = '#DCCFB4';
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? x - 4.3 : x + 0.9;
    const wing = battlemented(x0, 3.4, 2.0, 0.13);
    grid(wing, x0 + 0.15, 0.3, 3.1, 1.5, 7, 2, 0.17, 0.46, 'pointed');
    k.glow(x0 + 0.1, 0.25, 3.2, 1.6, z);
    k.cut(wing, granite, z);
    k.cut(poly([[x0 + 0.1, 2.0], [x0 + 3.3, 2.0], [x0 + 2.9, 2.75], [x0 + 0.5, 2.75]]), slate, z - 0.06);
    k.cut(rect(x0, 1.92, 3.4, 0.09), lime, z + 0.07);
  }
  const tower = battlemented(x - 0.9, 1.8, 3.9, 0.15);
  tower.holes.push(arch(x, 0.02, 0.95, 1.6));
  tower.holes.push(rectHole(x - 0.32, 2.15, 0.64, 0.72));
  grid(tower, x - 0.6, 3.05, 1.2, 0.55, 3, 1, 0.14, 0.36, 'pointed');
  k.glow(x - 0.7, 2.05, 1.4, 1.65, z + 0.02);
  k.cut(tower, granite, z + 0.03);
  for (const tx of [x - 0.9, x + 0.9]) {
    k.cut(battlemented(tx - 0.19, 0.38, 4.55, 0.09), '#8E4B40', z + 0.05);
  }
  const surround = arch(x, 0, 1.28, 1.86, false);
  surround.holes.push(arch(x, 0.02, 0.95, 1.6));
  k.cut(surround, lime, z + 0.08);
  k.cut(rect(x - 0.9, 2.95, 1.8, 0.08), lime, z + 0.08);
  k.cut(rect(x - 0.38, 2.08, 0.76, 0.08), lime, z + 0.08);
}

/** Graham Chapel's gable end with its great pointed window. */
function grahamChapel(k, x) {
  const z = k.Z.far + 0.05;
  const face = poly([[x - 1.3, 0], [x + 1.3, 0], [x + 1.3, 2.2], [x, 3.7], [x - 1.3, 2.2]]);
  face.holes.push(pointed(x, 0.75, 0.95, 2.2));
  face.holes.push(arch(x, 0, 0.42, 0.62));
  k.glow(x - 0.5, 0.7, 1.0, 2.3, z);
  k.cut(face, '#A0574A', z);
  for (const px of [x - 1.3, x + 1.3]) {
    k.cut(poly([[px - 0.12, 0], [px + 0.12, 0], [px + 0.12, 2.6], [px, 3.0], [px - 0.12, 2.6]]), '#8E4B40', z + 0.04);
  }
}

/** The Tivoli: tan brick, a bulb-lit marquee, and its tall blade sign. */
function tivoli(k, x) {
  const z = k.Z.near + 0.06;
  const facade = rect(x - 1.3, 0, 2.6, 2.05);
  grid(facade, x - 1.15, 1.45, 2.3, 0.5, 4, 1, 0.2, 0.36, 'arch');
  k.glow(x - 1.2, 1.4, 2.4, 0.55, z);
  k.cut(facade, '#C9A27A', z);
  k.cut(rect(x - 1.18, 0.92, 2.36, 0.38), '#F1E3C2', z + 0.08);
  const bulbs = [];
  for (let i = 0; i < 14; i++) {
    const bx = x - 1.1 + (i / 13) * 2.2;
    bulbs.push(k.bulb(bx, 1.27, z + 0.12), k.bulb(bx, 0.95, z + 0.12));
  }
  k.cut(rect(x - 0.24, 1.2, 0.48, 1.9), '#B8402F', z + 0.1);
  k.cut(rect(x - 0.19, 1.25, 0.38, 1.8), '#F1E3C2', z + 0.12);
  k.text('TIVOLI', x, 2.15, 0.3, 1.62, z + 0.19, '#B8402F');
  for (let i = 0; i < 9; i++) {
    const by = 1.27 + (i / 8) * 1.76;
    bulbs.push(k.bulb(x - 0.215, by, z + 0.16), k.bulb(x + 0.215, by, z + 0.16));
  }
  k.idle((t) => {
    bulbs.forEach((b, i) => {
      b.face.emissiveIntensity = (Math.floor(t * 6) + i) % 3 === 0 ? 0.25 : 1.8;
    });
  });
}

/** Moonrise Hotel: a brick block with a revolving moon on a rooftop mast. */
function moonrise(k, x) {
  const z = k.Z.mid + 0.05;
  const block = rect(x - 1.1, 0, 2.2, 4.6);
  grid(block, x - 0.95, 0.4, 1.9, 3.9, 5, 7, 0.18, 0.3);
  k.glow(x - 1.0, 0.35, 2.0, 4.0, z);
  k.cut(block, '#8A4536', z);
  k.cut(rect(x - 0.04, 4.6, 0.08, 0.85), '#3A3540', z - 0.02);
  const moon = k.cut(disc(0, 0, 0.66), '#F4EBD0', z + 0.06);
  moon.position.set(x, 6.1, moon.position.z);
  moon.face.emissive.set('#f4e2b0');
  moon.face.emissiveIntensity = 0.3;
  for (const [cx, cy, r] of [[0.2, 0.18, 0.12], [-0.22, -0.1, 0.16], [0.12, -0.3, 0.08]]) {
    const crater = k.cut(disc(cx, cy, r), '#D9CDAE', 0.03, moon);
    crater.position.z = 0.06;
  }
  k.idle((t) => {
    moon.rotation.y = t * 0.6;
  });
}

/** A heritage trolley that glides back and forth under its wire. */
function trolley(k, x) {
  const z = -0.64;
  const car = new THREE.Group();
  k.scene.add(car);
  const body = new THREE.Shape();
  body.moveTo(-1.25, 0.2);
  body.lineTo(1.25, 0.2);
  body.quadraticCurveTo(1.38, 0.7, 1.2, 1.12);
  body.lineTo(-1.2, 1.12);
  body.quadraticCurveTo(-1.38, 0.7, -1.25, 0.2);
  grid(body, -1.05, 0.68, 2.1, 0.36, 6, 1, 0.26, 0.3);
  k.cut(rect(-1.1, 0.6, 2.2, 0.5), '#2B2A33', -0.04, car);
  k.cut(body, '#C9772F', 0, car);
  k.cut(rect(-1.3, 0.5, 2.6, 0.12), '#F1E3C2', 0.05, car);
  k.cut(rect(-1.1, 1.12, 2.2, 0.12), '#3A3540', 0.02, car);
  const wheels = [-0.75, 0.75].map((wx) => {
    const w = k.cut(disc(0, 0, 0.15), '#2B2A33', 0.04, car);
    w.position.set(wx, 0.17, 0.04);
    return w;
  });
  const pole = k.cut(rect(-0.015, 0, 0.03, 1.25), '#3A3540', 0.01, car);
  pole.position.set(-0.4, 1.2, 0.01);
  pole.rotation.z = 0.5;
  car.position.set(x, 0, z);
  const wire = new THREE.Mesh(new THREE.BoxGeometry(40, 0.014, 0.014),
      new THREE.MeshBasicMaterial({color: '#2b2a33'}));
  wire.position.set(x - 3, 2.3, z);
  k.scene.add(wire);
  k.idle((t) => {
    const s = Math.sin(t * 0.18);
    car.position.x = x + s * 3;
    for (const w of wheels) w.rotation.z = -s * 20;
  });
}

/** Brass Walk of Fame stars set along the curb through the Loop. */
function walkOfFame(k, x0) {
  for (let m = 0; m < 950; m += 60) {
    const s = k.cut(star(0.11), '#C9A14A', 0.68);
    s.position.set(x0 + m * k.U, -0.28, s.position.z);
  }
}

/** Art Hill with the Saint Louis Art Museum and the statue of Saint Louis. */
function artHill(k, x) {
  const z = k.Z.mid;
  const stone = '#E3D8C3';
  const shade = '#BFB29A';
  const center = rect(x - 1.3, 1.4, 2.6, 2.0);
  grid(center, x - 1.15, 1.9, 2.3, 1.2, 7, 1, 0.09, 1.05);
  k.glow(x - 1.15, 1.9, 2.3, 1.2, z - 0.2, 0.2);
  k.cut(center, stone, z - 0.2);
  k.cut(rect(x - 0.85, 3.4, 1.7, 0.5), stone, z - 0.22);
  k.cut(rect(x - 1.4, 3.32, 2.8, 0.1), shade, z - 0.16);
  for (const side of [-1, 1]) {
    const wx = side < 0 ? x - 3.1 : x + 1.3;
    const wing = rect(wx, 1.4, 1.8, 1.3);
    grid(wing, wx + 0.15, 1.7, 1.5, 0.7, 3, 1, 0.16, 0.5, 'arch');
    k.cut(wing, stone, z - 0.24);
    k.cut(rect(wx - 0.05, 2.66, 1.9, 0.08), shade, z - 0.2);
  }
  for (let i = 0; i < 6; i++) {
    const sx = x - 1.15 + (i / 5) * 2.3;
    k.cut(poly([[sx - 0.04, 3.9], [sx + 0.04, 3.9], [sx + 0.03, 4.12], [sx, 4.16], [sx - 0.03, 4.12]]), shade, z - 0.2);
  }
  const hill = new THREE.Shape();
  hill.moveTo(x - 7, 0);
  hill.bezierCurveTo(x - 4.5, 0.15, x - 3.4, 1.7, x - 1.6, 1.78);
  hill.lineTo(x + 1.6, 1.78);
  hill.bezierCurveTo(x + 3.4, 1.7, x + 4.5, 0.15, x + 7, 0);
  hill.lineTo(x - 7, 0);
  k.cut(hill, '#8DAA5E', z + 0.02);

  // Saint Louis on horseback, sword raised, on a granite plinth.
  const sz = z + 0.16;
  k.cut(rect(x - 0.26, 1.55, 0.52, 0.8), '#8E8378', sz);
  const bronze = '#4F5A48';
  const by = 2.35;
  k.cut(disc(x, by + 0.42, 0.42, 0.17), bronze, sz + 0.03);
  for (const lx of [-0.3, -0.18, 0.18, 0.3]) k.cut(rect(x + lx - 0.035, by, 0.07, 0.42), bronze, sz + 0.03);
  k.cut(poly([[x + 0.25, by + 0.5], [x + 0.42, by + 0.88], [x + 0.6, by + 0.85], [x + 0.52, by + 0.72],
    [x + 0.4, by + 0.45]]), bronze, sz + 0.03);
  k.cut(poly([[x - 0.4, by + 0.48], [x - 0.6, by + 0.15], [x - 0.5, by + 0.14], [x - 0.34, by + 0.4]]), bronze, sz + 0.03);
  k.cut(rect(x - 0.07, by + 0.52, 0.15, 0.4), bronze, sz + 0.05);
  k.cut(disc(x + 0.01, by + 1.0, 0.08), bronze, sz + 0.05);
  const sword = k.cut(rect(-0.02, 0, 0.04, 0.62), bronze, sz + 0.06);
  sword.position.set(x + 0.08, by + 0.82, sword.position.z);
  sword.rotation.z = -0.35;
}

/** The Grand Basin: a strip of water with bobbing fountain plumes. */
function grandBasin(k, x) {
  const z = -1.5;
  const water = new THREE.Shape();
  water.moveTo(x - 3.6, -0.3);
  water.lineTo(x + 3.6, -0.3);
  water.lineTo(x + 3.6, 0.2);
  for (let wx = x + 3.6; wx > x - 3.6; wx -= 0.4) water.quadraticCurveTo(wx - 0.2, 0.28, wx - 0.4, 0.2);
  water.lineTo(x - 3.6, -0.3);
  k.cut(water, '#6FA6B5', z);
  const plume = new THREE.Shape();
  plume.moveTo(-0.1, 0);
  plume.quadraticCurveTo(-0.12, 0.45, 0, 0.8);
  plume.quadraticCurveTo(0.12, 0.45, 0.1, 0);
  plume.lineTo(-0.1, 0);
  const jets = [-2.4, -1.2, 0, 1.2, 2.4].map((dx) => {
    const m = k.cut(plume, '#EAF4F4', z + 0.05);
    m.position.set(x + dx, 0.15, m.position.z);
    return m;
  });
  k.idle((t) => {
    jets.forEach((j, i) => {
      j.scale.y = 0.75 + 0.3 * Math.sin(t * 2.6 + i * 1.3);
    });
  });
}

/** The World's Fair Pavilion: twin towers with red tile caps and an arcade. */
function pavilion(k, x) {
  const z = k.Z.far + 0.05;
  const stucco = '#EADCC2';
  const tile = '#B5523B';
  const arcade = rect(x - 1.05, 0, 2.1, 1.3);
  grid(arcade, x - 0.95, 0.05, 1.9, 1.0, 3, 1, 0.42, 0.95, 'arch');
  k.cut(arcade, stucco, z);
  k.cut(rect(x - 1.12, 1.3, 2.24, 0.18), tile, z + 0.03);
  for (const tx of [x - 1.05, x + 1.05]) {
    k.cut(rect(tx - 0.3, 0, 0.6, 2.7), stucco, z + 0.02);
    k.cut(poly([[tx - 0.38, 2.7], [tx + 0.38, 2.7], [tx, 3.25]]), tile, z + 0.04);
  }
}

/** The Jewel Box: an Art Deco greenhouse of stepped glass tiers. */
function jewelBox(k, x) {
  const z = k.Z.near + 0.05;
  const tiers = [[1.8, 0.9], [1.35, 1.25], [0.95, 1.6], [0.6, 1.95], [0.3, 2.25]];
  const outline = [[x - 1.8, 0], [x - 1.8, 0.9]];
  tiers.forEach(([hw, h], i) => {
    if (i) outline.push([x - hw, tiers[i - 1][1]]);
    outline.push([x - hw, h]);
  });
  [...tiers].reverse().forEach(([hw, h], i, arr) => {
    outline.push([x + hw, h]);
    if (i < arr.length - 1) outline.push([x + hw, arr[i + 1][1]]);
  });
  outline.push([x + 1.8, 0]);
  const glass = poly(outline);
  // Cut panes everywhere the tier above leaves room, so the frame is mullions.
  const heightAt = (px) => {
    const d = Math.abs(px - x);
    let h = 0;
    for (const [hw, th] of tiers) if (d <= hw) h = th;
    return h;
  };
  for (let px = x - 1.7; px < x + 1.7 - 0.1; px += 0.2) {
    const top = Math.min(heightAt(px + 0.02), heightAt(px + 0.14));
    for (let py = 0.12; py + 0.16 < top - 0.08; py += 0.22) {
      glass.holes.push(rectHole(px + 0.02, py, 0.12, 0.16));
    }
  }
  for (const [hw, h] of tiers) k.glow(x - hw + 0.05, 0.05, hw * 2 - 0.1, h - 0.1, z, 0.65);
  const mesh = k.cut(glass, '#BFE0DA', z);
  mesh.face.emissive.set('#5c8a80');
  mesh.face.emissiveIntensity = 0.25;
}

/** Union Station's clock tower with its red tile pyramid roof. */
function unionStation(k, x) {
  const z = k.Z.mid + 0.05;
  const stone = '#D8CBB2';
  const tile = '#B5523B';
  for (const side of [-1, 1]) {
    const hx = side < 0 ? x - 3.4 : x + 0.45;
    const hall = rect(hx, 0, 2.95, 1.7);
    grid(hall, hx + 0.15, 0.25, 2.65, 1.1, 6, 1, 0.22, 0.85, 'arch');
    k.glow(hx + 0.1, 0.2, 2.75, 1.2, z);
    k.cut(hall, stone, z - 0.02);
    k.cut(poly([[hx - 0.05, 1.7], [hx + 3.0, 1.7], [hx + 2.7, 2.15], [hx + 0.25, 2.15]]), tile, z - 0.05);
  }
  const tower = rect(x - 0.45, 0, 0.9, 4.7);
  grid(tower, x - 0.3, 0.6, 0.6, 2.4, 1, 3, 0.18, 0.5, 'arch');
  k.glow(x - 0.3, 0.6, 0.6, 2.4, z);
  k.cut(tower, stone, z);
  k.cut(poly([[x - 0.56, 4.7], [x + 0.56, 4.7], [x, 5.9]]), tile, z + 0.02);
  for (const tx of [x - 0.45, x + 0.45]) k.cut(rect(tx - 0.08, 3.9, 0.16, 1.05), stone, z + 0.04);
  k.cut(disc(x, 4.1, 0.24), '#F3EBDD', z + 0.06);
}

/** One Metropolitan Square: the tallest tower, with a stepped pyramid crown. */
function metSquare(k, x) {
  const z = k.Z.far + 0.05;
  const tower = rect(x - 1.1, 0, 2.2, 8.2);
  grid(tower, x - 0.95, 0.4, 1.9, 7.4, 6, 16, 0.12, 0.22);
  k.glow(x - 1.0, 0.35, 2.0, 7.6, z);
  k.cut(tower, '#C8BBA8', z);
  k.cut(poly([[x - 1.1, 8.2], [x - 0.85, 8.2], [x - 0.85, 8.7], [x - 0.6, 8.7], [x - 0.6, 9.2],
    [x - 0.35, 9.2], [x - 0.35, 9.7], [x, 10.5], [x + 0.35, 9.7], [x + 0.35, 9.2], [x + 0.6, 9.2],
    [x + 0.6, 8.7], [x + 0.85, 8.7], [x + 0.85, 8.2], [x + 1.1, 8.2]]), '#7FA690', z + 0.02);
}

/** A tall courthouse tower capped with a small dome. */
function eagleton(k, x) {
  const z = k.Z.far + 0.08;
  const tower = rect(x - 1.0, 0, 2.0, 7.4);
  grid(tower, x - 0.85, 0.4, 1.7, 6.6, 5, 14, 0.14, 0.24);
  k.glow(x - 0.9, 0.35, 1.8, 6.8, z);
  k.cut(tower, '#56657A', z);
  k.cut(rect(x - 0.7, 7.4, 1.4, 0.35), '#56657A', z);
  k.cut(dome(x, 7.75, 0.6, 0.7), '#7FA690', z + 0.02);
}

/** Busch Stadium: a brick arcade bowl with light towers. */
function stadium(k, x) {
  const z = k.Z.mid + 0.05;
  const bowl = new THREE.Shape();
  bowl.moveTo(x - 5, 0);
  bowl.lineTo(x - 5, 1.4);
  bowl.quadraticCurveTo(x, 2.5, x + 5, 1.4);
  bowl.lineTo(x + 5, 0);
  bowl.lineTo(x - 5, 0);
  grid(bowl, x - 4.7, 0.15, 9.4, 0.9, 14, 1, 0.4, 0.8, 'arch');
  k.glow(x - 4.8, 0.1, 9.6, 1.0, z, 0.7);
  k.cut(bowl, '#9A4A3A', z);
  k.cut(poly([[x - 5, 1.4], [x - 5, 1.55], [x, 2.65], [x + 5, 1.55], [x + 5, 1.4], [x, 2.5]]), '#D9CDB8', z + 0.04);
  for (const lx of [-4.2, -1.6, 1.6, 4.2]) {
    k.cut(rect(x + lx - 0.05, 1.2, 0.1, 3.4), '#3A3540', z - 0.05);
    k.cut(rect(x + lx - 0.32, 4.55, 0.64, 0.3), '#3A3540', z - 0.04);
    for (let i = 0; i < 4; i++) k.bulb(x + lx - 0.22 + i * 0.15, 4.7, z, '#fff4d0');
  }
}

/** The Old Courthouse: Greek Revival wings, a columned drum and a green dome. */
function oldCourthouse(k, x) {
  const z = k.Z.mid + 0.05;
  const walls = '#E6DCC8';
  const body = rect(x - 1.9, 0, 3.8, 1.7);
  grid(body, x - 1.75, 0.3, 3.5, 1.1, 8, 2, 0.13, 0.32);
  k.glow(x - 1.8, 0.25, 3.6, 1.3, z);
  k.cut(body, walls, z);
  const portico = rect(x - 0.8, 0, 1.6, 1.62);
  grid(portico, x - 0.72, 0.1, 1.44, 1.3, 5, 1, 0.16, 1.3);
  k.cut(portico, walls, z + 0.05);
  k.cut(poly([[x - 0.9, 1.62], [x + 0.9, 1.62], [x, 2.05]]), walls, z + 0.06);
  const drum = rect(x - 0.62, 1.7, 1.24, 0.7);
  grid(drum, x - 0.55, 1.78, 1.1, 0.52, 6, 1, 0.08, 0.48);
  k.glow(x - 0.55, 1.78, 1.1, 0.52, z - 0.02);
  k.cut(drum, walls, z - 0.01);
  k.cut(dome(x, 2.4, 0.72, 0.95), '#6E9E8A', z);
  for (const rx of [-0.36, 0, 0.36]) {
    k.cut(rect(x + rx - 0.02, 2.42, 0.04, 0.95 * Math.sqrt(1 - (rx / 0.72) ** 2) - 0.04), '#557f6e', z + 0.04);
  }
  k.cut(rect(x - 0.12, 3.33, 0.24, 0.32), walls, z);
  k.cut(dome(x, 3.65, 0.14, 0.16), '#6E9E8A', z + 0.01);
}

/**
 * The Gateway Arch: a weighted catenary as wide as it is tall, its legs
 * tapering about 3:1, with a bright strip down the lit side.
 */
function gatewayArch(k, x) {
  const z = -4.35;
  const half = 3.1;
  const height = 6.2;
  const curve = (s) => {
    const u = -1 + 2 * s;
    return [x + u * half, height * (1 - (Math.cosh(1.6 * u) - 1) / (Math.cosh(1.6) - 1))];
  };
  const taper = (s) => 0.24 + 0.48 * Math.abs(1 - 2 * s) ** 1.6;
  const steel = k.cut(band(curve, taper, 96), '#D9DDE0', z);
  steel.face.emissive.set('#7f8896');
  steel.face.emissiveIntensity = 0.35;
  const shine = k.cut(band(curve, (s) => taper(s) * 0.22, 96), '#F7F8F8', z + 0.06);
  shine.face.emissive.set('#c9d0d8');
  shine.face.emissiveIntensity = 0.4;
}

/** The Eads Bridge: three steel arches on stone piers over the Mississippi. */
function eadsBridge(k, x) {
  const z = k.Z.near;
  const span = 5.6;
  k.cut(rect(x - 0.2, 0.25, span * 3 + 0.6, 0.22), '#4A4F55', z + 0.04);
  for (let i = 0; i <= 3; i++) k.cut(rect(x + i * span - 0.3, -1.4, 0.6, 1.66), '#9C8F7E', z + 0.02);
  for (let i = 0; i < 3; i++) {
    const a = x + i * span + 0.3;
    const b = x + (i + 1) * span - 0.3;
    const rib = (s) => [a + (b - a) * s, -0.5 + 0.7 * Math.sin(Math.PI * s)];
    k.cut(band(rib, () => 0.13, 40), '#4A4F55', z + 0.03);
    for (let j = 1; j < 8; j++) {
      const [px, py] = rib(j / 8);
      k.cut(rect(px - 0.02, py, 0.04, 0.27 - py), '#4A4F55', z + 0.01);
    }
  }
}

/**
 * Landmarks in walk order. `at` is metres along the walk; `reserve` keeps
 * generic silhouettes out of [from, to] metres on the named layers.
 */
export const LANDMARKS = [
  {at: 0, reserve: {}, build: startGate},
  {at: 700, reserve: {mid: [650, 750]}, build: clockTower},
  {at: 1160, reserve: {near: [1100, 1220]}, build: bearsDen},
  {at: 1675, reserve: {mid: [1605, 1745], near: [1640, 1710]}, build: brookingsHall},
  {at: 2060, reserve: {far: [2010, 2110]}, build: grahamChapel},
  {at: 2500, reserve: {}, build: walkOfFame},
  {at: 2750, reserve: {near: [2715, 2785]}, build: tivoli},
  {at: 3000, reserve: {mid: [2965, 3035]}, build: moonrise},
  {at: 3250, reserve: {}, build: trolley},
  {at: 3700, reserve: {mid: [3600, 3800], near: [3610, 3790]}, build: artHill},
  {at: 3880, reserve: {hedge: [3820, 3940]}, build: grandBasin},
  {at: 3980, reserve: {far: [3940, 4020]}, build: pavilion},
  {at: 4150, reserve: {near: [4100, 4200]}, build: jewelBox},
  {at: 4650, reserve: {mid: [4600, 4700]}, build: unionStation},
  {at: 5100, reserve: {far: [5060, 5140]}, build: metSquare},
  {at: 5300, reserve: {far: [5260, 5340]}, build: eagleton},
  {at: 5560, reserve: {mid: [5480, 5640]}, build: stadium},
  {at: 5950, reserve: {mid: [5895, 6005], near: [5915, 5985]}, build: oldCourthouse},
  {at: 6800, reserve: {mid: [6560, 7040], near: [6620, 6980]}, build: gatewayArch},
  {at: 7180, reserve: {}, build: eadsBridge},
];
