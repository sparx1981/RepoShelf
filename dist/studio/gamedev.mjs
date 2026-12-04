import { jumpPreview, slerp, rotateVector, SEARCH, WALLS } from './gamedev-models.mjs';

// Studio → Game Dev. A plain-language glossary of game development terms.
// Every term has a short explanation, a prompt that can be pasted into an AI
// coding assistant, and a small live canvas demo. Demos only animate while the
// tab is open and the card is on screen, and they hold still for visitors who
// prefer reduced motion.
const W = 240, H = 110;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
const tri = x => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);
let ink = { a: '#c8f169', m: '#8a8f98', t: '#e8e8ea', l: '#3a3d44' };

function ring(c, x, y, r, stroke = ink.m) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke() }
function dot(c, x, y, r, fill = ink.a) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill() }
function line(c, x1, y1, x2, y2, stroke = ink.m, w = 1.5) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = stroke; c.lineWidth = w; c.stroke() }
function box(c, x, y, w, h, stroke = ink.m) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.strokeRect(x, y, w, h) }
function fill(c, x, y, w, h, color = ink.a) { c.fillStyle = color; c.fillRect(x, y, w, h) }
function label(c, s, x, y, color = ink.m, align = 'left') { c.fillStyle = color; c.font = '600 10px DM Sans, system-ui, sans-serif'; c.textAlign = align; c.fillText(s, x, y) }
function arrow(c, x1, y1, x2, y2, color = ink.a) {
  line(c, x1, y1, x2, y2, color, 2); const a = Math.atan2(y2 - y1, x2 - x1);
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 7 * Math.cos(a - .5), y2 - 7 * Math.sin(a - .5)); c.lineTo(x2 - 7 * Math.cos(a + .5), y2 - 7 * Math.sin(a + .5)); c.closePath(); c.fillStyle = color; c.fill();
}
function poly(c, x, y, r, n, rot = 0, fillC = null, stroke = ink.a) {
  c.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r) } c.closePath();
  if (fillC) { c.fillStyle = fillC; c.fill() } else { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke() }
}

