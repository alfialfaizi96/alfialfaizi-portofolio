import { useEffect, useRef, useState } from 'react'

const names = ['About', 'Experience', 'Project', 'Education', 'Contact']
export default function Navigation() {
  const [active, setActive] = useState('about')
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const sections = names
      .map((name) => document.getElementById(name.toLowerCase()))
      .filter((n): n is HTMLElement => !!n)
    let frame = 0
    function read() {
      frame = 0
      const y = window.innerHeight * 0.43
      let current = 'about'
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= y) current = section.id
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
        current = 'contact'
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) setOpen(false)
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <nav
      ref={nav}
      className="navigation"
      aria-label="Navigasi utama"
      data-section={active}
      data-open={open}
    >
      <a className="wordmark" href="#about" onClick={() => setOpen(false)}>
        Alfi Al Faizi
      </a>
      <button
        className="menu-toggle"
        ref={trigger}
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Tutup' : 'Menu'}
        <span aria-hidden="true">{open ? ' ×' : ' +'}</span>
      </button>
      <div className="nav-links" id="main-menu">
        {names.map((name) => (
          <a
            key={name}
            aria-current={active === name.toLowerCase() ? 'location' : undefined}
            href={'#' + name.toLowerCase()}
            onClick={() => setOpen(false)}
          >
            {name}
          </a>
        ))}
      </div>
    </nav>
  )
}
