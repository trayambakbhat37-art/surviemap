import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Menu, X } from 'lucide-react'
import { links } from '../data'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${solid || open ? 'bg-navy/95 shadow-lg' : ''}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link to="/#home" className="text-xl font-black tracking-tight">SURVIE<span className="text-alert">MAP</span></Link>
        <div className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-4 bg-navy p-5 xl:static xl:flex xl:flex-row xl:bg-transparent xl:p-0`}>
          {links.map(([label, id]) => (
            <Link key={id} to={`/#${id}`} onClick={() => setOpen(false)} className="text-sm font-medium text-white/85 hover:text-warn">{label}</Link>
          ))}
          <Link to="/servicedesk" onClick={() => setOpen(false)} className="text-sm font-bold text-warn">Service Desk</Link>
          <Link to="/dashboard" onClick={() => setOpen(false)} className="text-sm font-bold text-warn">Dashboard</Link>
        </div>
        <span className="ml-auto mr-3 flex items-center gap-1 text-xs text-white/85 xl:ml-0 xl:mr-0"><MapPin size={14} className="text-alert" />Hubballi, Karnataka</span>
        <button className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </nav>
    </header>
  )
}
