import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Phone, LocateFixed } from 'lucide-react'
import { contacts } from '../data'

const steps = [
  ['Get to higher ground', 'Go to an upper floor or a sturdy roof. Avoid closed attics where water can trap you.'],
  ['Call 112', 'Say where you are, how many people are with you and who is hurt.'],
  ['Stay out of flood water', 'Do not walk, swim or drive through it.'],
  ['Stay clear of electricity', 'Switch off mains power only if you are dry and can reach it safely.'],
  ['Signal rescuers', 'Use a torch, whistle or bright cloth.'],
]
const nav = 'flex-1 rounded-xl py-3 font-bold disabled:cursor-not-allowed disabled:opacity-40'

export default function Guidance() {
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState('')
  const [map, setMap] = useState('')
  const last = step === steps.length - 1
  const locate = () => {
    if (!navigator.geolocation) return setStatus('Location is not available. Tell the operator a nearby landmark.')
    setStatus('Finding your location…')
    setMap('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const at = `${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`
        setStatus(`Your location: ${at}. Read this to the operator.`)
        setMap(`https://maps.google.com/?q=${at}`)
      },
      () => setStatus('Could not get your location. Tell the operator a nearby landmark.'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }
  return (
    <main className="mx-auto max-w-2xl px-4 pt-6">
      <Link to="/" className="inline-flex items-center gap-2 text-white/75"><ArrowLeft size={18} />Back to home</Link>
      <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">Emergency guidance</h1>
      <p className="mt-2 text-warn">This page does not alert anyone. Call for help yourself.</p>

      <p className="mt-6 font-semibold">Step {step + 1} of {steps.length}</p>
      <div role="progressbar" aria-label="Guidance progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1} className="mt-2 h-3 rounded-full bg-white/15">
        <div className="h-full rounded-full bg-warn transition-all" style={{ width: `${(step + 1) / steps.length * 100}%` }} />
      </div>
      <div aria-live="polite" className="mt-4 min-h-52 rounded-2xl bg-white p-6 text-navy shadow-xl sm:p-8">
        <h2 className="text-2xl font-black sm:text-3xl">{steps[step][0]}</h2>
        <p className="mt-3 text-lg leading-relaxed">{steps[step][1]}</p>
      </div>
      <div className="mt-3 flex gap-3">
        <button className={`${nav} border border-white/40`} disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
        <button className={`${nav} bg-white text-navy`} onClick={() => setStep(last ? 0 : step + 1)}>{last ? 'Start again' : 'Next'}</button>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {contacts.slice(1).map(([n, num]) => <a key={num} href={`tel:${num}`} className="rounded-xl bg-coal p-4 text-center font-bold">{n} {num}</a>)}
      </div>
      <button onClick={locate} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 py-4 font-bold"><LocateFixed />Show my location</button>
      <p role="status" className="mt-2">{status}</p>
      {map && <a href={map} target="_blank" rel="noreferrer" className="text-warn underline">Open in Google Maps</a>}

      <div className="sticky bottom-0 mt-6 bg-navy py-3">
        <a href="tel:112" className="flex items-center justify-center gap-3 rounded-2xl bg-alert py-4 text-2xl font-black"><Phone />Call 112 now</a>
      </div>
    </main>
  )
}
