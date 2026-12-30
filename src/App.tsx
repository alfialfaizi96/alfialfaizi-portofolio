import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Navigation from './components/Navigation'
import Loader from './components/Loader'
import About from './components/About'
import GlassFolder from './components/GlassFolder'
import Projects from './components/Projects'
import Contact from './components/Contact'
import { education, experiences } from './data/portfolio'
import { bindExperienceSnap } from './scroll'

export default function App() {
  const [opened, setOpened] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(0)
  const [dismissed, setDismissed] = useState<number[]>([])
  const experience = useRef<HTMLElement>(null)
  const experienceStage = useRef<HTMLDivElement>(null)
  const experienceHeading = useRef<HTMLHeadingElement>(null)
  const folders = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grid = folders.current
    if (!grid) return

    const triggers = Array.from(grid.querySelectorAll<HTMLButtonElement>('.folder-trigger'))
    const details = Array.from(grid.querySelectorAll<HTMLDivElement>('.folder-detail-inner'))

    const reserveDetailSpace = () => {
      const style = getComputedStyle(grid)
      const columnCount = style.gridTemplateColumns.split(' ').length
      const rowGap = parseFloat(style.rowGap) || 0
      const rowGrowth: number[] = []
      let closedHeight = 0

      for (let index = 0; index < triggers.length; index += columnCount) {
        let closedRow = 0
        let openRow = 0
        for (let i = index; i < Math.min(index + columnCount, triggers.length); i++) {
          const triggerHeight = triggers[i].getBoundingClientRect().height
          closedRow = Math.max(closedRow, triggerHeight)
          openRow = Math.max(openRow, triggerHeight + details[i].scrollHeight + 1)
        }
        closedHeight += closedRow
        rowGrowth.push(openRow - closedRow)
      }

      // A pinned folder and a preview may occupy different rows.
      const detailSpace = rowGrowth.sort((a, b) => b - a).slice(0, 2)
        .reduce((total, height) => total + height, 0)
      const gridHeight = Math.ceil(closedHeight + rowGap * (rowGrowth.length - 1) + detailSpace)
      grid.style.setProperty('--folders-reserved-height', gridHeight + 'px')
    }

    const observer = new ResizeObserver(reserveDetailSpace)
    triggers.forEach((trigger) => observer.observe(trigger))
    grid.querySelectorAll('.folder-entry').forEach((entry) => observer.observe(entry))
    reserveDetailSpace()

    return () => {
      observer.disconnect()
      grid.style.removeProperty('--folders-reserved-height')
    }
  }, [])

  useEffect(() => {
    const section = experience.current
    const stage = experienceStage.current
    const heading = experienceHeading.current
    const grid = folders.current
    if (section && stage && heading && grid) {
      return bindExperienceSnap(section, stage, heading, grid, (count) => {
        setRevealed(count)
        setDismissed((current) => current.filter((index) => index < count))
      })
    }
  }, [])

  function toggleFolder(index: number) {
    if (index < revealed) {
      setDismissed((current) => current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index])
      setOpened((current) => current === index ? null : current)
    } else {
      setOpened((current) => current === index ? null : index)
    }
  }

  return (
    <>
      <a className="skip" href="#content">
        Lewati navigasi
      </a>
      <Loader />
      <Navigation />
      <main id="content" tabIndex={-1}>
        <About />
        <section className="experience" id="experience" ref={experience} aria-labelledby="experience-title">
          <div className="experience-track" ref={experienceStage}>
            <div className="wrap">
              <div className="section-intro">
                <h2 id="experience-title" ref={experienceHeading}>Experience</h2>
              </div>
              <div
                className="folders"
                ref={folders}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setOpened(null)
                    setDismissed(experiences.slice(0, revealed).map((_, index) => index))
                  }
                }}
              >
                {experiences.map((folder, i) => (
                  <GlassFolder
                    key={folder.title}
                    index={i}
                    open={i < revealed ? !dismissed.includes(i) : opened === i}
                    toggle={() => toggleFolder(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
        <Projects />
        <section id="education" className="education" aria-labelledby="education-title">
          <div className="wrap">
            <h2 id="education-title">Education</h2>
            <ol className="timeline">
              {education.map((s) => (
                <li key={s.school}>
                  <span className="time">{s.period}</span>
                  <h3>{s.school}</h3>
                  <p className="school-program">{s.subject}</p>
                  <p>{s.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Contact />
      </main>
    </>
  )
}