// Demos receive (ctx, local seconds); per-card simulation state lives on this.s.
const demos = {
  raycasting(c, t) {
    const origin = [24, 62], angle = Math.sin(t * .65) * .3;
    const dx = Math.cos(angle), dy = Math.sin(angle), targets = [[135, 48, 17], [195, 75, 16]];
    let distance = 200;
    for (const [x, y, r] of targets) {
      const ox = origin[0] - x, oy = origin[1] - y, b = ox * dx + oy * dy;
      const discriminant = b * b - (ox * ox + oy * oy - r * r);
      if (discriminant >= 0) distance = Math.min(distance, -b - Math.sqrt(discriminant));
      ring(c, x, y, r);
    }
    const x = origin[0] + dx * distance, y = origin[1] + dy * distance;
    c.setLineDash([3, 4]); line(c, x, y, origin[0] + dx * 200, origin[1] + dy * 200, ink.l); c.setLineDash([]);
    line(c, ...origin, x, y, ink.a, 2); dot(c, ...origin, 4, ink.t);
    if (distance < 200) { dot(c, x, y, 4); label(c, 'nearest hit', 120, 16, ink.a, 'center') }
    else label(c, 'no hit within range', 120, 16, ink.m, 'center');
  },
  normals(c, t) {
    const a = Math.sin(t * .9) * .5, cx = 120, cy = 62, dx = Math.cos(a) * 70, dy = Math.sin(a) * 70;
    line(c, cx - dx, cy - dy, cx + dx, cy + dy, ink.t, 3);
    const nx = Math.sin(a), ny = -Math.cos(a); arrow(c, cx, cy, cx + nx * 38, cy + ny * 38);
    label(c, 'normal', cx + nx * 38 + 6, cy + ny * 38, ink.a);
    label(c, 'perpendicular to the surface', 120, 105, ink.m, 'center');
  },
  lod(c, t) {
    const distance = 5 + tri(t / 10) * 80;
    const sides = distance < 20 ? 24 : distance < 60 ? 12 : 5;
    const radius = lerp(34, 10, (distance - 5) / 80);
    poly(c, 120, 57, radius, sides, -.3);
    label(c, `${Math.round(distance)} m from camera`, 120, 14, ink.t, 'center');
    label(c, `${sides} sides • ${sides === 24 ? 'high' : sides === 12 ? 'medium' : 'low'} detail`, 120, 103, ink.a, 'center');
  },
  frustum(c, t) {
    c.beginPath(); c.moveTo(60, 43); c.lineTo(220, 18); c.lineTo(220, 92); c.lineTo(60, 67); c.closePath();
    c.fillStyle = 'rgba(200,241,105,.08)'; c.fill(); c.strokeStyle = ink.a; c.stroke();
    line(c, 25, 55, 60, 43, ink.l); line(c, 25, 55, 60, 67, ink.l); dot(c, 25, 55, 4, ink.t);
    for (let i = 0; i < 9; i++) {
      const x = 78 + i * 16, y = 55 + Math.sin(t * .7 + i) * 44, r = 5;
      // Keep spheres intersecting a side plane; cull only when fully outside.
      const inside = Math.abs(y - 55) <= 12 + (x - 60) * 25 / 160 + r * Math.hypot(1, 25 / 160);
      ring(c, x, y, r, inside ? ink.a : ink.m); if (inside) dot(c, x, y, 2);
    }
    label(c, 'camera', 8, 80); label(c, 'near', 60, 103, ink.m, 'center'); label(c, 'far', 220, 103, ink.m, 'center');
  },
  fragment(c, t) {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 22; x++) {
      const value = .5 + .5 * Math.sin(x * .35 + y * .3 - t);
      fill(c, 10 + x * 10, 22 + y * 10, 9, 9, `rgb(${60 + value * 140},${70 + value * 171},${90 + value * 15})`);
    }
    label(c, 'position + time → colour', 120, 13, ink.t, 'center');
    box(c, 110, 52, 9, 9, ink.t); label(c, 'one shaded fragment', 120, 105, ink.m, 'center');
  },
  billboard(c, t) {
    const angle = t * .65, k = Math.max(.04, Math.abs(Math.cos(angle)));
    fill(c, 55 - 22 * k, 30, 44 * k, 48, ink.m); box(c, 55 - 22 * k, 30, 44 * k, 48, ink.t);
    fill(c, 153, 30, 44, 48); line(c, 160, 42, 190, 42, '#111', 3); dot(c, 175, 62, 6, '#111');
    label(c, 'fixed picture', 55, 103, ink.m, 'center'); label(c, 'faces camera', 175, 103, ink.a, 'center');
    label(c, 'view rotates around both', 120, 14, ink.t, 'center');
  },
  quaternion(c, t) {
    const k = tri(t / 7), q = slerp([0, 0, 0, 1], [.5, .5, .5, .5], k);
    const vertices = [];
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      const [x, y, z] = rotateVector(v, q);
      vertices.push([120 + x * 23 + z * 9, 58 + y * 23 - z * 7]);
    }
    for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) line(c, ...vertices[i], ...vertices[i | bit], bit === 1 ? ink.a : ink.m);
    dot(c, ...vertices[7], 3, ink.t);
    label(c, '3D orientation blend', 120, 13, ink.t, 'center');
    label(c, `A  ${Math.round(k * 100)}% → B`, 120, 105, ink.a, 'center');
  },
  zfight(c, t) {
    for (let i = 0; i < 48; i++) {
      const x = 12 + i % 8 * 12, y = 28 + Math.floor(i / 8) * 9;
      // Slow patch changes illustrate depth ambiguity without rapid flashing.
      fill(c, x, y, 12, 9, hash(i + Math.floor(t * 1.5) * 31) > .5 ? ink.m : ink.l);
    }
    fill(c, 136, 28, 92, 54, ink.l); fill(c, 144, 48, 76, 10, ink.a);
    label(c, 'same depth', 60, 16, ink.m, 'center'); label(c, 'depth offset', 182, 16, ink.a, 'center');
    label(c, 'patchy', 60, 101, ink.m, 'center'); label(c, 'stable', 182, 101, ink.a, 'center');
  },
  delta(c, t) {
    const elapsed = Math.min(t % 5, 3);
    label(c, 'fixed distance/frame', 10, 13, ink.m); label(c, 'speed × delta time', 133, 13, ink.a);
    for (const [fps, y] of [[30, 43], [60, 79]]) {
      label(c, `${fps} fps`, 5, y - 12);
      const frames = Math.floor(elapsed * fps);
      line(c, 14, y + 9, 108, y + 9, ink.l); line(c, 140, y + 9, 234, y + 9, ink.l);
      dot(c, 14 + frames * .5, y, 4, ink.m);
      dot(c, 140 + frames / fps * 30, y, 4);
    }
    label(c, 'different speeds', 62, 105, ink.m, 'center'); label(c, 'same distance', 182, 105, ink.a, 'center');
  },
  coyote(c, t) {
    const state = jumpPreview('coyote', t);
    fill(c, 10, 82, 82, 16, ink.l); fill(c, 154, 82, 76, 16, ink.l);
    dot(c, state.x, state.y, 6, ink.t);
    label(c, state.phase, 120, 15, state.accepted ? ink.a : ink.t, 'center');
    if (state.window > 0) fill(c, 92, 89, state.window * 48, 4, ink.a);
    label(c, 'walk off → late press → jump', 120, 106, ink.m, 'center');
  },
  easing(c, t) {
    const p = t % 5, k = clamp(p / 2.5, 0, 1), eased = 1 - (1 - k) ** 3;
    for (const [y, v, name, color] of [[37, k, 'linear: steady speed', ink.m], [82, eased, 'ease-out: fast → slow', ink.a]]) {
      line(c, 18, y + 8, 220, y + 8, ink.l); ring(c, 220, y, 6, ink.l);
      dot(c, 18 + v * 202, y, 6, color); label(c, name, 18, y - 16, color);
    }
  },
  shake(c, t) {
    const p = t % 4, hit = p >= 1 && p < 1.65, age = p - 1;
    const amp = hit ? (1 - age / .65) ** 2 * 6 : 0;
    c.save(); c.translate(Math.sin(age * 55) * amp, Math.sin(age * 43) * amp);
    fill(c, 8, 86, 224, 2, ink.l); fill(c, 154, 49, 30, 37, ink.m);
    dot(c, 30 + Math.min(p, 1) * 114, 68, 9);
    if (hit) ring(c, 145, 68, 12 + age * 25, ink.a);
    c.restore(); label(c, hit ? 'impact → fading shake' : 'HUD stays still', 120, 15, ink.t, 'center');
  },
  squash(c, t) {
    const p = t % 3, flight = clamp((p - .35) / 2.3, 0, 1);
    const airborne = p > .35 && p < 2.65, bottom = 88 - 40 * 4 * flight * (1 - flight);
    const sy = airborne ? 1 + Math.abs(1 - 2 * flight) * .3 : .7 + .3 * clamp((p < .35 ? p : p - 2.65) / .35, 0, 1);
    fill(c, 54, 90, 132, 2, ink.l); c.save(); c.translate(120, bottom); c.scale(1 / sy, sy); dot(c, 0, -12, 12); c.restore();
    label(c, airborne ? 'stretch while moving' : 'squash on landing', 120, 15, ink.t, 'center');
  },
  deadzone(c, t) {
    const px = 120 + Math.sin(t * .8) * 90, py = 55 + Math.sin(t * 1.3) * 28;
    const s = this.s ?? (this.s = { cx: 120, cy: 55 }); s.cx = clamp(s.cx, px - 36, px + 36); s.cy = clamp(s.cy, py - 18, py + 18);
    box(c, 84, 37, 72, 36, ink.l); label(c, 'dead zone', 120, 20, ink.m, 'center');
    const ox = 120 - s.cx, oy = 55 - s.cy; dot(c, px + ox, py + oy, 5, ink.a); fill(c, 6, 6, 4, 4, ink.t);
    for (let i = 0; i < 8; i++) dot(c, ((i * 37 + ox) % 240 + 240) % 240, ((i * 53 + oy) % 110 + 110) % 110, 1.5, ink.l);
  },
  buffer(c, t) {
    const state = jumpPreview('buffer', t);
    fill(c, 20, 86, 200, 2, ink.l); dot(c, state.x, state.y, 6, ink.t);
    label(c, state.phase, 120, 15, state.accepted ? ink.a : ink.t, 'center');
    if (state.window > 0) { box(c, 180, 38, 40, 27, ink.a); label(c, 'JUMP', 200, 55, ink.a, 'center') }
    label(c, 'early press → land → jump', 120, 105, ink.m, 'center');
  },
  friction(c, t) {
    const p = t % 5, a = Math.min(p, 1.5), coast = clamp(p - 1.5, 0, 1.5);
    const velocity = p < 1.5 ? p * 60 : Math.max(0, 90 - coast * 60);
    const x = 30 + 30 * a * a + 90 * coast - 30 * coast * coast;
    dot(c, x, 53, 8, ink.t); line(c, 20, 65, 220, 65, ink.l);
    label(c, p < 1.5 ? 'hold → speed up' : velocity > 0 ? 'release → slow down' : 'stopped', 120, 16, ink.t, 'center');
    label(c, 'speed', 20, 94); fill(c, 60, 85, velocity / 90 * 155, 8);
  },
  hitstop(c, t) {
    const p = t % 4, freeze = p >= 1.2 && p < 1.65, after = clamp(p - 1.65, 0, 1);
    const x = 30 + clamp(p / 1.2, 0, 1) * 110;
    dot(c, x, 62, 10); fill(c, 150 + after * 55, 45, 28, 34, freeze ? ink.t : ink.m);
    if (freeze) { line(c, 141, 37, 147, 28, ink.a); line(c, 141, 87, 147, 96, ink.a) }
    label(c, p < 1.2 ? 'approach' : freeze ? 'impact: both pause' : 'resume → knockback', 120, 15, freeze ? ink.a : ink.t, 'center');
  },
  iframes(c, t) {
    const p = t % 5, protectedNow = p >= 1 && p < 3.4;
    poly(c, 120, 62, 17, 4, Math.PI / 4, ink.t);
    if (protectedNow) ring(c, 120, 62, 25, ink.a);
    const second = p >= 2, shotTime = second ? 2 : .4, progress = clamp((p - shotTime) / .6, 0, 1);
    if (p >= shotTime && p < shotTime + 1) dot(c, 20 + progress * 75, 62, 5, ink.m);
    label(c, p < 1 ? 'first hit incoming' : p < 2 ? 'damage → protection' : p < 3.4 ? 'next hit ignored' : 'vulnerable again', 120, 15, protectedNow ? ink.a : ink.t, 'center');
    label(c, p < 1 ? 'health: 3' : 'health: 2', 120, 105, ink.m, 'center');
  },
  pool(c, t) {
    const stage = Math.floor(t) % 4, slot = Math.floor(t / 4) % 4;
    for (let i = 0; i < 4; i++) {
      box(c, 20 + i * 28, 53, 22, 26, ink.m); label(c, String(i + 1), 31 + i * 28, 46, ink.m, 'center');
      if (i !== slot || stage === 0 || stage === 3) dot(c, 31 + i * 28, 66, 6, i === slot ? ink.a : ink.m);
    }
    if (stage === 1 || stage === 2) { arrow(c, 145, 66, 174, 66, ink.m); dot(c, 190 + (stage - 1) * 22, 66, 6); label(c, `#${slot + 1}`, 200, 92, ink.a, 'center') }
    label(c, ['ready in pool', 'take a bullet', 'bullet in use', 'return the same bullet'][stage], 120, 16, ink.t, 'center');
    label(c, 'reusable slots', 75, 101, ink.m, 'center');
  },
  fsm(c, t) {
    const a = Math.floor(t / 1.6) % 3, nodes = [['idle', 43], ['run', 120], ['jump', 197]];
    arrow(c, 65, 63, 94, 63, a === 1 ? ink.a : ink.l); arrow(c, 142, 63, 171, 63, a === 2 ? ink.a : ink.l);
    nodes.forEach(([name, x], i) => { ring(c, x, 63, 21, i === a ? ink.a : ink.m); label(c, name, x, 66, i === a ? ink.a : ink.m, 'center') });
    label(c, ['land + release → idle', 'direction held → run', 'jump pressed → jump'][a], 120, 16, ink.t, 'center');
    label(c, 'one active state', 120, 104, ink.m, 'center');
  },
  hitbox(c, t) {
    const k = tri(t * .5), x = 40 + k * 70, hit = x + 40 > 140;
    box(c, 140, 30, 50, 50, hit ? ink.a : ink.m); label(c, 'hurtbox', 165, 98, ink.m, 'center');
    label(c, hit ? 'overlap → hit' : 'no overlap', 120, 14, hit ? ink.a : ink.m, 'center');
    c.fillStyle = hit ? 'rgba(200,241,105,.35)' : 'rgba(217,107,107,.25)'; c.fillRect(x, 42, 40, 26); box(c, x, 42, 40, 26, hit ? ink.a : '#d96b6b');
    label(c, 'hitbox', x + 20, 36, '#d96b6b', 'center');
  },
  astar(c, t) {
    const step = Math.floor(t * 4) % (SEARCH.visited.length + SEARCH.path.length + 6);
    const cell = 16, ox = 40, oy = 22, searching = step < SEARCH.visited.length;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) {
      const blocked = WALLS.has(`${x},${y}`);
      fill(c, ox + x * cell, oy + y * cell, 14, 14, blocked ? ink.m : ink.l);
    }
    for (const [x, y] of SEARCH.visited.slice(0, step)) fill(c, ox + x * cell + 4, oy + y * cell + 4, 6, 6, ink.m);
    if (!searching) for (const [x, y] of SEARCH.path.slice(0, step - SEARCH.visited.length + 1)) fill(c, ox + x * cell + 3, oy + y * cell + 3, 8, 8, ink.a);
    label(c, 'S', ox + 7, oy + 2 * cell + 11, ink.t, 'center'); label(c, 'G', ox + 9 * cell + 7, oy + 2 * cell + 11, ink.t, 'center');
    label(c, searching ? 'explore promising tiles' : 'trace cheapest route', 120, 13, ink.a, 'center');
  },
  particles(c, t) {
    for (let i = 0; i < 48; i++) {
      const life = ((t * .8 + i / 48) % 1), a = -Math.PI / 2 + (hash(i) - .5) * 1.5, sp = 40 + hash(i + 7) * 60;
      const x = 120 + Math.cos(a) * sp * life, y = 98 + Math.sin(a) * sp * life + 70 * life * life;
      c.globalAlpha = 1 - life; dot(c, x, y, 1 + 2.5 * (1 - life), life < .4 ? ink.t : ink.a);
    } c.globalAlpha = 1; fill(c, 110, 98, 20, 4, ink.m);
    label(c, 'emit → move → fade', 120, 14, ink.t, 'center');
  },
  timestep(c, t) {
    const shift = (t * 28) % 240;
    label(c, 'physics: equal time steps', 12, 15, ink.a);
    label(c, 'drawing: variable intervals', 12, 66, ink.m);
    for (let i = -1; i < 25; i++) {
      const x = 12 + i * 20 - shift;
      if (x >= 12 && x <= 228) line(c, x, 25, x, 43, ink.a, 2);
    }
    for (let cycle = -1; cycle < 3; cycle++) for (const offset of [0, 13, 48, 69, 81, 124, 155, 174, 218]) {
      const x = 12 + cycle * 240 + offset - shift;
      if (x >= 12 && x <= 228) line(c, x, 77, x, 95, ink.m, 2);
    }
  },
  steering(c, t) {
    const s = this.s ?? (this.s = { x: 30, y: 80, vx: 20, vy: 0, last: t }); const dt = Math.min(.05, t - s.last); s.last = t;
    const tx = 120 + Math.cos(t * .7) * 80, ty = 55 + Math.sin(t * 1.1) * 35;
    let dx = tx - s.x, dy = ty - s.y; const d = Math.hypot(dx, dy) || 1; const speed = 80;
    s.vx += (dx / d * speed - s.vx) * Math.min(1, dt * 3); s.vy += (dy / d * speed - s.vy) * Math.min(1, dt * 3);
    s.x += s.vx * dt; s.y += s.vy * dt; ring(c, tx, ty, 7, ink.m);
    const a = Math.atan2(s.vy, s.vx); poly(c, s.x, s.y, 9, 3, a);
    label(c, 'turn gradually towards target', 120, 14, ink.t, 'center');
  },
  tunnel(c, t) {
    const p = (t * .5) % 1; box(c, 118, 25, 4, 69, ink.m); label(c, 'wall', 120, 106, ink.m, 'center');
    const step = 70, steps = Math.min(3, Math.floor(p * 4));
    for (let i = 0; i <= steps; i++) dot(c, 14 + i * step, 30, 5, i === steps ? ink.t : ink.l);
    label(c, 'big steps skip wall', 8, 18, ink.m);
    const sweep = Math.min(14 + p * 3 * step, 112); dot(c, sweep, 78, 5, ink.a); fill(c, 14, 78, sweep - 14, 1, ink.a);
    label(c, 'swept: stops', 8, 66, ink.a);
  },
  noise(c, t) {
    const n = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(hash(i + seed), hash(i + 1 + seed), f * f * (3 - 2 * f)) };
    for (const [offset, title] of [[0, 'seed 42'], [120, 'seed 42 again']]) {
      c.beginPath(); for (let x = 0; x <= 108; x += 2) {
        const y = 45 + n(x / 24 + t * .35, 42) * 40;
        c[x ? 'lineTo' : 'moveTo'](offset + 6 + x, y);
      }
      c.strokeStyle = ink.a; c.lineWidth = 2; c.stroke(); label(c, title, offset + 60, 18, ink.t, 'center');
    }
    label(c, 'same inputs → same pattern', 120, 105, ink.m, 'center');
  },
  budget(c, t) {
    const logic = 4 + Math.sin(t) * 1, physics = 3 + Math.sin(t * .7) * .6, render = 7 + (1 + Math.sin(t * .5)) * 2;
    let x = 12; for (const [ms, color] of [[logic, ink.m], [physics, ink.t], [render, ink.a]]) { fill(c, x, 43, ms * 10, 24, color); x += ms * 10 }
    const limit = 12 + 1000 / 60 * 10; line(c, limit, 32, limit, 77, ink.t, 2);
    label(c, 'CPU: logic + physics + render prep', 120, 15, ink.t, 'center');
    label(c, `${(logic + physics + render).toFixed(1)} ms / 16.7 ms`, 120, 96, ink.a, 'center');
  },
  drawcalls(c, t) {
    for (const offset of [0, 120]) for (let i = 0; i < 12; i++) {
      const x = offset + 18 + i % 4 * 22, y = 29 + Math.floor(i / 4) * 20;
      fill(c, x, y, 15, 13, offset ? ink.a : ink.m);
      if (!offset) box(c, x - 2, y - 2, 19, 17, ink.l);
    }
    box(c, 133, 24, 91, 61, ink.a);
    const index = Math.floor(t * 3) % 12; dot(c, 25 + index % 4 * 22, 35 + Math.floor(index / 4) * 20, 2, ink.t);
    label(c, 'separate', 60, 15, ink.m, 'center'); label(c, 'compatible batch', 180, 15, ink.a, 'center');
    label(c, '12 calls', 60, 104, ink.m, 'center'); label(c, '1 call', 180, 104, ink.a, 'center');
  },
  partition(c, t) {
    const qx = 120 + Math.cos(t * .8) * 70, qy = 63 + Math.sin(t * 1.1) * 17, cs = 26, radius = 18;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 9; col++) {
      const x = 3 + col * cs, y = 25 + row * cs;
      const hit = Math.abs(qx - (x + cs / 2)) < cs / 2 + radius && Math.abs(qy - (y + cs / 2)) < cs / 2 + radius;
      box(c, x, y, cs - 1, cs - 1, hit ? ink.a : ink.l);
    }
    for (let i = 0; i < 26; i++) {
      const x = 6 + hash(i) * 226, y = 28 + hash(i + 3) * 69, near = Math.hypot(x - qx, y - qy) < radius;
      dot(c, x, y, 2.5, near ? ink.t : ink.m);
    }
    ring(c, qx, qy, radius, ink.a);
    label(c, 'search cells → test neighbours', 120, 14, ink.t, 'center');
  },
  overdraw(c, t) {
    const count = 2 + Math.floor(tri(t / 8) * 4);
    for (let i = 0; i < count; i++) { c.fillStyle = 'rgba(200,241,105,.2)'; c.fillRect(24 + i * 16, 28 + i * 3, 112, 48) }
    ring(c, 111, 53, 5, ink.t); label(c, 'overlap costs more', 120, 15, ink.t, 'center');
    label(c, `${count} layers at the marked pixel`, 120, 105, ink.m, 'center');
  },
  slicing(c, t) {
    const done = Math.min(8, Math.floor(t % 6 * 2));
    label(c, 'one large job', 12, 15, ink.m); fill(c, 12, 23, 216, 13, ink.m);
    label(c, 'small batches over 8 frames', 12, 56, ink.a);
    for (let i = 0; i < 8; i++) { box(c, 12 + i * 27, 64, 23, 20, ink.l); if (i < done) fill(c, 14 + i * 27, 66, 19, 16, ink.a) }
    label(c, done === 8 ? 'complete → use new result' : `${done} of 8 batches done`, 120, 105, ink.t, 'center');
  },
  atlas(c, t) {
    const idx = Math.floor(t * 3) % 12;
    for (let i = 0; i < 12; i++) { const x = 16 + (i % 4) * 28, y = 14 + Math.floor(i / 4) * 28; box(c, x, y, 26, 26, i === idx ? ink.a : ink.l); poly(c, x + 13, y + 13, 7, 3 + i % 5, i, i === idx ? ink.a : '#555b66') }
    arrow(c, 136, 55, 170, 55, ink.m); const x = 190, y = 38; poly(c, x + 13, y + 13, 10, 3 + idx % 5, idx, ink.a); box(c, x - 4, y - 4, 38, 38, ink.m); label(c, 'one image, many sprites', 120, 104, ink.m, 'center');
  },
  chunks(c, t) {
    const px = 42 + tri(t / 10) * 156, py = 61, cs = 26;
    const playerCell = Math.floor((px - 3) / cs);
    const state = this.s ?? (this.s = { loaded: new Set() });
    for (let i = 0; i < 9; i++) {
      const distance = Math.abs(i - playerCell);
      if (distance <= 1) state.loaded.add(i); else if (distance > 2) state.loaded.delete(i);
      for (let row = 0; row < 2; row++) {
        const x = 3 + i * cs, y = 33 + row * cs;
        if (state.loaded.has(i)) fill(c, x + 1, y + 1, cs - 3, cs - 3, distance <= 1 ? 'rgba(200,241,105,.25)' : 'rgba(200,241,105,.09)');
        box(c, x, y, cs - 2, cs - 2, state.loaded.has(i) ? ink.a : ink.l);
      }
    }
    dot(c, px, py, 5, ink.t); label(c, 'load nearby • retain a buffer', 120, 15, ink.t, 'center');
    label(c, 'unload only when farther away', 120, 106, ink.m, 'center');
  }
};

