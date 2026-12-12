import { useRef, useState } from 'react'
import { nodes, edges, safeZones, categories } from '../city'

const W = 650, H = 400
// colour + glyph per hazard type; severity is also written as text so colour is never the only cue
const look = {
  [categories[0]]: { c: '#b45309', g: '≈', n: 'Flooded road' },
  [categories[1]]: { c: '#c81e1e', g: '✕', n: 'Blocked bridge' },
  [categories[2]]: { c: '#6d28d9', g: 'ϟ', n: 'Power line down' },
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function FloodMap({ reports, shelters, route, start, onRoad }) {
  const [view, setView] = useState({ z: 1, x: W / 2, y: H / 2 })
  const [sel, setSel] = useState(null)
  const drag = useRef(null)
  const w = W / view.z, h = H / view.z
  const move = (z, x, y) => { const nw = W / z, nh = H / z; setView({ z, x: clamp(x, nw / 2 - 40, W - nw / 2 + 40), y: clamp(y, nh / 2 - 40, H - nh / 2 + 40) }) }
  const zoom = f => move(clamp(view.z * f, 1, 3), view.x, view.y)
  const at = id => { const e = edges.find(e => e.id === id); return { e, p: nodes[e.a], q: nodes[e.b] } }
  const verified = reports.filter(r => r.status === 'verified')
  const pending = reports.filter(r => r.status === 'pending').length
  const barM = view.z >= 2 ? 100 : 200, barPx = barM / 4

  const onDown = e => { drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false } }
  const onMove = e => {
    const d = drag.current; if (!d) return
    const r = e.currentTarget.getBoundingClientRect(), k = w / r.width
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moved = true
    if (d.moved) move(view.z, d.vx - (e.clientX - d.x) * k, d.vy - (e.clientY - d.y) * k)
  }
  const onUp = () => { setTimeout(() => { drag.current = null }, 0) }
  const pick = (item, e) => { e.stopPropagation(); if (!drag.current?.moved) setSel(item) }
  const info = sel && (sel.t === 'shelter' ? shelters.find(s => s.id === sel.id) : sel.t === 'hazard' ? verified.find(r => r.id === sel.id) : safeZones[sel.i])

  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-300 bg-white text-navy shadow-md">
      <div className="relative">
        <svg viewBox={`${view.x - w / 2} ${view.y - h / 2} ${w} ${h}`} className="block w-full touch-pan-y select-none bg-[#e9eef2]" style={{ cursor: view.z > 1 ? 'grab' : 'default', touchAction: view.z > 1 ? 'none' : 'pan-y' }}
          role="group" aria-label="Simulated crisis map with fictional roads" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onClick={() => !drag.current?.moved && setSel(null)}>
          <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#d5dde4" strokeWidth="1" /></pattern></defs>
          <rect x="-100" y="-100" width="900" height="600" fill="url(#g)" />
          <path d="M470 190h75l20 120h-80z" fill="#cfe5d3" />
          <path d="M-60 285C150 280 230 225 370 245S560 215 720 195" stroke="#b7d8f2" strokeWidth="38" fill="none" />
          <path d="M-60 285C150 280 230 225 370 245S560 215 720 195" stroke="#8fc0e6" strokeWidth="1.5" fill="none" strokeDasharray="2 6" />
          <text x="255" y="268" fontSize="11" fontStyle="italic" fill="#1d6aa5" transform="rotate(-6 255 268)">Demo River</text>

          {edges.map(({ id, a, b, name }) => { const L = { x1: nodes[a][0], y1: nodes[a][1], x2: nodes[b][0], y2: nodes[b][1], strokeLinecap: 'round' }; const br = name.startsWith('Bridge'); return (
            <g key={id} onClick={e => { if (onRoad && !drag.current?.moved) { e.stopPropagation(); onRoad(id) } }} className={onRoad ? 'cursor-pointer' : ''}>
              <title>{name}</title>
              <line {...L} stroke="#94a3b8" strokeWidth={br ? 17 : 14} /><line {...L} stroke="#fff" strokeWidth={br ? 13 : 10} />
              <line {...L} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="7 7" />
            </g>) })}
          {nodes.map((n, i) => <circle key={i} cx={n[0]} cy={n[1]} r="3.5" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" pointerEvents="none" />)}

          {route && <g pointerEvents="none"><polyline points={route.path.map(n => nodes[n]).join(' ')} fill="none" stroke="#fff" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" /><polyline points={route.path.map(n => nodes[n]).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="5" strokeDasharray="12 7" strokeLinejoin="round" strokeLinecap="round" /></g>}

          {verified.map(r => { const { p, q } = at(r.edge), k = look[r.category], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, s = sel?.t === 'hazard' && sel.id === r.id; return (
            <g key={r.id} onClick={e => pick({ t: 'hazard', id: r.id }, e)} className="cursor-pointer" tabIndex="0" role="button" aria-label={`${k.n}, ${r.severity} severity`} onKeyDown={e => e.key === 'Enter' && setSel({ t: 'hazard', id: r.id })}>
              <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={k.c} strokeWidth="5" strokeDasharray={r.severity === 'High' ? '0' : '8 5'} opacity=".85" />
              <circle cx={x} cy={y} r={s ? 17 : 14} fill="#fff" stroke={k.c} strokeWidth={r.severity === 'High' ? 4 : 2.5} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={k.c}>{k.g}</text>
              <rect x={x - 14} y={y + 15} width="28" height="12" rx="3" fill={k.c} /><text x={x} y={y + 24.5} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">{r.severity.toUpperCase()}</text>
            </g>) })}

          {safeZones.map((z, i) => { const [x, y] = nodes[z.node]; return (
            <g key={z.node} onClick={e => pick({ t: 'zone', i }, e)} className="cursor-pointer" tabIndex="0" role="button" aria-label={`${z.name}, demo safe zone`}>
              <rect x={x - 15} y={y - 30} width="30" height="16" rx="8" fill="#fff" stroke="#15803d" strokeWidth="2" /><text x={x} y={y - 18.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#15803d">SAFE</text>
            </g>) })}

          {shelters.map(s => { const [x, y] = nodes[s.node], full = s.used >= s.beds, c = full ? '#b45309' : '#0f766e', on = sel?.t === 'shelter' && sel.id === s.id; return (
            <g key={s.id} onClick={e => pick({ t: 'shelter', id: s.id }, e)} className="cursor-pointer" tabIndex="0" role="button" aria-label={`${s.name}, ${full ? 'full' : `${s.beds - s.used} beds free`}`} onKeyDown={e => e.key === 'Enter' && setSel({ t: 'shelter', id: s.id })}>
              <rect x={x - 15} y={y - 15} width="30" height="30" rx={full ? 3 : 9} fill={c} stroke="#fff" strokeWidth={on ? 4 : 2.5} /><text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{s.id}</text>
              <text x={x} y={s.node > 7 ? y + 29 : y - 21} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0a1a2f" stroke="#e9eef2" strokeWidth="3" paintOrder="stroke">{full ? 'FULL' : `${s.beds - s.used} beds`}</text>
            </g>) })}

          {start != null && <g pointerEvents="none"><circle cx={nodes[start][0]} cy={nodes[start][1]} r="16" fill="#1d4ed8" opacity=".2" /><circle cx={nodes[start][0]} cy={nodes[start][1]} r="8" fill="#1d4ed8" stroke="#fff" strokeWidth="3.5" /></g>}
          {route && (() => { const [x, y] = nodes[route.path.at(-1)]; return <circle cx={x} cy={y} r="22" fill="none" stroke="#1d4ed8" strokeWidth="3" pointerEvents="none" /> })()}
        </svg>

        <span className="absolute left-2 top-2 rounded bg-navy/90 px-2 py-1 text-[10px] font-bold text-white sm:text-xs">SIMULATED · fictional roads</span>
        <div className="absolute right-2 top-2 flex flex-col overflow-hidden rounded-lg bg-white text-xl shadow">
          <button className="size-9 border-b" aria-label="Zoom in" onClick={() => zoom(1.4)}>+</button>
          <button className="size-9 border-b" aria-label="Zoom out" onClick={() => zoom(1 / 1.4)}>−</button>
          <button className="size-9 text-xs font-bold" aria-label="Reset view" onClick={() => setView({ z: 1, x: W / 2, y: H / 2 })}>FIT</button>
        </div>
        <div className="pointer-events-none absolute bottom-2 left-2 flex items-end gap-2 rounded bg-white/90 px-2 py-1 text-[10px] font-bold">
          <span className="text-sm leading-none">N↑</span>
          <span><span className="block border-x-2 border-b-2 border-navy" style={{ width: barPx * view.z * (100 / W) * 6.5 + 'px', height: 5 }} />{barM} m</span>
        </div>
      </div>

      <figcaption className="border-t p-3 text-sm">
        {info ? (
          <div role="status" className="mb-3 rounded-lg bg-slate-100 p-3">
            {sel.t === 'shelter' && <><b>{info.name}</b>: {info.used < info.beds ? `OPEN, ${info.beds - info.used} of ${info.beds} beds free` : 'FULL'} · Food {info.food} packets{info.food < 50 ? ' (LOW)' : ''} · Medical {info.medical} kits{info.medical < 15 ? ' (LOW)' : ''}</>}
            {sel.t === 'hazard' && <><b>{look[info.category].n}</b> · {info.severity} severity · {at(info.edge).e.name} · {info.severity === 'High' || info.category !== categories[0] ? 'Road closed for all routes' : 'Slow, avoid if possible'}</>}
            {sel.t === 'zone' && <><b>{info.name}</b>: demo safe zone, not verified</>}
          </div>
        ) : <p className="mb-3 text-slate-600">{verified.length ? 'Tap a shelter or hazard icon for details.' : 'No verified hazards right now.'}{pending ? ` ${pending} report${pending > 1 ? 's' : ''} waiting for admin check.` : ''}</p>}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-semibold sm:grid-cols-3">
          {Object.values(look).map(k => <li key={k.n} className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-full border-2 bg-white text-[11px]" style={{ borderColor: k.c, color: k.c }}>{k.g}</span>{k.n}</li>)}
          <li className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded bg-[#0f766e] text-[10px] text-white">1</span>Shelter (open)</li>
          <li className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-sm bg-[#b45309] text-[10px] text-white">2</span>Shelter (full)</li>
          <li className="flex items-center gap-2"><span className="w-6 border-t-4 border-dashed border-blue-700" />Demo route</li>
          <li className="flex items-center gap-2 text-slate-600">Red/dashed edge = severity: solid = High</li>
        </ul>
      </figcaption>
    </figure>
  )
}
