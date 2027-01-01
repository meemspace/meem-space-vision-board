import { useState } from 'react'
import { Wrap } from './ui'

const LINKS = [['#about', 'About Workshop'], ['#experience', 'Experience'], ['#packages', 'Packages'], ['#schedule', 'Schedule']]

export default function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-wine/15 bg-ivory/95 backdrop-blur">
      <Wrap className="flex h-16 items-center justify-between gap-4">
        <a href="#top" className="hand text-3xl text-wine">MeeM Space</a>
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 text-sm lg:flex">
          {LINKS.map(([h, t]) => <a key={h} href={h} className="hover:text-wine hover:underline underline-offset-8">{t}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#register" className="btn btn-solid !min-h-10 !px-4">Đăng ký</a>
          <button className="btn btn-line !min-h-10 !px-3 lg:!hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Đóng' : 'Menu'}</button>
        </div>
      </Wrap>
      {open && (
        <nav id="menu" aria-label="Menu" className="border-t border-wine/15 lg:hidden">
          {LINKS.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block px-6 py-3">{t}</a>)}
        </nav>
      )}
    </header>
  )
}