// [group, demo key, name, tagline, explanation, prompt]
const TERMS = [
  ['3D & rendering', 'raycasting', 'Raycasting', 'ask what a straight line hits', 'A raycast checks along an invisible line from a starting point. It can report the nearest surface, making it useful for aiming, checking the ground or selecting an object with the mouse. It does not move a physical projectile.', 'Cast a ray from the weapon muzzle along its aim direction, up to 100 world units. Ignore the shooter and return the nearest valid hit: object, position and unit surface normal. Handle no hit, and draw the ray in debug mode.'],
  ['3D & rendering', 'normals', 'Normals', 'which way a surface faces', 'A surface normal points straight out from a surface. Games usually use a normal of length one to calculate lighting, bounce a ball off a wall or check whether a slope is gentle enough to walk on.', 'Use a normalised surface normal to reflect projectile velocity on impact. For ground checks, compare its dot product with world up to cos(45 degrees): accept slopes up to 45 degrees. Treat steeper surfaces as unwalkable, and show normals in debug mode.'],
  ['3D & rendering', 'lod', 'Level of detail', 'less detail in the distance', 'Level of detail, or LOD, uses simpler versions of an object when it looks smaller on screen. A faraway tree needs fewer triangles than a nearby one. This can save drawing work without an obvious change in appearance.', 'Give trees three model levels of roughly 5,000, 1,200 and 200 triangles. Start with switches at 20 and 60 metres, using consistent world units. Add a 2-metre buffer around each threshold to prevent repeated switching. Crossfade over 0.2 seconds if supported; measure the cost.'],
  ['3D & rendering', 'frustum', 'Frustum culling', 'skip objects outside the camera view', 'The view frustum is the region a camera can see, between its near and far limits. Frustum culling skips drawing objects completely outside it. It does not detect objects hidden behind other objects.', 'Test each object’s bounding sphere against all six camera-frustum planes. Skip it only when the whole sphere is outside a plane; keep objects crossing an edge. Show drawn and culled counts in debug mode, and test both perspective and orthographic cameras.'],
  ['3D & rendering', 'fragment', 'Fragment shader', 'calculate colour across a surface', 'A fragment shader runs on the graphics card for small pieces of a drawn shape, usually corresponding to pixels. It calculates colours and effects such as water or fog. Depth tests and blending can still change what reaches the screen.', 'Write a fragment shader that blends two colours using a slow sine wave driven by elapsed time and UV coordinates. Expose both colours and wave speed. Avoid texture reads for this effect and check the result and frame time on a target mobile device.'],
  ['3D & rendering', 'billboard', 'Billboarding', 'a flat picture that faces the camera', 'A billboard is a flat image that turns to face the camera. It is useful for smoke, distant trees and labels above characters. It stays readable as the view moves, but it is still a flat surface.', 'Create a health-bar quad above each enemy that fully faces the camera, including when the camera looks down. Keep its screen size constant using the camera projection, hide it behind the camera, and decide whether scenery should hide it.'],
  ['3D & rendering', 'quaternion', 'Quaternions', 'a reliable way to store 3D rotation', 'A quaternion stores a 3D rotation using four numbers. It avoids gimbal lock, where angle-based rotation loses a direction of movement. With the right interpolation, it can also turn an object smoothly between two orientations.', 'Store turret orientation as a unit quaternion. Each update, find the shortest angle to the target orientation and slerp by min(1, 180 degrees per second × delta time / angle). Handle a near-zero angle, choose the shortest quaternion path and normalise the result.'],
  ['3D & rendering', 'zfight', 'Z-fighting', 'surfaces competing for the same depth', 'Z-fighting is the patchy or flickering result of surfaces having almost the same depth. The renderer cannot reliably choose which one is in front. Separating the surfaces or improving depth precision can help.', 'Fix flickering road markings using the engine’s decal depth bias or a small offset along the road normal. Check several viewing distances. Review near and far clip planes for the scene’s scale without clipping needed scenery; do not rely on a universal offset.'],
  ['Game feel', 'delta', 'Delta time', 'distance based on time, not frames', 'Delta time is the elapsed time between updates. Moving at speed × delta time keeps a steady movement speed across different frame rates. Physics needs more care: large time steps can still cause unstable motion or missed collisions.', 'For simple constant-speed movement, add velocity × delta time in seconds to position. Verify that 30 and 60 updates per second cover the same distance in one second. For collision physics, use the engine’s fixed update; reset elapsed time after a pause.'],
  ['Game feel', 'coyote', 'Coyote time', 'a late jump that still counts', 'Coyote time lets a player jump briefly after walking off a ledge. A small grace period, often about a tenth of a second, makes a slightly late button press feel fair. It should not grant an extra jump after jumping.', 'Allow a jump while grounded or within 0.12 seconds of leaving a ledge. Consume this permission as soon as a jump starts and restore it only on landing. Test presses just inside and outside the window, and repeated presses after jumping.'],
  ['Game feel', 'easing', 'Easing', 'change speed during an animation', 'Easing changes how an animation progresses over time. An ease-out starts quickly and slows near the end; an ease-in does the reverse. The path can stay the same while the motion feels different.', 'Slide a menu panel to its final position over 0.35 seconds. Clamp elapsed time / duration to 0–1, apply cubic ease-out 1 − (1 − t)^3, and interpolate between fixed start and end positions. Finish exactly at the end and respect reduced motion.'],
  ['Game feel', 'shake', 'Screen shake', 'a brief camera jolt on impact', 'Screen shake briefly offsets the camera to emphasise a hit or explosion. The shake fades away while the camera keeps following the action. Keep it subtle and offer a strength control, including off.', 'Add a 0–1 shake intensity that rises on impact and falls by 1.5 per second. Use its square to scale smooth noise offsets, applied after normal camera following. Keep the HUD still, prevent offset drift and provide a strength setting that can disable shake.'],
  ['Game feel', 'squash', 'Squash and stretch', 'change shape to show weight', 'Squash and stretch exaggerates a moving object’s shape: a ball flattens on impact and stretches as it moves quickly. Widening it as it flattens keeps its size believable. Usually only the artwork changes, not its collision shape.', 'Stretch the falling sprite vertically with speed, capped at 1.35×. Squash it to 0.7× height for 0.08 seconds on landing, then ease back to normal. Use reciprocal horizontal scale to preserve 2D area, anchor the feet and leave the collider unchanged.'],
  ['Game feel', 'deadzone', 'Camera deadzone', 'move a little before the camera follows', 'A camera deadzone is an area where the player can move without shifting the view. When the player reaches its edge, the camera starts following. This avoids a camera that reacts to every small movement.', 'Use a centred 120 × 80 screen-pixel camera deadzone. Convert its edges to world coordinates for the current zoom. Move the camera only enough to keep the player inside it, then clamp to level bounds. Test small movements, edge crossings and zoom changes.'],
  ['Game feel', 'buffer', 'Input buffering', 'remember a button pressed a little early', 'Input buffering briefly remembers an action that cannot happen yet. For example, pressing jump just before landing can trigger a jump as soon as the feet touch the ground. An old press should expire instead of causing a surprise action.', 'Remember a jump press for 0.15 seconds. Execute it as soon as jumping is allowed, including on landing, then clear it. Expire unused presses and clear them on pause or respawn. Test early, expired and repeated presses so each press triggers at most one jump.'],
  ['Game feel', 'friction', 'Acceleration and friction', 'build speed, then slow down', 'Acceleration builds a character’s speed while a direction is held. In many character controllers, “friction” is the slowing force applied when the player lets go. Adjusting both makes movement feel more slippery or more responsive.', 'Move velocity towards a tunable target speed at 900 units/s² while a direction is held. With no input, move velocity towards zero at 1,200 units/s² without crossing zero. Use the physics timestep and expose maximum speed, acceleration and deceleration.'],
  ['Game feel', 'hitstop', 'Hit stop', 'a tiny pause when an attack lands', 'Hit stop briefly freezes an attacker and their target at the moment of impact. The pause gives the eye time to notice the hit. It usually lasts only a fraction of a second, while menus and sound can continue.', 'On a confirmed hit, freeze the attacker’s and target’s movement and animation for 0.07 seconds. Count down with an unscaled clock and then resume their saved state. Keep UI and audio running, and avoid applying damage again during the freeze.'],
  ['Game feel', 'iframes', 'Invincibility frames', 'brief protection from more damage', 'Invincibility frames, often called i-frames, are a short period when damage is ignored. They can follow a hit or be part of a dodge. A visible cue helps the player know when protection starts and ends.', 'After damage, ignore further damage for 1.2 seconds. Show a steady outline or gentle fade while protected and remove it when the timer ends. Keep movement and pickups working. Test multiple hits in one update; avoid rapid flashing.'],
  ['Systems', 'pool', 'Object pooling', 'reuse objects instead of rebuilding them', 'An object pool keeps spare objects, such as bullets, ready to use again. Resetting and reusing them can reduce allocation and cleanup work. A pool uses memory too, so choose its size based on the game’s needs.', 'Pre-create a pool of 64 bullets. On checkout, reset position, velocity, lifetime, collision flags and effects. Return expired or hit bullets once only. If none are free, skip that shot and count the event in a debug counter; measure peak usage.'],
  ['Systems', 'fsm', 'Finite state machine', 'clear rules for changing behaviour', 'A finite state machine has a small set of states and rules for switching between them. One active state might be idle, running or jumping. This makes the behaviour and its allowed transitions easier to follow.', 'Build a player state machine with idle, run and jump states and enter, update and exit hooks. Use movement input, jump permission and landing to drive explicit transitions. Show the active state in debug mode and ensure each transition runs its hooks once.'],
  ['Systems', 'hitbox', 'Hitbox and hurtbox', 'where an attack meets a target', 'A hitbox marks the damaging part of an attack. A hurtbox marks the area that can receive damage. When the two overlap during an active attack, the game can register a hit without relying on the exact artwork.', 'Attach a hurtbox to each character and enable each attack hitbox only during its active swing. Apply damage once per attack per target, checking teams and invulnerability first. Add a debug toggle that draws both boxes and highlights a confirmed overlap.'],
  ['Systems', 'astar', 'A* pathfinding', 'find a low-cost route around obstacles', 'A* finds a route by considering both the cost travelled so far and an estimate of the remaining cost. With a suitable estimate, it finds a cheapest route around obstacles. On an equal-cost grid, that means a shortest route.', 'Implement A* on a grid with four-direction movement and cost 1 per walkable tile. Use Manhattan distance as the heuristic and a priority queue ordered by cost so far plus estimated remaining cost. Return the path, or an empty list if unreachable. Test blocked goals and start equals goal.'],
  ['Systems', 'particles', 'Particle system', 'small moving pieces that make an effect', 'A particle system makes effects from many small, short-lived shapes or images. An emitter creates them, then each particle moves, changes appearance and disappears. Sparks, rain and smoke use different settings for the same basic idea.', 'Emit 60 particles per second with a 0.8-second lifetime, an upward cone of initial velocities and downward gravity. Fade opacity to zero over each lifetime. Reuse particles from a bounded pool and use a time accumulator so emission is stable across frame rates.'],
  ['Systems', 'timestep', 'Fixed timestep', 'update physics in equal time steps', 'A fixed timestep advances physics by the same amount of simulated time on every update. A rendered frame may need zero, one or several physics updates. This improves consistency, but does not by itself guarantee identical results on every machine.', 'Run physics with a 1/60-second accumulator step and draw between the previous and current states using the remainder / step. Cap catch-up at five steps per frame; if overloaded, discard excess whole steps and keep the remainder. Reset on resume and document the slowdown tradeoff.'],
  ['Systems', 'steering', 'Steering behaviors', 'gradually turn towards a goal', 'Steering changes an agent’s velocity towards a desired movement. It can chase a target, slow down on arrival or keep distance from neighbours. Limiting acceleration makes the change gradual instead of an instant turn.', 'Implement seek and arrive: aim desired velocity at the target and reduce speed within 60 world units. Limit the acceleration used to approach that velocity, integrate with delta time and cap speed. Handle zero distance and add bounded separation from nearby agents.'],
  ['Systems', 'tunnel', 'Tunneling', 'when a fast object skips a thin wall', 'A fast object can be before a wall in one update and beyond it in the next. Testing only its final position misses the collision: this is tunnelling. Checking the path travelled can catch the wall between updates.', 'For each bullet, sweep from its previous to its intended next position and stop at the first valid hit. Use a ray for a point-like bullet or a sphere/capsule cast for a bullet with size. Ignore the shooter and test thin walls at high speeds and low update rates.'],
  ['Systems', 'noise', 'Seeded noise', 'natural variation from a repeatable seed', 'Noise gives smoothly varying values that can shape hills, clouds or caves. A seed makes the pattern repeatable. The same seed, coordinates and generation settings produce the same result, so players can share a map.', 'Generate terrain from seeded value noise with four layers. Double frequency and halve amplitude for each layer, then normalise the result. Take the seed and world coordinates as inputs so neighbouring chunks join. Verify that identical inputs reproduce identical heights.'],
  ['Performance', 'budget', 'Frame budget', 'how much time one frame can take', 'At 60 frames per second, each frame has about 16.7 milliseconds to finish on time. Measuring CPU and GPU work helps reveal what is delaying it. The two can overlap, so their times should not simply be added together.', 'Add an overlay for frame interval, CPU update time and GPU frame time where supported. Show rolling averages and high-percentile times against a 16.7 ms target for 60 fps. Keep CPU and GPU measurements separate and record slow frames for investigation.'],
  ['Performance', 'drawcalls', 'Draw calls', 'requests to draw objects', 'A draw call asks the graphics system to draw some geometry. Many small calls can add CPU overhead. Compatible objects may share a batch or use instancing, but fewer calls do not always mean a faster frame.', 'Measure draw calls and CPU/GPU frame time before and after optimisation. Batch static tiles per chunk when material settings match, and instance repeated meshes with compatible materials. Preserve transparency order and culling, and report the measured tradeoffs.'],
  ['Performance', 'partition', 'Spatial partitioning', 'narrow the search to nearby objects', 'Spatial partitioning groups objects by location using a grid or tree. Collision checks can then focus on nearby candidates rather than every possible pair. The candidates still need an exact collision test.', 'Use a uniform grid with 64-unit cells for collision candidates. Insert each object into every cell its bounds overlap, including at negative coordinates. Deduplicate pairs that share several cells, then run exact collision tests. Compare results and timing with an all-pairs check.'],
  ['Performance', 'overdraw', 'Overdraw', 'drawing over the same pixels again', 'Overdraw happens when several surfaces cover the same pixels. Transparent effects often need every overlapping layer to be shaded and blended. Large stacks of smoke or glow can therefore be expensive, especially on mobile devices.', 'Measure the smoke effect with an overdraw view and GPU timing. Reduce particle count and screen area, trim empty sprite borders and test a lower-resolution effect buffer if supported. Compare the appearance and cost; increasing particle lifetime alone can increase overlap.'],
  ['Performance', 'slicing', 'Time slicing', 'do a large job a little at a time', 'Time slicing splits a large task across several frames. Each frame does a small amount of work, leaving time for play and drawing. The job takes longer to finish, but avoids one long interruption.', 'Rebuild the navigation grid in small batches, checking a 2 ms deadline between batches. Save progress and resume next frame. Keep the old grid active until an atomic swap to the finished one. Support cancellation and ensure one batch cannot greatly exceed the budget.'],
  ['Performance', 'atlas', 'Texture atlas', 'many pictures inside one texture', 'A texture atlas packs smaller images into one larger image. Each sprite uses just its own rectangle. Sharing a texture can reduce texture switches and enable batching when other drawing settings also match.', 'Pack sprites into an atlas within the target device’s texture limit, starting at 2048 × 2048. Export named rectangles as JSON. Extrude edge pixels into padding sized for the filtering and mip levels; test for bleeding when zoomed out. Batch only compatible materials.'],
  ['Performance', 'chunks', 'Chunk streaming', 'bring in nearby pieces of the world', 'Chunk streaming divides a world into sections and loads nearby ones as the player moves. Distant sections can leave memory. Loading ahead of the player helps avoid pauses and gaps at the edges.', 'Split the world into 32 × 32 tile chunks. Load within a two-chunk radius and unload beyond three to avoid repeated loads at borders. Queue background loading, limit work per frame and retain changed world data. Handle failed loads, teleports and collision before a chunk is ready.']
];

