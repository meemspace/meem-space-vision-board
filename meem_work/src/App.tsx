import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import { About, Experience, Hero } from './sections/Story'
import { Matcha, Packages, Popup } from './sections/Offer'
import BookingFlow, { EMPTY, type Form } from './sections/Booking'
import Policies from './sections/Policies'
import type { PackageId } from './data/content'

export default function App() {
  const [form, setForm] = useState<Form>(EMPTY)
  const [ctaVisible, setCta] = useState(false)

  // Mobile CTA: shown after the hero, hidden while the visitor is already booking.
  useEffect(() => {
    const onScroll = () => {
      const s = document.getElementById('schedule')!.getBoundingClientRect()
      const p = document.getElementById('payment')!.getBoundingClientRect()
      const booking = s.top < innerHeight && p.bottom > 0
      setCta(scrollY > 600 && !booking)
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  const pick = (id: PackageId) => setForm((f) => ({ ...f, packages: f.packages.map((p, i) => (i === 0 || p === '' ? id : p)) }))

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Experience />
        <Packages onPick={pick} />
        <Matcha />
        <Popup />
        <BookingFlow form={form} setForm={setForm} />
      </main>
      <Policies />
      {ctaVisible && <a href="#register" className="btn btn-solid fixed inset-x-4 bottom-4 z-30 shadow-lg lg:hidden">ĐĂNG KÝ WORKSHOP</a>}
    </>
  )
}
