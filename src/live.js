import { categories } from './city'

// Real-time adapter. Set VITE_REALTIME_URL (for example wss://your-server/live) to use a real WebSocket.
// Expected messages: { type: 'reports', data: [...] } or { type: 'shelters', data: [...] } (same shape as city.js).
// Without it, the dashboard plays the scripted DEMO feed below.
export const WS_URL = import.meta.env.VITE_REALTIME_URL

export function connectLive(url, { onMessage, onStatus }) {
  let ws, stop = false, timer
  const open = () => {
    ws = new WebSocket(url)
    ws.onopen = () => onStatus(true)
    ws.onmessage = e => { try { onMessage(JSON.parse(e.data)) } catch { /* ignore bad message */ } }
    ws.onclose = () => { onStatus(false); if (!stop) timer = setTimeout(open, 3000) }
  }
  open()
  return () => { stop = true; clearTimeout(timer); ws?.close() }
}

const report = (category, severity, edge) => r => [...r, { id: Date.now(), category, severity, edge, status: 'pending' }]
const shelter = (id, fn) => s => s.map(x => x.id === id ? { ...x, ...fn(x), updated: Date.now() } : x)
export const SCRIPT = [
  { msg: 'Citizen report: flooded road (Medium) on Station Rd B–C. Waiting for admin.', r: report(categories[0], 'Medium', 'h11') },
  { msg: 'Demo Shelter 3: 10 more people arrived.', s: shelter(3, x => ({ used: Math.min(x.beds, x.used + 10) })) },
  { msg: 'Citizen report: blocked bridge (High) at Bridge C. Waiting for admin.', r: report(categories[1], 'High', 'v11') },
  { msg: 'Demo Shelter 1: food stock is low (40 packets).', s: shelter(1, () => ({ food: 40 })) },
  { msg: 'Demo Shelter 3: 5 people moved on, 5 beds freed.', s: shelter(3, x => ({ used: Math.max(0, x.used - 5) })) },
]
