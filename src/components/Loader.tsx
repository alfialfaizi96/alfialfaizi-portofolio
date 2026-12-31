import { useEffect, useState } from 'react'
import { desktopPreview } from '../desktop-preview'

export default function Loader() {
  const [state, setState] = useState<'loading' | 'leaving' | 'done'>(() =>
    desktopPreview || window.matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash
      ? 'done'
      : 'loading',
  )
  useEffect(() => {
    if (state === 'done') return
    if (state === 'leaving') {
      const id = window.setTimeout(() => setState('done'), 320)
      return () => clearTimeout(id)
    }
    let live = true
    const image = new Image()
    image.src = '/art/jellyfish.webp'
    const deadline = window.setTimeout(() => setState('leaving'), 2000)
    const firstBeat = new Promise<void>((resolve) => window.setTimeout(resolve, 420))
    Promise.allSettled([image.decode(), firstBeat]).then(() => {
      if (live) setState('leaving')
    })
    return () => {
      live = false
      clearTimeout(deadline)
    }
  }, [state])
  if (state === 'done') return null
  return (
    <div className={'loader ' + state} role="status" aria-label="Memuat portofolio">
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <filter id="liquid">
            <feGaussianBlur stdDeviation="3" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" />
          </filter>
        </defs>
        <g filter="url(#liquid)" fill="#edebe3">
          <g className="beads">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <g key={i} transform={'rotate(' + 45 * i + ' 80 80)'}>
                <circle cx="80" cy="44" r="12" style={{ animationDelay: i * -0.21 + 's' }} />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}