const CAPTIONS = {
  "raycasting": "The solid ray stops at the nearest circle. The dotted part is beyond the hit.",
  "normals": "The arrow stays at a right angle to the tilting surface.",
  "lod": "As distance grows, the shape switches to fewer sides. This is a 2D illustration of model detail.",
  "frustum": "Top view: green objects touch the viewing region; grey objects are fully outside it.",
  "fragment": "Each small square gets a colour from its position and time. The wave comes from the shader calculation.",
  "billboard": "As the view turns, a fixed picture becomes edge-on. The billboard keeps its face visible.",
  "quaternion": "The cube blends between two 3D orientations. The marked corner helps you follow the turn.",
  "zfight": "Left: nearly equal depths produce unstable patches. Right: a depth offset keeps the stripe visible.",
  "delta": "After the same time, fixed distance per frame travels farther at 60 fps. Time-scaled motion travels equally far.",
  "coyote": "At 1/5 speed: the player leaves the ledge, presses jump within the grace window, then jumps.",
  "easing": "Both dots start together and finish together. Ease-out travels faster at first and slows near the end.",
  "shake": "Impact briefly shifts the scene. The camera settles and the label stays still.",
  "squash": "The ball stretches in flight and flattens at ground contact. Its 2D area stays the same.",
  "deadzone": "The player moves inside the box. Background dots shift only when the camera follows at an edge.",
  "buffer": "At 1/5 speed: jump is pressed before landing, stored, then consumed as the player lands and jumps.",
  "friction": "Holding input builds speed. Releasing it reduces speed to zero; the bar shows the current speed.",
  "hitstop": "Shown slowly: contact freezes both objects briefly, then the target moves away.",
  "iframes": "Shown slowly: the first hit reduces health. The outline marks protection, so the next hit is ignored.",
  "pool": "A numbered slot lends out a bullet, then receives that same bullet back for reuse.",
  "fsm": "Input and landing events switch the highlighted state. Only one state is active.",
  "hitbox": "The moving attack box registers a hit only while it overlaps the target’s hurtbox.",
  "astar": "S is the start and G the goal. Small marks show searched tiles; the green route avoids the solid walls.",
  "particles": "Particles leave the emitter, move under gravity, then shrink and fade as their lifetime runs out.",
  "timestep": "Equal gaps mark physics updates. Uneven gaps mark rendered frames on the same moving timeline.",
  "steering": "The triangle adjusts its movement gradually to chase the ring instead of turning instantly.",
  "tunnel": "Position-only checks skip the wall. A swept check examines the travelled path and stops at contact.",
  "noise": "Both terrain strips use seed 42 and the same coordinates, so their patterns match.",
  "budget": "The stacked bar shows illustrative CPU work. Passing the vertical line exceeds a 60 fps frame budget.",
  "drawcalls": "The same 12 objects are drawn separately or in one compatible batch. Outlines show the grouping.",
  "partition": "The ring is the search area. Highlighted grid cells narrow the candidates before exact distance checks.",
  "overdraw": "The marked pixel gets brighter as more transparent layers cover it. Each layer adds drawing work.",
  "slicing": "The same job is split into eight batches. The new result is used only when all batches finish.",
  "atlas": "The outlined tile in the shared texture is the sprite drawn on the right.",
  "chunks": "The white player loads nearby columns. A wider retention zone avoids unloading at every boundary."
};

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Pick an informative still for each concept when reduced motion is requested.
const STILL_TIMES = { raycasting: 0, hitbox: 1, coyote: 1.7, buffer: 1.8, delta: 3, hitstop: 1.4, iframes: 2.5, astar: (SEARCH.visited.length + SEARCH.path.length) / 4, friction: 1.5, slicing: 2.5 };

