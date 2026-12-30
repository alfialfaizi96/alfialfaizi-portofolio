import { useId, useState, type CSSProperties } from 'react'
import { experiences } from '../data/portfolio'

// Adapted from Glassmorphism Folder Cards by Kedhar Eswer, 21st.dev.
// Figma layers retain their artwork while the front and apps move independently.
export default function GlassFolder({
  index,
  open,
  toggle,
}: {
  index: number
  open: boolean
  toggle: () => void
}) {
  const folder = experiences[index]
  const id = useId()
  const [preview, setPreview] = useState(false)
  const expanded = open || preview

  return (
    <article
      className="folder"
      data-open={open}
      data-expanded={expanded}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') setPreview(true)
      }}
      onPointerLeave={() => setPreview(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPreview(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setPreview(false)
      }}
    >
      <button
        className="folder-trigger"
        type="button"
        aria-expanded={expanded}
        aria-pressed={open}
        aria-controls={id}
        aria-labelledby={id + '-title'}
        aria-describedby={id + '-summary'}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) setPreview(true)
        }}
        onClick={() => {
          if (open) setPreview(false)
          toggle()
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return
          const r = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty(
            '--px',
            String((2 * (e.clientX - r.left)) / r.width - 1),
          )
          e.currentTarget.style.setProperty(
            '--py',
            String((2 * (e.clientY - r.top)) / r.height - 1),
          )
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--px')
          e.currentTarget.style.removeProperty('--py')
        }}
      >
        <span className="folder-art" aria-hidden="true">
          <span className="folder-build">
            <img className="folder-back" src={'/art/folder-' + (index + 1) + '-back.svg'} alt="" loading="lazy" />
            {[0, 1, 2].map((i) => (
              <img
                key={i}
                className="folder-app"
                src={'/art/folder-' + (index + 1) + '-app-' + i + '.svg'}
                alt=""
                loading="lazy"
                style={{ '--slot': i - 1, '--layer': i } as CSSProperties}
              />
            ))}
            <span className="folder-glass">
              <span className="folder-frost" style={{
                backdropFilter: 'blur(7px) saturate(1.15)',
                WebkitBackdropFilter: 'blur(7px) saturate(1.15)',
                maskImage: 'url(/art/folder-' + (index + 1) + '-mask.svg)',
                WebkitMaskImage: 'url(/art/folder-' + (index + 1) + '-mask.svg)',
              }} />
              <img src={'/art/folder-' + (index + 1) + '-front.svg'} alt="" loading="lazy" />
            </span>
          </span>
        </span>
        <span className="folder-label">
          <span className="folder-name" id={id + '-title'}>{folder.title}</span>
          <span className="folder-sub" id={id + '-summary'}>{folder.subtitle}</span>
          <span className="plus" aria-hidden="true">+</span>
        </span>
      </button>
      <div className="folder-detail" id={id} aria-hidden={!expanded} inert={!expanded}>
        <div className="folder-detail-inner">
          {folder.entries.map(([where, what], i) => {
            const [name, period] = where.split(' · ')
            return (
              <div className="folder-entry" key={where} style={{ '--entry': i } as CSSProperties}>
                {period && <span className="folder-period">{period}</span>}
                <h4>{name}</h4>
                <p>{what}</p>
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}
