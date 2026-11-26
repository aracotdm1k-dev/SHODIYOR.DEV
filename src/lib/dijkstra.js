/* ============================================================
   MODUL 3 — Navigatsiya yadrosi
   Grafik: xonalar va koridorlar — tugunlar, masofa esa
   qo'shni tugunlar orasidagi geometrik uzunlik.
   ============================================================ */

export const NAV_SCALE = 0.1; // 1 shartli birlik = 0.1 metr

export function nodeById(nav, id) {
  return nav.nodes.find((n) => n.id === id);
}

export function buildAdjacency(nav) {
  const adj = new Map();
  nav.nodes.forEach((n) => adj.set(n.id, []));
  nav.edges.forEach(([aId, bId]) => {
    const a = nodeById(nav, aId);
    const b = nodeById(nav, bId);
    if (!a || !b) return;
    const w = Math.hypot(a.x - b.x, a.y - b.y);
    adj.get(a.id).push({ to: b.id, w });
    adj.get(b.id).push({ to: a.id, w });
  });
  return adj;
}

/* Dijkstra: eng qisqa yo'l va masofani qaytaradi */
export function dijkstra(nav, startId, endId) {
  const adj = buildAdjacency(nav);
  const dist = new Map();
  const prev = new Map();
  const done = new Set();

  nav.nodes.forEach((n) => dist.set(n.id, Infinity));
  if (!dist.has(startId) || !dist.has(endId)) return null;
  dist.set(startId, 0);

  while (true) {
    let current = null;
    let best = Infinity;
    dist.forEach((d, id) => {
      if (!done.has(id) && d < best) {
        best = d;
        current = id;
      }
    });
    if (current === null || current === endId) break;
    done.add(current);

    adj.get(current).forEach((edge) => {
      if (dist.get(current) + edge.w < dist.get(edge.to)) {
        dist.set(edge.to, dist.get(current) + edge.w);
        prev.set(edge.to, current);
      }
    });
  }

  if (dist.get(endId) === Infinity) return null;

  const path = [];
  let cur = endId;
  while (cur) {
    path.unshift(cur);
    cur = prev.get(cur);
  }
  return { path, distance: dist.get(endId) };
}
