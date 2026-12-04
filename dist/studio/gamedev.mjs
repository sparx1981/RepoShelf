// Studio → Game Dev. A plain-language glossary of game development terms.
// Every term has a short explanation, a prompt that can be pasted into an AI
// coding assistant, and a small live canvas demo. Demos only animate while the
// tab is open and the card is on screen, and they hold still for visitors who
// prefer reduced motion.
const W = 240, H = 110;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
const saw = (t, p) => (t % p) / p;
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

// Demos receive (ctx, seconds, state). State persists between frames.
const demos = {
  raycasting(c, t) {
    const o = [24, 55], a = Math.sin(t * .8) * .55, d = [Math.cos(a), Math.sin(a)];
    const circles = [[150, 38, 17], [196, 78, 15]]; let best = 400;
    for (const [cx, cy, r] of circles) {
      const fx = o[0] - cx, fy = o[1] - cy, b = fx * d[0] + fy * d[1], q = fx * fx + fy * fy - r * r, disc = b * b - q;
      if (disc >= 0) { const s = -b - Math.sqrt(disc); if (s > 0 && s < best) best = s }
      ring(c, cx, cy, r);
    }
    line(c, o[0], o[1], o[0] + d[0] * best, o[1] + d[1] * best, ink.a, 1.5);
    dot(c, o[0], o[1], 4, ink.t); if (best < 400) dot(c, o[0] + d[0] * best, o[1] + d[1] * best, 4);
  },
  normals(c, t) {
    const a = Math.sin(t * .9) * .5, cx = 120, cy = 62, dx = Math.cos(a) * 70, dy = Math.sin(a) * 70;
    line(c, cx - dx, cy - dy, cx + dx, cy + dy, ink.t, 3);
    const nx = Math.sin(a), ny = -Math.cos(a); arrow(c, cx, cy, cx + nx * 38, cy + ny * 38);
    label(c, 'normal', cx + nx * 38 + 6, cy + ny * 38, ink.a);
  },
  lod(c, t) {
    const z = tri(t * .12), r = lerp(38, 9, z), n = Math.round(lerp(28, 5, z));
    poly(c, 120, 55, r, n, t * .3);
    label(c, `${n} sides`, 120, 104, ink.m, 'center'); label(c, z < .5 ? 'near' : 'far', 14, 16, ink.t);
  },
  frustum(c, t) {
    c.beginPath(); c.moveTo(24, 55); c.lineTo(228, 8); c.lineTo(228, 102); c.closePath(); c.fillStyle = 'rgba(200,241,105,.12)'; c.fill(); c.strokeStyle = ink.a; c.lineWidth = 1; c.stroke();
    for (let i = 0; i < 16; i++) {
      const x = 50 + hash(i) * 180, y = 55 + Math.sin(t * .7 + i * 1.7) * 48 * hash(i + 9) + (hash(i + 4) - .5) * 40;
      const half = (x - 24) / 204 * 47 + 2, inside = Math.abs(y - 55) < half;
      dot(c, x, clamp(y, 6, 104), 3.5, inside ? ink.a : ink.l);
    }
    dot(c, 24, 55, 5, ink.t);
  },
  fragment(c, t) {
    const cols = 30, rows = 14, w = W / cols, h = H / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = (Math.sin(x * .45 + t * 1.6) + Math.sin(y * .6 - t * 1.2) + Math.sin((x + y) * .3 + t)) / 3 * .5 + .5;
      c.fillStyle = `rgb(${Math.round(60 + 140 * v)},${Math.round(70 + 171 * v)},${Math.round(90 + 15 * v)})`; c.fillRect(x * w, y * h, w - 1, h - 1);
    }
  },
  billboard(c, t) {
    const k = Math.abs(Math.cos(t * .9));
    c.fillStyle = ink.l; c.fillRect(46 - 24 * k, 24, 48 * k, 56); box(c, 46 - 24 * k, 24, 48 * k, 56, ink.m);
    label(c, 'flat quad', 46, 100, ink.m, 'center');
    fill(c, 170 - 24, 24, 48, 56, ink.a); label(c, 'billboard', 170, 100, ink.a, 'center');
    label(c, 'camera turns', 120, 14, ink.t, 'center');
  },
  quaternion(c, t) {
    const k = tri(t * .25), a = lerp(-.9, .9, k * k * (3 - 2 * k));
    for (const g of [-.9, .9]) { c.save(); c.translate(120, 55); c.rotate(g); box(c, -26, -26, 52, 52, ink.l); c.restore() }
    c.save(); c.translate(120, 55); c.rotate(a); box(c, -26, -26, 52, 52, ink.a); line(c, 0, 0, 26, 0, ink.a, 3); c.restore();
    label(c, 'smooth blend, no flip', 120, 104, ink.m, 'center');
  },
  zfight(c, t) {
    const f = Math.floor(t * 12);
    for (let x = 0; x < 200; x += 4) fill(c, 20 + x, 18, 4, 74, hash(x + f * 31) > .5 ? ink.a : '#d96b6b');
    label(c, 'two surfaces, same depth', 120, 104, ink.m, 'center');
  },
  delta(c, t) {
    const speed = 90, stepped = Math.floor(t * 8) / 8;
    label(c, 'raw frames', 14, 22, ink.m); fill(c, 14, 28, 212, 1, ink.l);
    dot(c, 14 + (stepped * speed) % 212, 40, 6, ink.l);
    dot(c, 14 + (t * speed) % 212, 62, 6, ink.a);
    label(c, 'scaled by delta time', 14, 84, ink.a);
    dot(c, 14 + (t * speed) % 212, 40, 3, ink.t);
  },
  coyote(c, t) {
    const p = t % 3, speed = 70; let x = 20 + Math.min(p, 1.2) * speed, y = 66, jumped = false;
    fill(c, 0, 76, 104, 30, ink.l);
    if (p > 1.2) { const q = p - 1.2; if (q < .35) y = 66 + 50 * q * q * 5; else { const j = q - .35; y = 66 + 50 * .35 * .35 * 5 - 120 * j + 150 * j * j; jumped = true } x = 20 + 1.2 * speed + Math.min(q, 1.6) * 40 }
    if (p > 1.2 && p < 1.6 || jumped) fill(c, 20, 6, 120 * (1 - clamp((p - 1.2) / .35, 0, 1)), 5, ink.a);
    label(c, 'grace window', 20, 22, ink.m);
    dot(c, x, y, 6, p > 1.2 && p < 1.55 ? ink.a : ink.t);
  },
  easing(c, t) {
    const k = tri(t * .35), e = 1 - Math.pow(1 - k, 3);
    for (const [i, v, name, col] of [[0, k, 'linear', ink.l], [1, e, 'ease out', ink.a]]) { const y = 34 + i * 40; fill(c, 20, y + 8, 200, 1, ink.l); dot(c, 20 + v * 200, y, 7, col === ink.l ? ink.m : col); label(c, name, 20, y - 14, col === ink.l ? ink.m : col) }
  },
  shake(c, t) {
    const p = (t % 2.2), amp = p < .6 ? (1 - p / .6) * 8 : 0, ox = (hash(Math.floor(t * 40)) - .5) * 2 * amp, oy = (hash(Math.floor(t * 40) + 5) - .5) * 2 * amp;
    c.save(); c.translate(ox, oy); fill(c, 0, 80, 240, 30, ink.l); box(c, 90, 44, 36, 36, ink.t); fill(c, 150, 60, 22, 20, ink.m); c.restore();
    label(c, p < .6 ? 'impact' : '', 120, 16, ink.a, 'center');
  },
  squash(c, t) {
    const p = (t * 1.1) % 1, y = 90 - 70 * 4 * p * (1 - p), v = Math.abs(1 - 2 * p), stretch = 1 + v * .35, squash = p < .08 || p > .92 ? .6 : 1;
    const sy = squash < 1 ? squash : stretch; const sx = 1 / sy;
    c.save(); c.translate(120, y); c.scale(sx, sy); dot(c, 0, -14, 14); c.restore(); fill(c, 70, 92, 100, 2, ink.l);
  },
  deadzone(c, t) {
    const px = 120 + Math.sin(t * .8) * 90, py = 55 + Math.sin(t * 1.3) * 28;
    const s = this.s ?? (this.s = { cx: 120, cy: 55 }); s.cx = clamp(s.cx, px - 36, px + 36); s.cy = clamp(s.cy, py - 18, py + 18);
    box(c, 84, 37, 72, 36, ink.l); label(c, 'dead zone', 120, 20, ink.m, 'center');
    const ox = 120 - s.cx, oy = 55 - s.cy; dot(c, px + ox, py + oy, 5, ink.a); fill(c, 6, 6, 4, 4, ink.t);
    for (let i = 0; i < 8; i++) dot(c, ((i * 37 + ox) % 240 + 240) % 240, ((i * 53 + oy) % 110 + 110) % 110, 1.5, ink.l);
  },
  buffer(c, t) {
    const p = (t * .6) % 1, y = 20 + 66 * Math.abs(Math.sin(p * Math.PI)), near = p > .78 && p < 1;
    fill(c, 30, 94, 180, 2, ink.l); dot(c, 120, p < .5 ? 20 + 66 * Math.sin(p * Math.PI) : y, 7, ink.t);
    if (near) { fill(c, 100, 100, 40, 4, ink.a); label(c, 'press stored', 120, 14, ink.a, 'center') } else label(c, 'waiting', 120, 14, ink.m, 'center');
    if (p < .12) label(c, 'jump fires', 120, 14, ink.a, 'center');
  },
  friction(c, t) {
    const s = this.s ?? (this.s = { x: 120, v: 0, last: t }); const dt = Math.min(.05, t - s.last); s.last = t;
    const on = (t % 4) < 2, dir = (Math.floor(t / 4) % 2) ? -1 : 1, target = on ? dir * 110 : 0;
    s.v += clamp(target - s.v, -(on ? 140 : 190) * dt, (on ? 140 : 190) * dt); s.x = clamp(s.x + s.v * dt, 16, 224);
    if (s.x <= 16 || s.x >= 224) s.v = 0;
    dot(c, s.x, 50, 8, ink.t); fill(c, 16, 62, 208, 1, ink.l);
    fill(c, 16, 90, 104 + s.v * .45, 6, ink.a); label(c, on ? 'accelerating' : 'friction slowing', 16, 82, ink.m);
  },
  hitstop(c, t) {
    const p = (t % 2) / 2; let k = p; const frozen = p > .4 && p < .55; if (p >= .55) k = p - .15; else if (frozen) k = .4;
    const x = 30 + clamp(k, 0, .4) / .4 * 120 + (p >= .55 ? (p - .55) * 150 : 0);
    fill(c, 150, 38, 30, 34, frozen ? ink.t : ink.m); dot(c, clamp(x, 30, 140), 55, 10, ink.a);
    if (frozen) label(c, 'hit stop', 120, 16, ink.a, 'center');
    if (p >= .55) fill(c, 150 + (p - .55) * 60, 38, 30, 34, ink.m);
  },
  iframes(c, t) {
    const p = t % 3, hit = p < 1.5 && p > .1, blink = hit && Math.floor(p * 12) % 2;
    c.globalAlpha = blink ? .2 : 1; poly(c, 120, 55, 20, 4, Math.PI / 4, ink.t); c.globalAlpha = 1;
    if (hit) fill(c, 60, 94, 120 * (1 - (p - .1) / 1.4), 5, ink.a); label(c, hit ? 'invincible' : 'vulnerable', 120, 16, hit ? ink.a : ink.m, 'center');
  },
  pool(c, t) {
    const n = 9, head = Math.floor(t * 4) % n;
    for (let i = 0; i < n; i++) { const age = (head - i + n) % n, live = age < 4; box(c, 14 + i * 24, 40, 20, 30, live ? ink.a : ink.l); if (live) fill(c, 18 + i * 24, 44, 12, 22, `rgba(200,241,105,${1 - age * .22})`) }
    label(c, 'same slots, reused', 120, 96, ink.m, 'center');
  },
  fsm(c, t) {
    const nodes = [['idle', 50, 40], ['run', 190, 40], ['jump', 120, 88]], a = Math.floor(t * .9) % 3;
    for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) line(c, nodes[i][1], nodes[i][2], nodes[j][1], nodes[j][2], ink.l, 1.5);
    nodes.forEach(([n, x, y], i) => { dot(c, x, y, 20, i === a ? ink.a : '#23262c'); ring(c, x, y, 20, i === a ? ink.a : ink.m); label(c, n, x, y + 3, i === a ? '#111' : ink.t, 'center') });
  },
  hitbox(c, t) {
    const k = tri(t * .5), x = 40 + k * 70, hit = x + 40 > 140;
    box(c, 140, 30, 50, 50, hit ? ink.a : ink.m); label(c, 'hurtbox', 165, 98, ink.m, 'center');
    c.fillStyle = hit ? 'rgba(200,241,105,.35)' : 'rgba(217,107,107,.25)'; c.fillRect(x, 42, 40, 26); box(c, x, 42, 40, 26, hit ? ink.a : '#d96b6b');
    label(c, 'hitbox', x + 20, 36, '#d96b6b', 'center');
  },
  astar(c, t) {
    const gw = 12, gh = 6, cs = 18, ox = 12, oy = 1, wall = new Set(['5,0', '5,1', '5,2', '5,3', '5,4', '8,5', '8,4', '8,3', '8,2']);
    const path = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [4, 5], [5, 5], [6, 5], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1]];
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) box(c, ox + x * cs, oy + y * cs, cs - 2, cs - 2, wall.has(x + ',' + y) ? '#2d3036' : '#262930'), wall.has(x + ',' + y) && fill(c, ox + x * cs, oy + y * cs, cs - 2, cs - 2, '#555b66');
    const n = Math.floor((t * 5) % (path.length + 6));
    path.slice(0, Math.min(n, path.length)).forEach(([x, y], i) => fill(c, ox + x * cs + 3, oy + y * cs + 3, cs - 8, cs - 8, i === n - 1 ? ink.t : ink.a));
    fill(c, ox + 11 * cs + 2, oy + 1 * cs + 2, cs - 6, cs - 6, '#d96b6b');
  },
  particles(c, t) {
    for (let i = 0; i < 48; i++) {
      const life = ((t * .8 + i / 48) % 1), a = -Math.PI / 2 + (hash(i) - .5) * 1.5, sp = 40 + hash(i + 7) * 60;
      const x = 120 + Math.cos(a) * sp * life, y = 98 + Math.sin(a) * sp * life + 70 * life * life;
      c.globalAlpha = 1 - life; dot(c, x, y, 1 + 2.5 * (1 - life), life < .4 ? ink.t : ink.a);
    } c.globalAlpha = 1; fill(c, 110, 98, 20, 4, ink.m);
  },
  timestep(c, t) {
    const ox = (t * 60) % 20;
    label(c, 'physics ticks (steady)', 14, 20, ink.a);
    for (let i = -1; i < 14; i++) fill(c, 14 + i * 20 - ox + 20, 28, 2, 18, ink.a);
    label(c, 'rendered frames (uneven)', 14, 66, ink.m);
    let x = 0, i = 0; while (x < 260) { fill(c, 14 + x - (t * 60) % 400 % 1 * 0 + 0, 74, 2, 18, ink.m); x += 8 + hash(Math.floor(t * 3) * 50 + i++) * 30 }
  },
  steering(c, t) {
    const s = this.s ?? (this.s = { x: 30, y: 80, vx: 20, vy: 0, last: t }); const dt = Math.min(.05, t - s.last); s.last = t;
    const tx = 120 + Math.cos(t * .7) * 80, ty = 55 + Math.sin(t * 1.1) * 35;
    let dx = tx - s.x, dy = ty - s.y; const d = Math.hypot(dx, dy) || 1; const speed = 80;
    s.vx += (dx / d * speed - s.vx) * Math.min(1, dt * 3); s.vy += (dy / d * speed - s.vy) * Math.min(1, dt * 3);
    s.x += s.vx * dt; s.y += s.vy * dt; ring(c, tx, ty, 7, ink.m);
    const a = Math.atan2(s.vy, s.vx); poly(c, s.x, s.y, 9, 3, a);
  },
  tunnel(c, t) {
    const p = (t * .5) % 1; box(c, 118, 8, 4, 94, ink.m); label(c, 'wall', 120, 106, ink.m, 'center');
    const step = 70, steps = Math.min(3, Math.floor(p * 4));
    for (let i = 0; i <= steps; i++) dot(c, 14 + i * step, 30, 5, i === steps ? ink.t : ink.l);
    label(c, 'big steps: skips the wall', 14, 18, ink.m);
    const sweep = Math.min(14 + p * 3 * step, 112); dot(c, sweep, 78, 5, ink.a); fill(c, 14, 78, sweep - 14, 1, ink.a);
    label(c, 'swept check: stops', 14, 66, ink.a);
  },
  noise(c, t) {
    const n = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), s) };
    c.beginPath(); for (let x = 0; x <= 240; x += 2) { const y = 20 + n(x / 30 + t * 1.2) * 60 + n(x / 9 + t * 1.2) * 14; c[x ? 'lineTo' : 'moveTo'](x, y) }
    c.strokeStyle = ink.a; c.lineWidth = 2; c.stroke(); label(c, 'same seed, same terrain', 120, 104, ink.m, 'center');
  },
  budget(c, t) {
    const a = 28 + Math.sin(t * 2) * 6, b = 40 + Math.sin(t * 1.3 + 1) * 12, d = 26 + Math.sin(t * .8) * 24; const total = a + b + d;
    let x = 20; for (const [v, col, n] of [[a, ink.m, 'logic'], [b, ink.t, 'draw'], [d, ink.a, 'effects']]) { fill(c, x, 36, v * 1.4, 28, col); label(c, n, x + 4, 31, ink.m); x += v * 1.4 }
    const lim = 20 + 100 * 1.4; fill(c, lim, 28, 2, 44, '#d96b6b'); label(c, total > 100 ? 'over budget' : '16.6 ms', 120, 96, total > 100 ? '#d96b6b' : ink.m, 'center');
  },
  drawcalls(c, t) {
    const batched = Math.floor(t * .5) % 2 === 1;
    for (let i = 0; i < 24; i++) { const x = 30 + (i % 8) * 24, y = 20 + Math.floor(i / 8) * 24; if (batched) fill(c, x, y, 20, 20, ink.a); else box(c, x, y, 20, 20, ink.m) }
    if (batched) box(c, 26, 16, 190, 76, ink.a);
    label(c, batched ? '1 draw call' : '24 draw calls', 120, 106, batched ? ink.a : ink.m, 'center');
  },
  partition(c, t) {
    const qx = 120 + Math.cos(t * .8) * 70, qy = 55 + Math.sin(t * 1.1) * 28, cs = 30;
    for (let y = 0; y < H; y += cs) for (let x = 0; x < W; x += cs) { const hit = Math.abs(qx - (x + cs / 2)) < cs / 2 + 22 && Math.abs(qy - (y + cs / 2)) < cs / 2 + 22; box(c, x + .5, y + .5, cs - 1, cs - 1, hit ? ink.a : '#2a2d33') }
    for (let i = 0; i < 26; i++) { const x = hash(i) * 240, y = hash(i + 3) * 110, near = Math.hypot(x - qx, y - qy) < 22; dot(c, x, y, 2.5, near ? ink.t : ink.l) }
    ring(c, qx, qy, 22, ink.a);
  },
  overdraw(c, t) {
    const n = 2 + Math.floor(tri(t * .3) * 6);
    for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(200,241,105,.22)'; c.fillRect(30 + i * 14, 20 + i * 6, 120, 60) }
    label(c, `${n} layers on the same pixels`, 120, 104, ink.m, 'center');
  },
  slicing(c, t) {
    const frames = 8, done = Math.floor(t * 2) % (frames + 3);
    for (let i = 0; i < frames; i++) { box(c, 14 + i * 27, 36, 24, 34, ink.l); if (i < done) fill(c, 16 + i * 27, 38, 20, 30, i === done - 1 ? ink.t : ink.a) }
    label(c, 'one frame at a time', 14, 28, ink.m); label(c, done >= frames ? 'job complete' : `slice ${Math.max(1, done)} of ${frames}`, 14, 92, ink.a);
  },
  atlas(c, t) {
    const idx = Math.floor(t * 3) % 12;
    for (let i = 0; i < 12; i++) { const x = 16 + (i % 4) * 28, y = 14 + Math.floor(i / 4) * 28; box(c, x, y, 26, 26, i === idx ? ink.a : ink.l); poly(c, x + 13, y + 13, 7, 3 + i % 5, i, i === idx ? ink.a : '#555b66') }
    arrow(c, 136, 55, 170, 55, ink.m); const x = 190, y = 38; poly(c, x + 13, y + 13, 10, 3 + idx % 5, idx, ink.a); box(c, x - 4, y - 4, 38, 38, ink.m); label(c, 'one image, many sprites', 120, 104, ink.m, 'center');
  },
  chunks(c, t) {
    const px = 120 + Math.sin(t * .6) * 70, py = 55 + Math.sin(t * .9) * 22, cs = 30;
    for (let y = 0; y < H; y += cs) for (let x = 0; x < W; x += cs) { const d = Math.hypot(px - (x + cs / 2), py - (y + cs / 2)); const on = d < 52; if (on) fill(c, x + 1, y + 1, cs - 2, cs - 2, 'rgba(200,241,105,.22)'); box(c, x + .5, y + .5, cs - 1, cs - 1, on ? ink.a : '#2a2d33') }
    dot(c, px, py, 5, ink.t);
  }
};

