import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { nodes, edges, safeZones, categories } from '../city'

// The demo grid is placed over central Hubballi at the same scale as the simulation (1 px = 4 m).
// Streets come from OpenStreetMap; shelters, hazards and routes are FICTIONAL demo data.
const C = [15.3647, 75.124]
const ll = n => [C[0] - (nodes[n][1] - 200) * 4 / 111000, C[1] + (nodes[n][0] - 325) * 4 / 107000]
const mid = e => { const a = ll(e.a), b = ll(e.b); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
const look = { [categories[0]]: ['#b45309', '≈'], [categories[1]]: ['#c81e1e', '✕'], [categories[2]]: ['#6d28d9', 'ϟ'] }
const pin = (bg, text, sub, round) => L.divIcon({ className: '', iconSize: [0, 0], html: `<div style="transform:translate(-50%,-50%);text-align:center;font:800 12px Inter,sans-serif"><div style="width:30px;height:30px;margin:auto;border-radius:${round ? '50%' : '8px'};background:${bg};color:#fff;border:3px solid #fff;box-shadow:0 1px 4px #0006;display:grid;place-items:center;font-size:15px">${text}</div>${sub ? `<div style="margin-top:2px;background:#fff;color:#0a1a2f;border-radius:4px;padding:0 4px;font-size:10px;box-shadow:0 1px 3px #0004;white-space:nowrap">${sub}</div>` : ''}</div>` })
const LAYERS = [['roads', 'Demo roads'], ['hazards', 'Hazards'], ['shelters', 'Shelters'], ['zones', 'Safe zones']]

export default function RealMap({ reports = [], shelters = [], route, start, onRoad }) {
  const el = useRef(null), map = useRef(null), groups = useRef({}), cb = useRef(onRoad)
  const [failed, setFailed] = useState(false)
  const [on, setOn] = useState({ roads: true, hazards: true, shelters: true, zones: true })
  cb.current = onRoad
  const bounds = () => L.latLngBounds(nodes.map((_, i) => ll(i))).pad(0.15)

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).fitBounds(bounds())
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' })
      .on('tileerror', () => setFailed(true)).on('tileload', () => setFailed(false)).addTo(m)
    LAYERS.forEach(([k]) => { groups.current[k] = L.layerGroup() })
    L.control.scale({ imperial: false }).addTo(m)
    map.current = m
    return () => m.remove()
  }, [])

  useEffect(() => {
    const g = groups.current
    LAYERS.forEach(([k]) => g[k].clearLayers())
    edges.forEach(e => {
      const line = L.polyline([ll(e.a), ll(e.b)], { color: '#334155', weight: 3, opacity: .55, dashArray: '2 6' }).bindTooltip(e.name, { sticky: true }).addTo(g.roads)
      line.on('click', () => cb.current?.(e.id))
    })
    reports.filter(r => r.status === 'verified').forEach(r => {
      const e = edges.find(x => x.id === r.edge), [c, glyph] = look[r.category]
      L.polyline([ll(e.a), ll(e.b)], { color: c, weight: 7, opacity: .8, dashArray: r.severity === 'High' ? null : '10 6' }).addTo(g.hazards)
      L.marker(mid(e), { icon: pin(c, glyph, r.severity.toUpperCase(), true), keyboard: true, title: `${r.category}, ${r.severity}` })
        .bindPopup(`<b>${r.category}</b><br>${r.severity} severity<br>${e.name}<br>${r.severity === 'High' || r.category !== categories[0] ? 'Closed for all routes' : 'Slow. Avoid if possible'}`).addTo(g.hazards)
    })
    shelters.forEach(s => {
      const full = s.used >= s.beds
      L.marker(ll(s.node), { icon: pin(full ? '#b45309' : '#0f766e', s.id, full ? 'FULL' : `${s.beds - s.used} beds`), keyboard: true, title: s.name })
        .bindPopup(`<b>${s.name}</b><br>${full ? 'FULL' : `OPEN: ${s.beds - s.used} of ${s.beds} beds free`}<br>Food ${s.food} packets${s.food < 50 ? ' (LOW)' : ''}<br>Medical ${s.medical} kits${s.medical < 15 ? ' (LOW)' : ''}`).addTo(g.shelters)
    })
    safeZones.forEach(z => L.marker(ll(z.node), { icon: pin('#15803d', '✓', 'SAFE (demo)', true), title: z.name }).bindPopup(`<b>${z.name}</b><br>Demo safe zone, not verified`).addTo(g.zones))
    if (route) {
      groups.current.route?.remove()
      groups.current.route = L.layerGroup([L.polyline(route.path.map(ll), { color: '#fff', weight: 10 }), L.polyline(route.path.map(ll), { color: '#1d4ed8', weight: 5, dashArray: '12 7' })]).addTo(map.current)
    } else groups.current.route?.remove()
    if (start != null) { groups.current.me?.remove(); groups.current.me = L.circleMarker(ll(start), { radius: 9, color: '#fff', weight: 3, fillColor: '#1d4ed8', fillOpacity: 1 }).bindTooltip('You are here').addTo(map.current) } else groups.current.me?.remove()
  }, [reports, shelters, route, start])

  useEffect(() => { LAYERS.forEach(([k]) => on[k] ? groups.current[k].addTo(map.current) : groups.current[k].remove()) }, [on, reports, shelters])

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white text-navy">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b p-3 text-sm font-semibold">
        {LAYERS.map(([k, label]) => <label key={k} className="flex items-center gap-1"><input type="checkbox" checked={on[k]} onChange={() => setOn({ ...on, [k]: !on[k] })} />{label}</label>)}
        <button onClick={() => map.current.fitBounds(bounds())} className="ml-auto rounded-lg border border-slate-300 px-3 py-1">Fit to demo area</button>
      </div>
      {failed && <p role="alert" className="bg-warn/25 p-3 text-sm font-semibold">Street tiles could not load (offline or blocked). The demo overlay still works on the plain background.</p>}
      <div ref={el} className="relative isolate z-0 h-96 bg-[#e9eef2] sm:h-[30rem]" aria-label="Street map of Hubballi with demo shelters, hazards and routes" />
      <p className="p-3 text-xs">Streets: OpenStreetMap, Hubballi. Dashed grey lines, shelters, hazards, safe zones and routes are <b>fictional demo data</b> placed over the city. Not verified for evacuation. In an emergency call 112.</p>
    </div>
  )
}
