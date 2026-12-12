// Fictional demo road network. Not real Hubballi streets or risk data.
const X = [70, 230, 420, 580], Y = [60, 170, 340], R = ['Market Rd', 'Station Rd', 'South Rd'], C = 'ABCD'
export const nodes = Y.flatMap(y => X.map(x => [x, y]))
export const nodeName = i => `${C[i % 4]} junction, ${R[Math.floor(i / 4)]}`
export const edges = [
  ...R.flatMap((name, r) => [0, 1, 2].map(c => ({ id: `h${r}${c}`, a: r * 4 + c, b: r * 4 + c + 1, name: `${name} ${C[c]}–${C[c + 1]}` }))),
  ...[0, 1].flatMap(r => [...C].map((l, c) => ({ id: `v${r}${c}`, a: r * 4 + c, b: r * 4 + c + 4, name: r ? `Bridge ${l}` : `Link Rd ${l}` }))),
]
export const safeZones = [{ node: 1, name: 'College ground' }, { node: 10, name: 'Hill park' }]
export const categories = ['Flooded road', 'Blocked bridge', 'Downed power line']
export const startShelters = [
  { id: 1, node: 3, name: 'Demo Shelter 1', beds: 120, used: 80, food: 300, medical: 40 },
  { id: 2, node: 8, name: 'Demo Shelter 2', beds: 60, used: 60, food: 90, medical: 10 },
  { id: 3, node: 11, name: 'Demo Shelter 3', beds: 90, used: 25, food: 200, medical: 25 },
]
const seed = (id, category, severity, edge, status = 'verified') => ({ id, category, severity, edge, status })
export const startReports = [seed(1, categories[1], 'High', 'v10'), seed(2, categories[0], 'Medium', 'h01'), seed(3, categories[2], 'High', 'h12'), seed(4, categories[0], 'High', 'v12', 'pending')]

export const isBlocked = (r, mode) => r.severity === 'High' || r.category !== categories[0] || (mode === 'vehicle' && r.severity === 'Medium')

// Dijkstra to the closest shelter that still has a free bed
export function safeRoute(start, mode, reports, shelters) {
  const cost = {}, prev = {}, done = new Set()
  cost[start] = 0
  for (;;) {
    const open = Object.keys(cost).map(Number).filter(n => !done.has(n)).sort((a, b) => cost[a] - cost[b])
    if (!open.length) return null
    const n = open[0]
    done.add(n)
    const shelter = shelters.find(s => s.node === n && s.used < s.beds)
    if (shelter) {
      const path = [n]
      while (path[0] !== start) path.unshift(prev[path[0]])
      let metres = 0
      for (let i = 1; i < path.length; i++) metres += Math.hypot(nodes[path[i]][0] - nodes[path[i - 1]][0], nodes[path[i]][1] - nodes[path[i - 1]][1]) * 4
      return { shelter, path, metres: Math.round(metres / 10) * 10 }
    }
    for (const e of edges) {
      if (e.a !== n && e.b !== n) continue
      const hazards = reports.filter(r => r.status === 'verified' && r.edge === e.id)
      if (hazards.some(r => isBlocked(r, mode))) continue
      const m = e.a === n ? e.b : e.a
      const c = cost[n] + Math.hypot(nodes[m][0] - nodes[n][0], nodes[m][1] - nodes[n][1]) * (hazards.length ? 3 : 1)
      if (!(m in cost) || c < cost[m]) { cost[m] = c; prev[m] = n }
    }
  }
}