export function gameDevTool() {
  const root = document.getElementById('gamedev-terms'); if (!root) return { activate() {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = []; let built = false, running = false, paused = false, raf = 0, last = null, tabOn = false;
  const subTabs = [...document.querySelectorAll('.gamedev-subtabs [role=tab]')];
  const toggle = document.getElementById('gamedev-playback');
  const status = document.getElementById('gamedev-playback-status');

  function pickInk() {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    ink = { a: v('--lime') || ink.a, m: v('--muted') || v('--text-secondary') || ink.m, t: v('--text') || ink.t, l: v('--line-strong') || ink.l };
  }
  function frame(card, t) {
    const { ctx, key } = card; ctx.clearRect(0, 0, W, H); ctx.save(); ctx.lineCap = 'round';
    try { demos[key].call(card, ctx, t) } finally { ctx.restore() }
  }
  function still(card) { card.s = undefined; frame(card, STILL_TIMES[card.key] ?? 1.2) }
  function build() {
    built = true; pickInk(); let html = '', group = '';
    for (const [index, [g, key, name, tag, text, prompt]] of TERMS.entries()) {
      if (g !== group) { if (group) html += '</div></section>'; group = g; html += `<section class="gamedev-group" aria-labelledby="gd-${slug(g)}"><h3 id="gd-${slug(g)}">${esc(g)}</h3><div class="gamedev-grid">` }
      html += `<article class="gamedev-card" id="term-${slug(name)}" aria-labelledby="gd-title-${key}"><figure class="gamedev-preview"><div class="gamedev-demo"><canvas width="${W * 2}" height="${H * 2}" role="img" aria-label="${esc(name)} demonstration" aria-describedby="gd-caption-${key}" data-demo="${key}"></canvas></div><figcaption id="gd-caption-${key}">${esc(CAPTIONS[key])}</figcaption><button type="button" class="studio-link gamedev-replay" data-replay="${key}" aria-label="Replay ${esc(name)} preview">Replay</button></figure><p class="gamedev-num">${String(index + 1).padStart(2, '0')}</p><h4 id="gd-title-${key}">${esc(name)}</h4><p class="gamedev-tag">${esc(tag)}</p><p>${esc(text)}</p><div class="gamedev-prompt"><div class="gamedev-prompt-bar"><span>Prompt</span><button type="button" class="studio-link" data-copy aria-label="Copy ${esc(name)} prompt">Copy prompt</button></div><code>${esc(prompt)}</code></div></article>`;
    }
    root.innerHTML = html + '</div></section>';
    for (const canvas of root.querySelectorAll('canvas')) {
      const ctx = canvas.getContext('2d'); if (!ctx) continue;
      ctx.scale(2, 2); cards.push({ canvas, ctx, key: canvas.dataset.demo, visible: false, time: 0, s: undefined });
    }
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) { const card = cards.find(x => x.canvas === entry.target); if (card) card.visible = entry.isIntersecting }
      sync();
    }, { threshold: .01 });
    cards.forEach(card => io.observe(card.canvas));
    root.addEventListener('click', async event => {
      const replay = event.target.closest('[data-replay]');
      if (replay) {
        const card = cards.find(x => x.key === replay.dataset.replay); if (!card) return;
        card.time = 0; card.s = undefined;
        if (reduce.matches) still(card); else frame(card, 0);
        return;
      }
      const button = event.target.closest('[data-copy]'); if (!button) return;
      const text = button.closest('.gamedev-prompt').querySelector('code').textContent;
      try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; status.textContent = 'Prompt copied.' }
      catch { button.textContent = 'Copy failed'; status.textContent = 'Copy failed. Select the prompt text to copy it.' }
      setTimeout(() => { button.textContent = 'Copy prompt' }, 1600);
    });
    cards.forEach(card => reduce.matches ? still(card) : frame(card, 0));
  }
  function loop(ms) {
    raf = 0; if (!running) return;
    // Local clocks do not jump when a card, browser tab or Studio panel is hidden.
    const dt = last === null ? 0 : Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms;
    for (const card of cards) if (card.visible) { card.time += dt; frame(card, card.time) }
    raf = requestAnimationFrame(loop);
  }
  function sync() {
    running = tabOn && !root.hidden && !document.hidden && !paused && !reduce.matches && cards.some(card => card.visible);
    if (running && !raf) { last = null; raf = requestAnimationFrame(loop) }
    else if (!running) { if (raf) cancelAnimationFrame(raf); raf = 0; last = null }
    if (toggle) { toggle.disabled = reduce.matches; toggle.textContent = paused ? 'Play previews' : 'Pause previews' }
    for (const button of root.querySelectorAll('[data-replay]')) button.disabled = reduce.matches;
  }
  if (toggle) toggle.onclick = () => { paused = !paused; status.textContent = paused ? 'Previews paused. Replay resets a preview to its start.' : 'Previews playing.'; sync() };
  reduce.addEventListener?.('change', () => {
    cards.forEach(card => { card.time = 0; card.s = undefined; if (reduce.matches) still(card); else frame(card, 0) });
    status.textContent = reduce.matches ? 'Reduced motion: still previews with descriptions.' : paused ? 'Previews paused.' : 'Previews playing.';
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  function showSub(name, focus) {
    for (const button of subTabs) { const on = button.id === 'gamedev-tab-' + name; button.setAttribute('aria-selected', String(on)); button.tabIndex = on ? 0 : -1; document.getElementById(button.getAttribute('aria-controls')).hidden = !on; if (on && focus) button.focus() }
    document.getElementById('gamedev-controls').hidden = name !== 'terms';
    sync();
  }
  subTabs.forEach(button => {
    button.onclick = () => showSub(button.id.replace('gamedev-tab-', ''));
    button.onkeydown = event => {
      const i = subTabs.indexOf(button), n = event.key === 'Home' ? 0 : event.key === 'End' ? subTabs.length - 1 : event.key === 'ArrowRight' ? (i + 1) % subTabs.length : event.key === 'ArrowLeft' ? (i + subTabs.length - 1) % subTabs.length : -1;
      if (n >= 0) { event.preventDefault(); showSub(subTabs[n].id.replace('gamedev-tab-', ''), true) }
    };
  });
  return { activate(on) {
    tabOn = on;
    if (on && !built) { build(); status.textContent = reduce.matches ? 'Reduced motion: still previews with descriptions.' : 'Previews play while in view. Some examples are slowed down.' }
    sync();
  } };
}
export const GAMEDEV_TERM_COUNT = TERMS.length;
