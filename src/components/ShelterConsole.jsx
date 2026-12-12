import { useEffect } from 'react'
import { contacts } from '../data'

const field = 'mt-1 block w-full rounded-lg border border-slate-300 p-2'
const step = 'mt-1 rounded-lg border border-slate-300 px-4 text-xl font-bold disabled:opacity-40'
const items = [['food', 'Food stock (packets)', 50], ['medical', 'Medical supplies (kits)', 15]]

export default function ShelterConsole({ shelters, setShelters }) {
  // Keep the latest emergency contacts on this device (shelters are saved by useStored)
  useEffect(() => { try { localStorage.setItem('sm-contacts', JSON.stringify(contacts)) } catch { /* storage unavailable */ } }, [])

  const update = (id, key, value) => setShelters(shelters.map(s => {
    if (s.id !== id) return s
    let n = Math.max(0, Math.floor(Number(value) || 0))
    if (key === 'used') n = Math.min(n, s.beds)
    return { ...s, [key]: n, updated: Date.now() }
  }))

  return (
    <div>
      <p className="mb-3 text-sm">Changes save automatically on this device, including while offline. Demo shelters only.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {shelters.map(s => (
          <div key={s.id} className="rounded-xl bg-white p-4 text-navy shadow-sm">
            <h2 className="text-lg font-black">{s.name}</h2>
            <p className={`font-bold ${s.used < s.beds ? 'text-green-700' : 'text-red-700'}`}>{s.used < s.beds ? `${s.beds - s.used} of ${s.beds} beds free` : 'Full'}</p>
            <progress className="h-2 w-full" max={s.beds} value={s.used} aria-label={`${s.name} occupancy`} />
            <label htmlFor={`beds-${s.id}`} className="mt-3 block">Beds occupied</label>
            <div className="flex gap-2">
              <button className={step} aria-label="One bed freed" disabled={s.used <= 0} onClick={() => update(s.id, 'used', s.used - 1)}>−</button>
              <input id={`beds-${s.id}`} type="number" min="0" max={s.beds} className={field} value={s.used} onChange={e => update(s.id, 'used', e.target.value)} />
              <button className={step} aria-label="One bed occupied" disabled={s.used >= s.beds} onClick={() => update(s.id, 'used', s.used + 1)}>+</button>
            </div>
            {items.map(([key, label, low]) => (
              <label key={key} className="mt-3 block">{label}
                <input type="number" min="0" className={field} value={s[key]} onChange={e => update(s.id, key, e.target.value)} />
                {s[key] < low && <span className="text-sm font-bold text-red-700">Low stock</span>}
              </label>
            ))}
            <p className="mt-3 text-xs text-slate-500">{s.updated ? `Last updated ${new Date(s.updated).toLocaleString()}` : 'Not updated yet'}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl bg-coal p-4">
        <h2 className="font-bold">Saved emergency contacts</h2>
        {contacts.map(([name, num]) => <a key={num} href={`tel:${num}`} className="mr-5 inline-block underline">{name}: {num}</a>)}
      </div>
    </div>
  )
}
