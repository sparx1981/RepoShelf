// Deterministic teaching models. Jump windows are shown at 1/5 speed.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function jumpPreview(kind, time) {
  const p = time % 6;
  if (kind === 'coyote') {
    const flight = clamp(p - 1.4, 0, 2);
    return {
      x: p < 1 ? 30 + p * 62 : p < 1.4 ? 92 + (p - 1) * 40 : 108 + flight * 42,
      y: p < 1 ? 76 : p < 1.4 ? 76 + 20 * (p - 1) ** 2 : 79.2 - 90 * flight + 44.2 * flight ** 2,
      window: p >= 1 && p < 1.4 ? 1 - (p - 1) / .6 : 0,
      accepted: p >= 1.4,
      phase: p < 1 ? 'walk towards edge' : p < 1.4 ? 'off ledge: grace window' : p < 3.4 ? 'late press accepted → jump' : 'land: jump resets'
    };
  }
  const flight = clamp(p - 2, 0, 2);
  return {
    x: 120, y: p < 2 ? 28 + 52 * (p / 2) ** 2 : 80 - 90 * flight + 45 * flight ** 2,
    window: p >= 1.6 && p < 2 ? 1 - (p - 1.6) / .75 : 0,
    accepted: p >= 2,
    phase: p < 1.6 ? 'falling towards ground' : p < 2 ? 'early press stored' : p < 4 ? 'land → stored jump fires' : 'press consumed'
  };
}
export function slerp(a, b, t) {
  let dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  if (dot < 0) { b = b.map(v => -v); dot = -dot }
  dot = clamp(dot, -1, 1);
  const theta = Math.acos(dot), sin = Math.sin(theta);
  const result = dot > .9995 ? a.map((v, i) => v + (b[i] - v) * t)
    : a.map((v, i) => (v * Math.sin((1 - t) * theta) + b[i] * Math.sin(t * theta)) / sin);
  const length = Math.hypot(...result);
  return result.map(v => v / length);
}
export function rotateVector(v, q) {
  const [x, y, z, w] = q, [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx];
}
export const WALLS = new Set(['4,0', '4,1', '4,2', '4,3', '7,2', '7,3', '7,4']);
export function findPath(width, height, walls, start, goal) {
  const key = ([x, y]) => `${x},${y}`, heuristic = ([x, y]) => Math.abs(x - goal[0]) + Math.abs(y - goal[1]);
  const valid = ([x, y]) => x >= 0 && y >= 0 && x < width && y < height && !walls.has(`${x},${y}`);
  if (!valid(start) || !valid(goal)) return { visited: [], path: [] };
  const open = [start], cost = new Map([[key(start), 0]]), parent = new Map(), closed = new Set(), visited = [];
  while (open.length) {
    // A sorted list is sufficient for this 50-cell illustration.
    open.sort((a, b) => cost.get(key(a)) + heuristic(a) - cost.get(key(b)) - heuristic(b));
    const current = open.shift(), id = key(current);
    if (closed.has(id)) continue;
    closed.add(id); visited.push(current);
    if (id === key(goal)) {
      const path = [current]; let prev = parent.get(id);
      while (prev) { path.unshift(prev); prev = parent.get(key(prev)) }
      return { visited, path };
    }
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const next = [current[0] + dx, current[1] + dy], nid = key(next), nextCost = cost.get(id) + 1;
      if (!valid(next) || nextCost >= (cost.get(nid) ?? Infinity)) continue;
      cost.set(nid, nextCost); parent.set(nid, current); open.push(next);
    }
  }
  return { visited, path: [] };
}
export const SEARCH = findPath(10, 5, WALLS, [0, 2], [9, 2]);