// [group, demo key, name, tagline, explanation, prompt]
const TERMS = [
  ['3D & rendering', 'raycasting', 'Raycasting', 'ask a line what it hits', 'A ray is an invisible line fired from a point in a chosen direction. The engine reports the first thing it crosses, so you can test line of sight, shots, ground checks and mouse picking without simulating anything physical.', 'Fire a ray from the weapon muzzle along the aim direction with a 100 unit limit. Ignore the shooter\'s own layer, keep only the closest hit, and return the hit point, the surface normal and the object that was struck.'],
  ['3D & rendering', 'normals', 'Normals', 'which way a surface faces', 'A normal is an arrow of length one standing straight out of a surface. Lighting uses it to decide how bright a face should look, and gameplay code uses it to bounce things off walls or to tell floors from slopes.', 'Reflect the projectile velocity about the surface normal on impact. Treat a surface as walkable ground only when the upward part of its normal is above 0.7, and as a wall otherwise.'],
  ['3D & rendering', 'lod', 'Level of detail', 'fewer triangles when far away', 'Distant objects cover only a handful of pixels, so they do not need fine geometry. Level of detail swaps in simpler versions of a model as it moves away, saving a lot of rendering work with little visible change.', 'Give each tree model three versions with about 5,000, 1,200 and 200 triangles. Switch at 20 and 60 metres, add a small buffer around each switch distance so models do not flicker between versions, and fade the swap over 0.2 seconds.'],
  ['3D & rendering', 'frustum', 'Frustum culling', 'skip what the camera cannot see', 'The camera sees a pyramid-shaped slice of the world. Anything outside that shape cannot appear on screen, so the engine skips drawing it entirely before spending any time on it.', 'Before drawing, test each object\'s bounding sphere against the six planes of the camera frustum and skip anything fully outside. Log how many objects were drawn and how many were culled each frame.'],
  ['3D & rendering', 'fragment', 'Fragment shader', 'a tiny program run per pixel', 'A fragment shader is a short program that the graphics card runs for every pixel a shape covers. It decides that pixel\'s final colour, which is how water, glow, fog and stylised looks are made.', 'Write a fragment shader that takes a time uniform and the pixel position and outputs a slow rolling wave of two blended colours. Keep it free of branches and texture lookups so it runs cheaply on mobile.'],
  ['3D & rendering', 'billboard', 'Billboarding', 'flat things that always face you', 'A billboard is a flat picture that rotates to keep facing the camera. Distant trees, smoke puffs, health bars and glowing particles use it to look solid from every angle for almost no cost.', 'Render each health bar as a quad above the enemy that rotates every frame to face the camera, locked to the vertical axis so it never tilts. Keep its on-screen size constant regardless of distance.'],
  ['3D & rendering', 'quaternion', 'Quaternions', 'rotation without the gimbal flip', 'A quaternion stores a 3D rotation as four numbers. Unlike separate pitch, yaw and roll angles, it blends smoothly between orientations and never locks up, which is why engines use them under the hood.', 'Store each object\'s rotation as a quaternion. Turn the turret towards the target with spherical interpolation at 180 degrees per second, and re-normalise the quaternion after every update to prevent drift.'],
  ['3D & rendering', 'zfight', 'Z-fighting', 'two surfaces fighting for the front', 'When two surfaces sit at almost exactly the same depth, the depth buffer cannot tell which is in front, so pixels flicker between them. Pulling the surfaces apart or tightening the camera range fixes it.', 'Fix the flickering road markings: raise the decal 0.01 units above the road, move the camera near plane out to 0.3, and pull the far plane in to 500 so the depth buffer has more precision where it matters.'],
  ['Game feel', 'delta', 'Delta time', 'movement that ignores frame rate', 'Delta time is how long the last frame took. Multiplying every movement by it makes things travel at the same real speed on a slow phone and a fast monitor alike.', 'Move every entity by speed multiplied by delta time in seconds, never by a fixed amount per frame. Cap delta time at 0.05 so a long pause does not fling objects across the map.'],
  ['Game feel', 'coyote', 'Coyote time', 'a late jump that still counts', 'Players press jump a hair after running off a ledge and feel cheated when nothing happens. Coyote time keeps the jump available for a tenth of a second or so, so the game agrees with what the player felt.', 'Allow a jump while the time since the player last touched ground is under 0.12 seconds. Reset that timer to a large value as soon as a jump starts so a single press cannot be used twice.'],
  ['Game feel', 'easing', 'Easing', 'motion that starts and stops softly', 'Straight-line motion looks mechanical. An easing curve speeds up, slows down or overshoots along the way, which makes menus, pickups and camera moves feel natural and deliberate.', 'Animate the menu panel sliding in over 0.35 seconds using a cubic ease-out. Write one reusable easing function that takes a value from 0 to 1, and let me pass the curve in by name.'],
  ['Game feel', 'shake', 'Screen shake', 'a jolt that sells the impact', 'A quick, fading rattle of the camera makes explosions and heavy hits feel powerful. It must decay fast and be adjustable, since too much of it is tiring or even nauseating.', 'Add camera shake driven by a trauma value from 0 to 1. Each hit adds to it, it drains at 1.5 per second, and the offset is trauma squared times a smooth random value. Include a setting that turns shake off.'],
  ['Game feel', 'squash', 'Squash and stretch', 'bend the shape to show weight', 'Flattening a character on landing and stretching it during a fast fall gives it weight and life, even though the shapes are only cartoon exaggerations. Volume stays roughly the same, so one side shrinks as the other grows.', 'Scale the player sprite vertically by 1 plus speed over 40 while falling, and squash it to 0.7 for 0.08 seconds on landing. Scale horizontally by the inverse so the overall volume stays constant.'],
  ['Game feel', 'deadzone', 'Camera deadzone', 'let the player wiggle without the view', 'A deadzone is a box in the middle of the screen inside which the player can move freely without the camera following. The view only shifts once they push past the edge, which stops constant small jitters.', 'Make the camera follow the player only when they leave a deadzone of 120 by 80 pixels at the screen centre. Once outside, move the camera just enough to keep them on the edge of the box, smoothed over a few frames.'],
  ['Game feel', 'buffer', 'Input buffering', 'remember a press that came early', 'If a player presses jump a split second before landing, a strict game ignores it. A buffer remembers the press for a short window and fires it the moment it becomes valid, so controls feel responsive and forgiving.', 'Store the time of the last jump press. If the player lands within 0.15 seconds of that press, jump immediately and clear the stored press. Apply the same buffer to dodge and attack inputs.'],
  ['Game feel', 'friction', 'Acceleration and friction', 'speed that builds up and eases off', 'Instead of snapping to full speed, a character ramps up with acceleration and slows with friction when the player lets go. Tuning those two numbers is what separates a floaty character from a crisp one.', 'Use velocity based movement: accelerate towards the target speed at 900 units per second squared while a direction is held, and apply friction of 1200 units per second squared when no input is held. Expose both as tunable values.'],
  ['Game feel', 'hitstop', 'Hit stop', 'a freeze that makes hits land', 'Pausing the action for a few frames when an attack connects gives the strike weight, because the player\'s eye has a moment to register it. Everything else keeps running normally afterwards.', 'When an attack hits, freeze the attacker and the target for 0.07 seconds, flash the target white during the freeze, then resume. Use a time scale rather than pausing the whole game so UI and sound keep running.'],
  ['Game feel', 'iframes', 'Invincibility frames', 'a short grace period after a hit', 'After taking damage the player is briefly immune, usually shown by blinking. It prevents being hit over and over in the same instant, and gives them a moment to escape.', 'After the player takes damage, make them immune for 1.2 seconds. Blink the sprite at 12 times per second during that time, ignore further damage, and still let them collect pickups.'],
  ['Systems', 'pool', 'Object pooling', 'create once, reuse forever', 'Creating and destroying objects constantly, like bullets or sparks, makes the game stutter when memory gets cleaned up. A pool builds a fixed set up front and recycles them instead.', 'Build a bullet pool with 64 pre-created objects. Taking one resets its state and marks it active; when it dies, return it to the pool. If the pool runs dry, log a warning instead of creating more.'],
  ['Systems', 'fsm', 'Finite state machine', 'one state at a time, clear switches', 'A character is always in exactly one state, such as idle, running or jumping, and a short list of rules says when it may change. This keeps behaviour tidy and makes bugs easy to find.', 'Model the enemy as a state machine with idle, chase and attack states. Each state has enter, update and exit functions, transitions are listed in one table, and the current state name is shown above the enemy in debug mode.'],
  ['Systems', 'hitbox', 'Hitbox and hurtbox', 'where you strike and where you are hit', 'A hitbox is the area an attack can damage, and a hurtbox is the area that can be damaged. Keeping them as separate invisible shapes lets the collision match the feel of the game rather than the art.', 'Give every character a hurtbox that follows its body and give attacks a hitbox that is only active during the swing frames. Damage applies once per attack per target when the two overlap. Add a debug key that draws all boxes.'],
  ['Systems', 'astar', 'A* pathfinding', 'the shortest route around obstacles', 'A* explores a map grid outward from the start, always favouring squares that look closest to the goal. It finds a short route around walls quickly, and is the standard for enemies and units that need to navigate.', 'Implement A* on a tile grid with a binary heap for the open list and a Manhattan distance heuristic. Disallow diagonal moves through corners, return the path as a list of tiles, and return an empty list if the goal cannot be reached.'],
  ['Systems', 'particles', 'Particle system', 'lots of tiny short-lived sprites', 'Smoke, sparks, rain and magic are made of hundreds of small particles that spawn, drift, fade and vanish. An emitter controls how many appear, how fast they move and how long they live.', 'Create a particle emitter that spawns 60 particles per second with a lifetime of 0.8 seconds, an upward cone spread, gravity, and a fade from white to transparent. Use object pooling for the particles.'],
  ['Systems', 'timestep', 'Fixed timestep', 'physics that runs on a steady beat', 'Rendering speed varies from frame to frame, but physics behaves best with an unchanging step. A fixed timestep runs the simulation in equal slices, which keeps results repeatable and stable.', 'Run physics at a fixed 60 Hz using an accumulator: add each frame\'s delta time, step the simulation while the accumulator holds at least one step, and cap steps per frame at five. Interpolate drawing between the last two states.'],
  ['Systems', 'steering', 'Steering behaviors', 'natural movement from simple forces', 'Each agent computes a desired direction from simple rules, such as seek, flee, arrive or avoid, and then turns towards it gradually. Combine a few and you get fluid, lifelike chasing and flocking.', 'Implement seek and arrive steering for enemies: desired velocity points at the target and slows inside a 60 unit radius, and the steering force is the difference from current velocity, limited to a maximum force. Blend in separation from neighbours.'],
  ['Systems', 'tunnel', 'Tunneling', 'fast objects slipping through walls', 'If an object moves further in one step than a wall is thick, a simple overlap test never sees them touch, and it passes straight through. Sweeping the movement or sub-stepping prevents it.', 'Stop bullets from passing through thin walls. Instead of checking only the new position, cast a ray from the old position to the new one each step and register a hit at the first surface crossed.'],
  ['Systems', 'noise', 'Seeded noise', 'randomness you can repeat', 'Noise functions generate smooth, natural-looking randomness for terrain, clouds and caves. Giving them a seed means the same number always produces the same world, so players can share it.', 'Generate terrain heights using layered value noise with four octaves, each with half the amplitude and double the frequency. Take a seed as input, so the same seed always makes the same map, and show the seed in the UI.'],
  ['Performance', 'budget', 'Frame budget', 'the milliseconds each frame can spend', 'A game at 60 frames per second has about 16.6 milliseconds to do everything for each frame. Treating that time as a budget, and measuring where it goes, tells you exactly what needs trimming.', 'Add a debug overlay that measures milliseconds spent in logic, physics and rendering each frame, shows a rolling average, and turns red when the total passes 16.6 ms. Log the three slowest frames of the last minute.'],
  ['Performance', 'drawcalls', 'Draw calls', 'fewer requests to the graphics card', 'Each separate drawing command carries overhead on the processor. Combining many small objects into one batch cuts that overhead, which often matters more than how many triangles are drawn.', 'Reduce draw calls by batching all static tiles into one mesh per chunk, and use instanced drawing for repeated props like grass and rocks. Show the draw call count in the debug overlay before and after.'],
  ['Performance', 'partition', 'Spatial partitioning', 'only look at nearby things', 'Checking every object against every other one gets slow as numbers grow. Splitting the world into a grid or tree means each object only needs to be compared with its close neighbours.', 'Add a uniform grid with 64 pixel cells for collision checks. Each frame, put every entity into the cell or cells it covers, and only test pairs that share a cell. Compare timing against the brute force version.'],
  ['Performance', 'overdraw', 'Overdraw', 'paying for the same pixel repeatedly', 'When transparent layers stack, the graphics card shades the same pixels again and again. Lots of overlapping smoke, glow or UI quickly becomes expensive, especially on phones.', 'Cut overdraw in the smoke effect: use fewer, larger-lifetime particles, trim the transparent edges of the sprite so less empty area is drawn, and cap overlapping layers at three. Add a debug view that shows overdraw as brightness.'],
  ['Performance', 'slicing', 'Time slicing', 'spread heavy work over many frames', 'A big job, like rebuilding a path map, can freeze the game if done in one go. Time slicing does a small portion each frame within a fixed budget until it is finished.', 'Spread the navigation grid rebuild across frames: process rows until 2 milliseconds have been used, save the progress, and continue next frame. Keep using the old grid until the new one is complete, then swap.'],
  ['Performance', 'atlas', 'Texture atlas', 'many sprites on one big image', 'Packing lots of small images into one large texture lets the graphics card draw them all without switching textures. It reduces draw calls and loading overhead.', 'Pack all character and item sprites into a single 2048 by 2048 atlas with a 2 pixel gap between sprites to avoid edge bleeding. Generate a JSON file with each sprite name and rectangle, and load sprites by name.'],
  ['Performance', 'chunks', 'Chunk streaming', 'load only what is near the player', 'A big world cannot all sit in memory at once. Streaming divides it into fixed-size chunks and keeps only the ones around the player, loading ahead and unloading behind as they move.', 'Split the world into 32 by 32 tile chunks. Load every chunk within two chunks of the player and unload only those beyond three, to avoid thrashing at borders. Load in the background and reuse chunk objects from a pool.']
];

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function gameDevTool() {
  const root = document.getElementById('gamedev-terms'); if (!root) return { activate() {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = []; let built = false, running = false, raf = 0;
  const subTabs = [...document.querySelectorAll('.gamedev-subtabs [role=tab]')];

  function pickInk() {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    ink = { a: v('--lime') || ink.a, m: v('--muted') || v('--text-secondary') || ink.m, t: v('--text') || ink.t, l: v('--line-strong') || ink.l };
  }
  function frame(card, t) {
    const { ctx, key } = card; ctx.clearRect(0, 0, W, H); ctx.save(); ctx.lineCap = 'round';
    try { demos[key].call(card, ctx, t) } catch { } ctx.restore();
  }
  function build() {
    built = true; pickInk(); let html = '', group = '';
    for (const [g, key, name, tag, text, prompt] of TERMS) {
      if (g !== group) { if (group) html += '</div></section>'; group = g; html += `<section class="gamedev-group" aria-labelledby="gd-${slug(g)}"><h3 id="gd-${slug(g)}">${esc(g)}</h3><div class="gamedev-grid">` }
      const i = TERMS.findIndex(x => x[1] === key) + 1;
      html += `<article class="gamedev-card" id="term-${slug(name)}"><div class="gamedev-demo"><canvas width="${W * 2}" height="${H * 2}" role="img" aria-label="Animated demonstration of ${esc(name)}" data-demo="${key}"></canvas></div><p class="gamedev-num">${String(i).padStart(2, '0')}</p><h4>${esc(name)}</h4><p class="gamedev-tag">${esc(tag)}</p><p>${esc(text)}</p><div class="gamedev-prompt"><div class="gamedev-prompt-bar"><span>Prompt</span><button type="button" class="studio-link" data-copy>Copy prompt</button></div><code>${esc(prompt)}</code></div></article>`;
    }
    root.innerHTML = html + '</div></section>';
    for (const canvas of root.querySelectorAll('canvas')) {
      const ctx = canvas.getContext('2d'); ctx.scale(2, 2); cards.push({ canvas, ctx, key: canvas.dataset.demo, visible: false, s: undefined });
    }
    const io = new IntersectionObserver(es => { for (const e of es) { const c = cards.find(x => x.canvas === e.target); if (c) c.visible = e.isIntersecting } }, { rootMargin: '80px' });
    cards.forEach(c => io.observe(c.canvas));
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-copy]'); if (!b) return; const text = b.closest('.gamedev-prompt').querySelector('code').textContent;
      try { await navigator.clipboard.writeText(text); b.textContent = 'Copied' } catch { b.textContent = 'Copy failed' }
      setTimeout(() => { b.textContent = 'Copy prompt' }, 1600);
    });
    cards.forEach(c => frame(c, 1.2));
  }
  function loop(ms) {
    raf = 0; if (!running || reduce.matches) return;
    for (const c of cards) if (c.visible) frame(c, ms / 1000);
    raf = requestAnimationFrame(loop);
  }
  function play() { if (running && !raf && !reduce.matches) raf = requestAnimationFrame(loop) }
  reduce.addEventListener?.('change', () => { if (reduce.matches) cards.forEach(c => frame(c, 1.2)); else play() });

  let tabOn = false;
  function sync() { running = tabOn && !document.getElementById('gamedev-terms').hidden; if (running) play(); else if (raf) { cancelAnimationFrame(raf); raf = 0 } }
  function showSub(name, focus) {
    for (const b of subTabs) { const on = b.id === 'gamedev-tab-' + name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; if (on && focus) b.focus() }
    sync();
  }
  subTabs.forEach(b => {
    b.onclick = () => showSub(b.id.replace('gamedev-tab-', ''));
    b.onkeydown = e => { const i = subTabs.indexOf(b), n = e.key === 'ArrowRight' ? (i + 1) % subTabs.length : e.key === 'ArrowLeft' ? (i + subTabs.length - 1) % subTabs.length : -1; if (n >= 0) { e.preventDefault(); showSub(subTabs[n].id.replace('gamedev-tab-', ''), true) } };
  });
  return { activate(on) { tabOn = on; if (on && !built) build(); sync() } };
}
export const GAMEDEV_TERM_COUNT = TERMS.length;
