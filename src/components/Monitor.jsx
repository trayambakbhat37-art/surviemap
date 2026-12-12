import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudRain, Waves, CloudLightning, TriangleAlert, CircleAlert, CircleCheck } from 'lucide-react'
import FloodMap from './FloodMap'
import RealMap from './RealMap'
import useStored from '../useStored'
import { startReports, startShelters } from '../city'

const stations = [
  { name: 'Demo station A', status: 'Red: high risk', color: '#e5322d', Icon: TriangleAlert, rain: 42, water: 2.8, trend: 'Rising', sky: 'Thunderstorms', temp: 23 },
  { name: 'Demo station B', status: 'Yellow: caution', color: '#f5b700', Icon: CircleAlert, rain: 18, water: 1.9, trend: 'Rising slowly', sky: 'Steady rain', temp: 24 },
  { name: 'Demo station C', status: 'Green: lower risk', color: '#1fa463', Icon: CircleCheck, rain: 4, water: 0.7, trend: 'Steady', sky: 'Light drizzle', temp: 25 },
]
const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'

export default function Monitor() {
  const [reports] = useStored('sm-reports', startReports)
  const [shelters] = useStored('sm-shelters', startShelters)
  const [live] = useStored('sm-live', false)
  const [tick, setTick] = useState(0)
  useEffect(() => { if (!live) return; const id = setInterval(() => setTick(t => t + 1), 3000); return () => clearInterval(id) }, [live])
  const [i, setI] = useState(0)
  const [view, setView] = useState('demo')
  const base = stations[i], wave = live ? Math.sin(tick / 2 + i) : 0
  const s = { ...base, water: +(base.water + wave * 0.25).toFixed(1), rain: Math.max(0, Math.round(base.rain + wave * 4)) }
  const metrics = [
    [CloudRain, 'Rainfall, last 3 hours', `${s.rain} mm`, s.rain / 50, s.rain > 30 ? 'Heavy' : s.rain > 10 ? 'Moderate' : 'Light'],
    [Waves, 'Water level', `${s.water} m`, s.water / 3.5, s.trend],
    [CloudLightning, 'Weather', `${s.temp} °C`, null, s.sky],
  ]
  return (
    <section id="monitor" className="bg-slate-100 px-4 py-16 text-navy sm:px-5 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">MONITOR YOUR SURROUNDINGS</h2>
        <p className="mt-3 inline-block rounded-lg bg-warn/30 px-3 py-2 text-sm font-semibold">{live ? 'Live demo feed (simulated values). Not real sensors, not for emergency decisions.' : 'Simulated data. Turn on Live updates in the dashboard to animate it. Not for emergency decisions.'}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {stations.map((x, n) => (
            <button key={x.name} onClick={() => setI(n)} aria-pressed={i === n} style={{ borderTopColor: x.color }} className={`${card} flex items-center gap-3 border-t-8 text-left ${i === n ? 'ring-2 ring-navy' : ''}`}>
              <x.Icon size={32} color={x.color} />
              <span><b className="block">{x.status}</b><span className="text-sm text-slate-600">{x.name} (simulated)</span></span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-live="polite">
          {metrics.map(([Icon, label, value, level, note]) => (
            <div key={label} className={card}>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-600"><Icon className="text-sky-700" />{label}</p>
              <p className="mt-2 text-4xl font-black tabular-nums">{value}</p>
              {level !== null && <div className="mt-3 h-2 rounded-full bg-slate-200" aria-hidden="true"><div className="h-full rounded-full" style={{ width: `${level * 100}%`, background: s.color }} /></div>}
              <p className="mt-2 text-sm">{note} (simulated)</p>
            </div>
          ))}
        </div>
        <div className="mb-3 mt-8 flex flex-wrap gap-2">
          {[['demo', 'Flood simulation'], ['real', 'Hubballi street map']].map(([k, label]) => (
            <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`rounded-lg px-4 py-2 font-semibold ${view === k ? 'bg-navy text-white' : 'bg-white'}`}>{label}</button>
          ))}
        </div>
        {view === 'demo' ? <FloodMap reports={reports} shelters={shelters} /> : <RealMap reports={reports} shelters={shelters} />}
        <Link to="/dashboard" className="mt-5 inline-block rounded-xl bg-navy px-6 py-3 font-bold text-white">Open dashboard</Link>
      </div>
    </section>
  )
}
