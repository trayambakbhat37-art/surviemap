import { Phone } from 'lucide-react'
import { contacts } from '../data'

export default function Contacts() {
  return (
    <section id="contacts" className="mx-auto max-w-7xl px-5 py-20">
      <h2 className="text-3xl font-black">Emergency contacts</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {contacts.map(([name, num]) => (
          <div key={num} className="rounded-2xl border-t-4 border-alert bg-coal p-6 shadow-lg">
            <h3 className="font-semibold text-white/75">{name}</h3>
            <p className="my-3 text-6xl font-black">{num}</p>
            <a href={`tel:${num}`} className="flex items-center justify-center gap-2 rounded-xl bg-alert py-3 font-bold hover:brightness-110"><Phone size={18} />Call {num}</a>
          </div>
        ))}
      </div>
    </section>
  )
}
