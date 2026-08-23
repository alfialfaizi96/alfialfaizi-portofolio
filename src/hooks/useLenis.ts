import { useEffect } from 'react'
import Lenis from 'lenis'

// Buttery inertial smooth-scroll shared across the app. Also toggles a body
// class so scrollbars only surface while actively scrolling.
export function useLenis() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    })

    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    let timeout: ReturnType<typeof setTimeout>
    const onScroll = () => {
      document.body.classList.add('is-scrolling')
      clearTimeout(timeout)
      timeout = setTimeout(() => document.body.classList.remove('is-scrolling'), 700)
    }
    lenis.on('scroll', onScroll)

    // Anchor navigation through Lenis for smooth in-page jumps.
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a[href^="#"]')
      if (!target) return
      const id = target.getAttribute('href')!.slice(1)
      const el = document.getElementById(id)
      if (el) {
        e.preventDefault()
        lenis.scrollTo(el, { offset: -20 })
      }
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('click', onClick)
      lenis.destroy()
    }
  }, [])
}
