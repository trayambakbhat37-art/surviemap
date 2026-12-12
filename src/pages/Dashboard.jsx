import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FloodMap from '../components/FloodMap'
import RealMap from '../components/RealMap'
import useStored from '../useStored'
import { edges, nodes, nodeName, categories, startReports, startShelters, safeRoute } from '../city'
import { SCRIPT, WS_URL, connectLive } from '../live'
import ShelterConsole from '../components/ShelterConsole'

const tabs = ['Map and route', 'Report hazard', 'Admin verify', 'Shelter console']
const box = 'rounded-xl bg-white p-4 text-navy shadow-sm'
const field = 'mt-1 mb-3 block w-full rounded-lg border border-slate-300 p-2'
const roadName = id => edges.find(e => e.id === id).name

export default function Dashboard() {
  const [tab, setTab] = useState(tabs[0])
  const [reports, setReports] = useStored('sm-reports', startReports)
  const [shelters, setShelters] = useStored('sm-shelters', startShelters)
  const [start, setStart] = useState(4)
  const [mode, setMode] = useState('walk')
  const [form, setForm] = useState({ category: categories[0], severity: 'Medium', edge: 'h10' })
  const [sent, setSent] = useState('')
  const [view, setView] = useState('street')
  const [live, setLive] = useStored('sm-live', false)
  const [events, setEvents] = useStored('sm-events', [])
  const [wsOk, setWsOk] = useState(false)
  const log = msg => setEvents(e => [{ t: Date.now(), msg }, ...e].slice(0, 20))
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const f = () => setOnline(navigator.onLine)
    addEventListener('online', f); addEventListener('offline', f)
    return () => { removeEventListener('online', f); removeEventListener('offline', f) }
  }, [])
  const route = safeRoute(start, mode, reports, shelters)
  const dest = route?.shelter.id ?? null, first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } log(dest ? `Route recalculated. Safe destination is now ${shelters.find(x => x.id === dest).name}.` : 'No safe route to any shelter right now.') }, [dest])
  useEffect(() => {
    if (!live) return
    if (WS_URL) return connectLive(WS_URL, { onStatus: setWsOk, onMessage: m => { if (m.type === 'reports') setReports(m.data); if (m.type === 'shelters') setShelters(m.data); log('Update received from live server.') } })
    let i = 0
    const id = setInterval(() => { const ev = SCRIPT[i++ % SCRIPT.length]; if (ev.r) setReports(ev.r); if (ev.s) setShelters(ev.s); log(ev.msg) }, 6000)
    return () => clearInterval(id)
  }, [live])
  const pending = reports.filter(r => r.status === 'pending')
  const pick = k => e => setForm({ ...form, [k]: e.target.value })
  const submit = () => { log(`New report sent: ${form.category}, ${form.severity}, ${roadName(form.edge)}.`); setReports([...reports, { ...form, id: Date.now(), status: 'pending' }]); setSent('Report sent. It affects routes only after an admin verifies it.') }
  const setStatus = (id, status) => { log(`Admin ${status === 'verified' ? 'verified' : 'removed'} report #${String(id).slice(-3)}.`); setReports(reports.map(r => r.id === id ? { ...r, status } : r)) }
  const Map = view === 'street' ? RealMap : FloodMap
  const map = <Map reports={reports} shelters={shelters} route={tab === tabs[0] ? route : null} start={tab === tabs[0] ? start : null} onRoad={tab === tabs[1] ? id => setForm({ ...form, edge: id }) : undefined} />

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex gap-4"><Link to="/" className="text-white/75">← Home</Link><Link to="/servicedesk" className="font-bold text-warn">Service Desk →</Link></span>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${online ? 'bg-safe' : 'bg-warn text-navy'}`}>{online ? 'Online' : 'Offline: showing saved data'}</span>
      </div>
      <h1 className="mt-3 text-3xl font-black">SurvieMap dashboard</h1>
      <p className="text-sm text-warn">Demo data and demo roles. In a real emergency call 112.</p>
      <div className="mt-4 rounded-xl bg-coal p-3">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setLive(!live)} aria-pressed={live} className={`rounded-lg px-4 py-2 font-bold ${live ? 'bg-safe' : 'bg-white text-navy'}`}>{live ? '● Live updates ON' : '○ Live updates OFF'}</button>
          <span className="text-sm text-white/80">{live ? (WS_URL ? (wsOk ? 'Connected to live server' : 'Reconnecting to server…') : 'Demo feed (simulated, no server)') : 'Turn on to watch the map change in real time'}</span>
          <span className="text-sm text-white/80">Last update: {events[0] ? new Date(events[0].t).toLocaleTimeString() : 'none yet'}</span>
          {events.length > 0 && <button onClick={() => setEvents([])} className="ml-auto text-sm underline">Clear feed</button>}
        </div>
        {events.length > 0 && <ol aria-live="polite" className="mt-2 space-y-1 text-sm">{events.slice(0, 5).map(e => <li key={e.t + e.msg}><span className="text-warn">{new Date(e.t).toLocaleTimeString()}</span> {e.msg}</li>)}</ol>}
      </div>
      <div className="my-4 flex flex-wrap gap-2">
        {tabs.map(t => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-lg px-4 py-2 font-semibold ${tab === t ? 'bg-alert' : 'bg-coal'}`}>{t}{t === tabs[2] && pending.length ? ` (${pending.length})` : ''}</button>)}
      </div>

      {(tab === tabs[0] || tab === tabs[1]) && (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          {tab === tabs[0] ? (
            <div className={box}>
              <label>You are at<select className={field} value={start} onChange={e => setStart(+e.target.value)}>{nodes.map((_, i) => <option key={i} value={i}>{nodeName(i)}</option>)}</select></label>
              <label>Travel by<select className={field} value={mode} onChange={e => setMode(e.target.value)}><option value="walk">Walking</option><option value="vehicle">Vehicle</option></select></label>
              <div role="status">{route ? <>
                <p className="text-xs font-bold">Demo route, not a verified evacuation route</p>
                <p className="text-lg font-black">{route.shelter.name}</p>
                <p>About {route.metres} m</p>
                <ol className="mt-2 list-decimal pl-5 text-sm">{route.path.map(n => <li key={n}>{nodeName(n)}</li>)}</ol>
              </> : <p className="font-bold text-alert">No demo route found. Move to higher ground and call 112.</p>}</div>
              <p className="mt-3 text-xs text-slate-500">The route recalculates when a hazard is verified or a shelter fills up.</p>
            </div>
          ) : (
            <div className={box}>
              <label>Hazard<select className={field} value={form.category} onChange={pick('category')}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
              <label>Severity<select className={field} value={form.severity} onChange={pick('severity')}>{['Low', 'Medium', 'High'].map(c => <option key={c}>{c}</option>)}</select></label>
              <label>Location (or tap a road on the map)<select className={field} value={form.edge} onChange={pick('edge')}>{edges.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
              <button onClick={submit} className="w-full rounded-lg bg-alert py-3 font-bold text-white">Send report</button>
              <p role="status" className="mt-2 text-sm">{sent}</p>
            </div>
          )}
          <div>
            <div className="mb-2 flex gap-2">{[['street', 'Street map'], ['sim', 'Simple grid']].map(([k, l]) => <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`rounded-lg px-4 py-2 font-semibold ${view === k ? 'bg-white text-navy' : 'bg-coal'}`}>{l}</button>)}</div>
            {map}
          </div>
        </div>
      )}

      {tab === tabs[2] && (
        <div className="space-y-3">
          {reports.filter(r => r.status !== 'rejected').map(r => (
            <div key={r.id} className={`${box} flex flex-wrap items-center justify-between gap-2`}>
              <p><b>{r.category}</b>, {r.severity}, {roadName(r.edge)} ({r.status})</p>
              <div className="flex gap-2">
                {r.status === 'pending' && <button onClick={() => setStatus(r.id, 'verified')} className="rounded-lg bg-safe px-4 py-2 font-bold text-white">Verify</button>}
                <button onClick={() => setStatus(r.id, 'rejected')} className="rounded-lg border px-4 py-2">{r.status === 'pending' ? 'Reject' : 'Clear'}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === tabs[3] && <ShelterConsole shelters={shelters} setShelters={setShelters} />}
    </main>
  )
}
