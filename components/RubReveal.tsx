'use client'

import { useEffect, useRef } from 'react'

type Props = {
  /** Photo that appears underneath when the page is rubbed. */
  photo: string
  heading?: string
  kicker?: string
  wish?: string
  className?: string
}

const PAPER = '#f3f1ec'
const BRUSH = 70

export default function RubReveal({
  photo,
  heading = 'Happy Birthday',
  kicker = '~  Wishing you a very  ~',
  wish = 'To the most beautiful soul, may your year ahead shine as brightly as your smile.',
  className = '',
}: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let lastWidth = 0
    let down = false
    let last: [number, number] | null = null

    const paintCover = () => {
      const dpr = window.devicePixelRatio || 1
      const { width: W, height: H } = section.getBoundingClientRect()
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = PAPER
      ctx.fillRect(0, 0, W, H)
      ctx.textAlign = 'center'

      ctx.fillStyle = '#b08a3e'
      ctx.font = 'italic 16px Georgia, serif'
      ctx.fillText(kicker, W / 2, H / 2 - Math.min(60, H * 0.1) - 26)

      ctx.fillStyle = '#1d1a16'
      ctx.font = `${Math.min(86, W * 0.13)}px Georgia, serif`
      ctx.fillText(heading, W / 2, H / 2 + 10)

      ctx.fillStyle = '#6b655b'
      ctx.font = 'italic 15px Georgia, serif'
      const maxW = Math.min(W * 0.8, 520)
      let line = ''
      let y = H / 2 + Math.min(62, H * 0.1) + 10
      for (const word of wish.split(' ')) {
        const test = line + word + ' '
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, W / 2, y)
          y += 22
          line = word + ' '
        } else {
          line = test
        }
      }
      ctx.fillText(line, W / 2, y)
    }

    const point = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }

    const erase = (a: [number, number], b: [number, number]) => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = BRUSH
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(a[0], a[1])
      ctx.lineTo(b[0], b[1])
      ctx.stroke()
    }

    const onDown = (e: PointerEvent) => {
      down = true
      canvas.setPointerCapture(e.pointerId)
      last = point(e)
      erase(last, last)
    }
    const onMove = (e: PointerEvent) => {
      const p = point(e)
      if (e.pointerType === 'mouse' || down) erase(last ?? p, p)
      last = p
    }
    const onUp = () => {
      down = false
      last = null
    }

    paintCover()
    lastWidth = section.clientWidth

    // Repaint only when the width changes (ignores mobile address-bar height jitter)
    const ro = new ResizeObserver(() => {
      if (section.clientWidth !== lastWidth) {
        lastWidth = section.clientWidth
        paintCover()
      }
    })
    ro.observe(section)

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerleave', () => (last = null))

    return () => {
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
    }
  }, [heading, kicker, wish])

  return (
    <section
      ref={sectionRef}
      aria-label="Rub the page to reveal a photo"
      className={`relative h-[min(100svh,720px)] min-h-[520px] overflow-hidden bg-[#f3f1ec] ${className}`}
    >
      <p className="sr-only">
        {heading}. {wish}
      </p>

      <div
        className="absolute left-1/2 top-1/2 aspect-[0.78] w-[min(60vw,340px)] -translate-x-1/2 -translate-y-1/2 bg-cover bg-center"
        style={{
          backgroundImage: `url("${photo}")`,
          WebkitMaskImage: 'radial-gradient(closest-side,#000 55%,transparent 100%)',
          maskImage: 'radial-gradient(closest-side,#000 55%,transparent 100%)',
        }}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
        aria-hidden="true"
      />

      <p className="pointer-events-none absolute inset-x-0 bottom-[5%] text-center text-[11px] tracking-[0.2em] text-neutral-500 uppercase">
        Rub the page to reveal
      </p>
    </section>
  )
}
