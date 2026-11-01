import { useEffect, useRef } from 'react'
import {
  useScroll,
  useMotionValueEvent,
} from 'framer-motion'

interface WaveLayer {
  amp: number
  freq: number
  speed: number
  color: string
  phase: number
  reflection: number
  offset: number
}

/* =========================================================
   WAVE CONFIGURATION
   ========================================================= */

const waves: WaveLayer[] = [
  {
    amp: 10,
    freq: 0.010,
    speed: 0.090,
    color: '#144368',
    phase: 0,
    reflection: 0.11,
    offset: 0,
  },
  {
    amp: 15,
    freq: 0.008,
    speed: 0.065,
    color: '#155274',
    phase: 1.7,
    reflection: 0.15,
    offset: 3,
  },
  {
    amp: 19,
    freq: 0.006,
    speed: 0.045,
    color: '#176486',
    phase: 3.1,
    reflection: 0.18,
    offset: 6,
  },
  {
    amp: 24,
    freq: 0.005,
    speed: 0.028,
    color: '#27799A',
    phase: 4.5,
    reflection: 0.21,
    offset: 9,
  },
]

/* =========================================================
   BACKGROUND
   ========================================================= */

export default function Background() {
  const canvasRef =
    useRef<HTMLCanvasElement>(null)

  const { scrollYProgress } =
    useScroll()

  const scrollRef =
    useRef(0)

  /* =======================================================
     RECEIVE SCROLL
     ======================================================= */

  useMotionValueEvent(
    scrollYProgress,
    'change',
    (latest) => {
      scrollRef.current = latest
    },
  )

  useEffect(() => {
    const canvas =
      canvasRef.current

    if (!canvas) return

    const ctx =
      canvas.getContext('2d', {
        alpha: false,
      })

    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1

    let animationFrame = 0
    let time = 0

    /* =====================================================
       SMOOTH SCROLL
       ===================================================== */

    let smoothScroll = 0

    /* =====================================================
       RESIZE
       ===================================================== */

    const resize = () => {
      width =
        window.innerWidth

      height =
        window.innerHeight

      dpr =
        Math.min(
          window.devicePixelRatio || 1,
          1.5,
        )

      canvas.width =
        Math.round(
          width * dpr,
        )

      canvas.height =
        Math.round(
          height * dpr,
        )

      canvas.style.width =
        `${width}px`

      canvas.style.height =
        `${height}px`

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0,
      )
    }

    /* =====================================================
       HELPERS
       ===================================================== */

    const clamp = (
      value: number,
      min = 0,
      max = 1,
    ) => {
      return Math.max(
        min,
        Math.min(
          max,
          value,
        ),
      )
    }

    const smootherstep = (
      edge0: number,
      edge1: number,
      value: number,
    ) => {
      const t =
        clamp(
          (
            value - edge0
          ) /
          (
            edge1 - edge0
          ),
        )

      return (
        t *
        t *
        t *
        (
          t *
          (
            t * 6 -
            15
          ) +
          10
        )
      )
    }

    /* =====================================================
       COLOR
       ===================================================== */

    const hexToRgb = (
      hex: string,
    ) => {
      const value =
        hex.replace(
          '#',
          '',
        )

      return {
        r: parseInt(
          value.substring(
            0,
            2,
          ),
          16,
        ),

        g: parseInt(
          value.substring(
            2,
            4,
          ),
          16,
        ),

        b: parseInt(
          value.substring(
            4,
            6,
          ),
          16,
        ),
      }
    }

    const mixColor = (
      colorA: string,
      colorB: string,
      amount: number,
    ) => {
      const a =
        hexToRgb(colorA)

      const b =
        hexToRgb(colorB)

      const t =
        clamp(amount)

      const r =
        Math.round(
          a.r +
          (
            b.r -
            a.r
          ) *
          t,
        )

      const g =
        Math.round(
          a.g +
          (
            b.g -
            a.g
          ) *
          t,
        )

      const bValue =
        Math.round(
          a.b +
          (
            b.b -
            a.b
          ) *
          t,
        )

      return `
        rgb(
          ${r},
          ${g},
          ${bValue}
        )
      `
    }

    const getDepthColor = (
      colors: [string, string, string],
      depth: number,
    ) => {
      const d =
        clamp(depth)

      if (d <= 0.5) {
        return mixColor(
          colors[0],
          colors[1],
          smootherstep(
            0,
            0.5,
            d,
          ),
        )
      }

      return mixColor(
        colors[1],
        colors[2],
        smootherstep(
          0.5,
          1,
          d,
        ),
      )
    }

    /* =====================================================
       WAVE SHAPE
       ===================================================== */

    const waveY = (
      x: number,
      base: number,
      wave: WaveLayer,
    ) => {
      const primary =
        Math.sin(
          x *
            wave.freq +
            time *
              wave.speed +
            wave.phase,
        ) *
        wave.amp

      const secondary =
        Math.sin(
          x *
            wave.freq *
            2.2 -
            time *
              wave.speed *
              0.55 +
            wave.phase *
              1.8,
        ) *
        wave.amp *
        0.35

      const tertiary =
        Math.sin(
          x *
            wave.freq *
            0.45 +
            time *
              wave.speed *
              0.25,
        ) *
        wave.amp *
        0.25

      return (
        base +
        primary +
        secondary +
        tertiary
      )
    }

    /* =====================================================
       SKY
       ===================================================== */

    const drawSky = () => {
      const depth =
        clamp(
          smoothScroll /
            0.75,
        )

      const topR =
        41 +
        (
          3 -
          41
        ) *
        depth

      const topG =
        163 +
        (
          34 -
          163
        ) *
        depth

      const topB =
        255 +
        (
          72 -
          255
        ) *
        depth

      const midR =
        145 +
        (
          7 -
          145
        ) *
        depth

      const midG =
        209 +
        (
          69 -
          209
        ) *
        depth

      const midB =
        247 +
        (
          110 -
          247
        ) *
        depth

      const bottomR =
        244 +
        (
          5 -
          244
        ) *
        depth

      const bottomG =
        248 +
        (
          53 -
          248
        ) *
        depth

      const bottomB =
        250 +
        (
          90 -
          250
        ) *
        depth

      const gradient =
        ctx.createLinearGradient(
          0,
          0,
          0,
          height,
        )

      gradient.addColorStop(
        0,
        `rgb(
          ${Math.round(topR)},
          ${Math.round(topG)},
          ${Math.round(topB)}
        )`,
      )

      gradient.addColorStop(
        0.42,
        `rgb(
          ${Math.round(midR)},
          ${Math.round(midG)},
          ${Math.round(midB)}
        )`,
      )

      gradient.addColorStop(
        0.72,
        `rgb(
          ${Math.round(bottomR)},
          ${Math.round(bottomG)},
          ${Math.round(bottomB)}
        )`,
      )

      gradient.addColorStop(
        1,
        `rgb(
          ${Math.round(
            bottomR * 0.78,
          )},
          ${Math.round(
            bottomG * 0.78,
          )},
          ${Math.round(
            bottomB * 0.80,
          )}
        )`,
      )

      ctx.fillStyle =
        gradient

      ctx.fillRect(
        0,
        0,
        width,
        height,
      )
    }

    /* =====================================================
       CLOUDS
       ===================================================== */

    const drawCloud = (
      x: number,
      y: number,
      scale: number,
      opacity: number,
    ) => {
      ctx.save()

      ctx.globalAlpha =
        opacity

      ctx.fillStyle =
        'rgba(245,250,255,0.88)'

      ctx.beginPath()

      ctx.ellipse(
        x,
        y,
        100 * scale,
        25 * scale,
        0,
        0,
        Math.PI * 2,
      )

      ctx.ellipse(
        x -
          50 * scale,
        y +
          3 * scale,
        55 * scale,
        22 * scale,
        0,
        0,
        Math.PI * 2,
      )

      ctx.ellipse(
        x +
          25 * scale,
        y -
          14 * scale,
        60 * scale,
        35 * scale,
        0,
        0,
        Math.PI * 2,
      )

      ctx.ellipse(
        x +
          75 * scale,
        y +
          2 * scale,
        40 * scale,
        20 * scale,
        0,
        0,
        Math.PI * 2,
      )

      ctx.fill()

      ctx.restore()
    }

    /* =====================================================
       OCEAN DEPTH
       ===================================================== */

    const drawOceanDepth = () => {
      /*
       * Continuous underwater color.
       *
       * The color starts from the same family as the
       * foreground wave (#144368) so the transition
       * into the About section does not become bright.
       */

      const depth =
        smootherstep(
          0,
          1,
          clamp(
            (
              smoothScroll -
              0.06
            ) /
            0.94,
          ),
        )

      /*
       * Keep the upper ocean very close to the
       * foreground wave color, then deepen gradually.
       */

      const topColor =
        mixColor(
          '#144368',
          '#123C5A',
          depth,
        )

      const middleColor =
        mixColor(
          '#144368',
          '#0F334E',
          depth,
        )

      const bottomColor =
        mixColor(
          '#123C5A',
          '#071D33',
          depth,
        )

      const gradient =
        ctx.createLinearGradient(
          0,
          0,
          0,
          height,
        )

      gradient.addColorStop(
        0,
        topColor,
      )

      gradient.addColorStop(
        0.30,
        topColor,
      )

      gradient.addColorStop(
        0.55,
        middleColor,
      )

      gradient.addColorStop(
        0.78,
        middleColor,
      )

      gradient.addColorStop(
        1,
        bottomColor,
      )

      /*
       * Make the ocean take over earlier so the bright
       * sky underneath cannot wash the About section out.
       *
       * The fade is still smooth, but it finishes quickly.
       */

      const opacity =
        smootherstep(
          0.015,
          0.085,
          smoothScroll,
        )

      ctx.save()

      ctx.globalAlpha =
        opacity

      ctx.fillStyle =
        gradient

      ctx.fillRect(
        0,
        0,
        width,
        height,
      )

      ctx.restore()
    }

    /* =====================================================
       WAVES
       ===================================================== */

    const drawWave = (
      wave: WaveLayer,
      index: number,
    ) => {
      /*
       * Original surface position.
       */
      const surface =
        height * 0.365

      /* ===================================================
         MUCH FASTER SURFACE MOVEMENT
         =================================================== */

      /*
       * The larger this number is,
       * the faster the surface travels
       * upward during scroll.
       *
       * Previously: 2.20
       * Now:       4.00
       */

      const travel =
        height * 4.40

      /*
       * Background waves move slightly
       * slower than foreground waves.
       */

      const parallax =
        1 -
        index *
          0.09

      const diveOffset =
        smoothScroll *
        travel *
        parallax

      const base =
        surface +
        wave.offset -
        diveOffset

      /* ===================================================
         FAST SURFACE DISAPPEARANCE
         =================================================== */

      /*
       * Surface begins disappearing almost immediately
       * once the user starts diving.
       *
       * At approximately 0.10 scroll progress,
       * the surface is effectively gone.
       */

      const waveFade =
        1 -
        smootherstep(
          0.018,
          0.095,
          smoothScroll,
        )

      if (
        waveFade <= 0
      ) {
        return
      }

      /* =================================================
         BODY
         ================================================= */

      ctx.save()

      ctx.globalAlpha =
        waveFade

      ctx.beginPath()

      ctx.moveTo(
        0,
        height,
      )

      for (
        let x = 0;
        x <= width;
        x += 3
      ) {
        ctx.lineTo(
          x,
          waveY(
            x,
            base,
            wave,
          ),
        )
      }

      ctx.lineTo(
        width,
        height,
      )

      ctx.lineTo(
        0,
        height,
      )

      ctx.closePath()

      /* =================================================
         DARKEN WITH DEPTH
         ================================================= */

      const rgb =
        hexToRgb(
          wave.color,
        )

      const darkness =
        clamp(
          smoothScroll *
          0.42,
        )

      const r =
        rgb.r *
        (
          1 -
          darkness
        )

      const g =
        rgb.g *
        (
          1 -
          darkness
        )

      const b =
        rgb.b *
        (
          1 -
          darkness
        )

      ctx.fillStyle =
        `rgb(
          ${Math.round(r)},
          ${Math.round(g)},
          ${Math.round(b)}
        )`

      ctx.fill()

      /* =================================================
         REFLECTION
         ================================================= */

      const reflection =
        wave.reflection *
        (
          1 -
          smootherstep(
            0.01,
            0.11,
            smoothScroll,
          )
        )

      if (
        reflection > 0.01
      ) {
        ctx.save()

        ctx.globalCompositeOperation =
          'screen'

        const gradient =
          ctx.createLinearGradient(
            0,
            base - 20,
            0,
            base + 15,
          )

        gradient.addColorStop(
          0,
          'rgba(255,255,255,0)',
        )

        gradient.addColorStop(
          0.5,
          `rgba(
            190,
            235,
            255,
            ${reflection}
          )`,
        )

        gradient.addColorStop(
          1,
          'rgba(255,255,255,0)',
        )

        ctx.fillStyle =
          gradient

        ctx.beginPath()

        for (
          let x = 0;
          x <= width;
          x += 4
        ) {
          const y =
            waveY(
              x,
              base,
              wave,
            )

          if (
            x === 0
          ) {
            ctx.moveTo(
              x,
              y,
            )
          } else {
            ctx.lineTo(
              x,
              y,
            )
          }
        }

        for (
          let x = width;
          x >= 0;
          x -= 4
        ) {
          ctx.lineTo(
            x,
            waveY(
              x,
              base,
              wave,
            ) + 7,
          )
        }

        ctx.closePath()

        ctx.fill()

        ctx.restore()
      }

      /* =================================================
         CREST
         ================================================= */

      ctx.save()

      ctx.globalCompositeOperation =
        'screen'

      ctx.beginPath()

      for (
        let x = 0;
        x <= width;
        x += 3
      ) {
        const y =
          waveY(
            x,
            base,
            wave,
          )

        if (
          x === 0
        ) {
          ctx.moveTo(
            x,
            y,
          )
        } else {
          ctx.lineTo(
            x,
            y,
          )
        }
      }

      ctx.lineWidth =
        1.5

      ctx.strokeStyle =
        `rgba(
          174,
          220,
          245,
          ${
            0.18 *
            waveFade
          }
        )`

      ctx.stroke()

      ctx.restore()

      ctx.restore()
    }

    /* =====================================================
       UNDERWATER PARTICLES
       ===================================================== */

    /* =====================================================
   UNDERWATER PARTICLES
   ===================================================== */

const drawBubbles = () => {
  /*
   * Particles gradually appear as we move underwater.
   */

  const visibility =
    smootherstep(
      0.045,
      0.16,
      smoothScroll,
    )

  if (
    visibility <= 0
  ) {
    return
  }

  /*
   * Keep particles visible through most
   * of the underwater section.
   */

  const depthFade =
    1 -
    smootherstep(
      0.82,
      1,
      smoothScroll,
    )

  const particleVisibility =
    visibility *
    depthFade

  if (
    particleVisibility <= 0
  ) {
    return
  }

  ctx.save()

  ctx.globalCompositeOperation =
    'screen'

  /*
   * ===================================================
   * PARTICLE FIELD
   * ===================================================
   *
   * These are suspended particles rather than
   * continuously rising bubbles.
   */

  const particles = Array.from(
    { length: 105 },
    (_, index) => {
      const seed =
        index + 1

      return {
        x:
          (
            seed *
            0.61803398875
          ) % 1,

        y:
          (
            seed *
            0.754877666
          ) % 1,

        /*
         * Mostly tiny particles.
         */

        size:
          0.55 +
          (
            (seed * 17) % 9
          ) *
          0.18,

        /*
         * Very slow individual movement.
         */

        speedX:
          0.002 +
          (
            (seed * 13) % 7
          ) *
          0.0008,

        speedY:
          0.001 +
          (
            (seed * 19) % 6
          ) *
          0.00045,

        /*
         * Horizontal drift amplitude.
         */

        driftX:
          4 +
          (
            (seed * 7) % 10
          ) *
          0.75,

        /*
         * Vertical drift amplitude is deliberately
         * very small.
         */

        driftY:
          1.5 +
          (
            (seed * 23) % 7
          ) *
          0.40,

        phase:
          seed *
          1.731,

        phase2:
          seed *
          2.417,

        /*
         * Individual opacity.
         */

        opacity:
          0.15 +
          (
            (seed * 11) % 10
          ) *
          0.014,

        /*
         * Only a small percentage are larger.
         */

        large:
          index % 15 === 0,
      }
    },
  )

  particles.forEach(
    (
      particle,
      index,
    ) => {
      /*
       * =================================================
       * FLOATING MOTION
       * =================================================
       *
       * No constant upward velocity.
       *
       * Instead, particles slowly wander around
       * their original position.
       */

      const timeX =
        time *
        particle.speedX

      const timeY =
        time *
        particle.speedY

      /*
       * Primary horizontal wandering.
       */

     const currentX =
  Math.sin(
    time *
      0.018 +
      particle.phase,
  ) *
  particle.driftX

/*
 * Secondary current with a different period.
 *
 * This prevents all particles from following
 * the same simple loop.
 */
const currentX2 =
  Math.sin(
    time *
      0.011 +
      particle.phase2,
  ) *
  particle.driftX *
  0.60

/*
 * Very slow broad movement.
 *
 * This acts like a large underwater current
 * moving the whole particle field.
 */
const currentX3 =
  Math.sin(
    time *
      0.004 +
      particle.phase *
      0.37,
  ) *
  particle.driftX *
  0.75

/*
 * Main vertical floating movement.
 *
 * Still much smaller than horizontal movement.
 */
const currentY =
  Math.sin(
    time *
      0.014 +
      particle.phase2,
  ) *
  particle.driftY

/*
 * Secondary vertical movement.
 */
const currentY2 =
  Math.sin(
    time *
      0.008 +
      particle.phase,
  ) *
  particle.driftY *
  0.60

/*
 * Extremely slow vertical drift.
 *
 * Gives the feeling that the particle is
 * gradually being carried by water.
 */
const currentY3 =
  Math.sin(
    time *
      0.003 +
      particle.phase2 *
      0.43,
  ) *
  particle.driftY *
  0.80

/*
 * Small diagonal current.
 *
 * This keeps the trajectory from becoming
 * perfectly horizontal/vertical.
 */
const diagonal =
  Math.sin(
    time *
      0.006 +
      particle.phase *
      0.71,
  ) *
  2.8

/*
 * Final position.
 */

const x =
  particle.x *
    width +
  currentX +
  currentX2 +
  currentX3 +
  diagonal

const y =
  particle.y *
    height +
  currentY +
  currentY2 +
  currentY3 -
  diagonal *
  0.22

      const wrappedX =
        (
          x +
          width
        ) %
        width

      /*
       * Vertical position stays naturally
       * inside the scene.
       */

      const finalY =
        clamp(
          y,
          -20,
          height + 20,
        )

      /*
       * =================================================
       * DEPTH / FADE
       * =================================================
       */

      const localDepth =
        clamp(
          finalY /
          height,
        )

      const fadeTop =
        smootherstep(
          0,
          0.08,
          localDepth,
        )

      const fadeBottom =
        1 -
        smootherstep(
          0.88,
          1,
          localDepth,
        )

      /*
       * Slow brightness fluctuation.
       *
       * This gives life without looking like
       * blinking particles.
       */

      const pulse =
        0.88 +
        Math.sin(
          time *
          0.006 +
          particle.phase,
        ) *
        0.12

      const opacity =
        particleVisibility *
        particle.opacity *
        fadeTop *
        fadeBottom *
        pulse

      if (
        opacity <= 0.004
      ) {
        return
      }

      /*
       * =================================================
       * PARTICLE SIZE
       * =================================================
       */

      const radius =
        particle.size *
        (
          particle.large
            ? 2.0
            : 1
        )

      /*
       * Soft atmospheric glow.
       */

      const glowRadius =
        radius *
        (
          particle.large
            ? 5.0
            : 3.2
        )

      const glow =
        ctx.createRadialGradient(
          wrappedX,
          finalY,
          0,

          wrappedX,
          finalY,
          glowRadius,
        )

      glow.addColorStop(
        0,
        `rgba(
          215,
          245,
          255,
          ${
            opacity *
            (
              particle.large
                ? 0.45
                : 0.34
            )
          }
        )`,
      )

      glow.addColorStop(
        0.25,
        `rgba(
          170,
          225,
          248,
          ${
            opacity *
            0.14
          }
        )`,
      )

      glow.addColorStop(
        0.60,
        `rgba(
          115,
          195,
          225,
          ${
            opacity *
            0.045
          }
        )`,
      )

      glow.addColorStop(
        1,
        'rgba(0,0,0,0)',
      )

      ctx.fillStyle =
        glow

      ctx.beginPath()

      ctx.arc(
        wrappedX,
        finalY,
        glowRadius,
        0,
        Math.PI * 2,
      )

      ctx.fill()

      /*
       * =================================================
       * SOFT PARTICLE CORE
       * =================================================
       */

      const core =
        ctx.createRadialGradient(
          wrappedX -
            radius *
            0.20,
          finalY -
            radius *
            0.20,
          0,

          wrappedX,
          finalY,
          radius,
        )

      core.addColorStop(
        0,
        `rgba(
          245,
          255,
          255,
          ${
            opacity *
            (
              particle.large
                ? 0.85
                : 0.70
            )
          }
        )`,
      )

      core.addColorStop(
        0.30,
        `rgba(
          215,
          245,
          255,
          ${
            opacity *
            0.38
          }
        )`,
      )

      core.addColorStop(
        0.70,
        `rgba(
          160,
          220,
          245,
          ${
            opacity *
            0.12
          }
        )`,
      )

      core.addColorStop(
        1,
        'rgba(100,190,225,0)',
      )

      ctx.fillStyle =
        core

      ctx.beginPath()

      ctx.arc(
        wrappedX,
        finalY,
        radius,
        0,
        Math.PI * 2,
      )

      ctx.fill()

      /*
       * Only a very small number of large
       * particles receive a subtle highlight.
       */

      if (
        particle.large &&
        index % 4 === 0
      ) {
        const highlightRadius =
          radius *
          0.28

        const highlight =
          ctx.createRadialGradient(
            wrappedX -
              radius *
              0.32,
            finalY -
              radius *
              0.32,
            0,

            wrappedX -
              radius *
              0.32,
            finalY -
              radius *
              0.32,
            highlightRadius,
          )

        highlight.addColorStop(
          0,
          `rgba(
            255,
            255,
            255,
            ${opacity * 0.70}
          )`,
        )

        highlight.addColorStop(
          1,
          'rgba(255,255,255,0)',
        )

        ctx.fillStyle =
          highlight

        ctx.beginPath()

        ctx.arc(
          wrappedX -
            radius *
            0.32,
          finalY -
            radius *
            0.32,
          highlightRadius,
          0,
          Math.PI * 2,
        )

        ctx.fill()
      }
    },
  )

  ctx.restore()
}

    /* =====================================================
       DEEP VIGNETTE
       ===================================================== */

    const drawVignette = () => {
      const depth =
        smootherstep(
          0.28,
          0.80,
          smoothScroll,
        )

      if (
        depth <= 0
      ) {
        return
      }

      const gradient =
        ctx.createRadialGradient(
          width * 0.5,
          height * 0.18,
          height * 0.08,

          width * 0.5,
          height * 0.60,
          Math.max(
            width,
            height,
          ) * 0.9,
        )

      gradient.addColorStop(
        0,
        'rgba(0,0,0,0)',
      )

      gradient.addColorStop(
        1,
        `rgba(
          0,
          3,
          15,
          ${0.32 * depth}
        )`,
      )

      ctx.fillStyle =
        gradient

      ctx.fillRect(
        0,
        0,
        width,
        height,
      )
    }

    /* =====================================================
       RENDER LOOP
       ===================================================== */

    const render = () => {
      /*
       * Smooth scroll interpolation.
       */

      smoothScroll +=
        (
          scrollRef.current -
          smoothScroll
        ) *
        0.075

      /*
       * Wave animation.
       */

      time += 0.12

      /* =================================================
         1. SKY
         ================================================= */

      drawSky()

      /* =================================================
         2. CLOUDS
         ================================================= */

      const cloudOpacity =
        1 -
        smootherstep(
          0.00,
          0.13,
          smoothScroll,
        )

      if (
        cloudOpacity > 0
      ) {
        const movement =
          (
            time *
            7
          ) %
          (
            width +
            400
          )

        drawCloud(
          -130 +
            movement,
          height * 0.15,
          0.75,
          0.22 *
            cloudOpacity,
        )

        drawCloud(
          width *
              0.32 -
            movement *
              0.3,
          height * 0.23,
          0.50,
          0.15 *
            cloudOpacity,
        )

        drawCloud(
          width *
              0.78 +
            movement *
              0.18,
          height * 0.11,
          0.60,
          0.18 *
            cloudOpacity,
        )
      }

      /* =================================================
         3. OCEAN
         ================================================= */

      drawOceanDepth()

      /* =================================================
         4. WAVES
         ================================================= */

      for (
        let i =
          waves.length - 1;
        i >= 0;
        i--
      ) {
        drawWave(
          waves[i],
          i,
        )
      }

      /* =================================================
         5. BUBBLES
         ================================================= */

      drawBubbles()

      /* =================================================
         6. DEEP VIGNETTE
         ================================================= */

      drawVignette()

      animationFrame =
        requestAnimationFrame(
          render,
        )
    }

    /* =====================================================
       START
       ===================================================== */

    resize()

    window.addEventListener(
      'resize',
      resize,
    )

    render()

    /* =====================================================
       CLEANUP
       ===================================================== */

    return () => {
      cancelAnimationFrame(
        animationFrame,
      )

      window.removeEventListener(
        'resize',
        resize,
      )
    }
  }, [])

  return (
    <div
      className="background-root"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="water-canvas"
      />

      <style>{`
        .background-root {
          position: fixed;
          inset: 0;

          width: 100%;
          height: 100%;

          overflow: hidden;

          pointer-events: none;

          z-index: -10;
        }

        .water-canvas {
          display: block;

          width: 100%;
          height: 100%;
        }
      `}</style>
    </div>
  )
}