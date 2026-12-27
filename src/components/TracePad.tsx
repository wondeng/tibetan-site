'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

const S = 480 // drawing resolution
const PEN = 30

/** Trace over a faint letter. The score compares your ink with the printed shape, not stroke order. */
export default function TracePad({ glyph }: { glyph: string }) {
  const guide = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement>(null)
  const last = useRef<[number, number] | null>(null)
  const [msg, setMsg] = useState('Trace the letter with your finger or mouse.')
  const [used, setUsed] = useState(false)

  useEffect(() => {
    let live = true
    const font = getComputedStyle(document.documentElement).getPropertyValue('--font-bo') || 'serif'
    const face = `500 300px ${font}`
    document.fonts.load(face, glyph).catch(() => {}).then(() => {
      const g = guide.current?.getContext('2d')
      if (!live || !g) return
      g.clearRect(0, 0, S, S)
      g.font = face
      const m = g.measureText(glyph)
      const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const k = Math.min(1.6, (S * 0.74) / Math.max(w, h))
      g.save()
      g.translate(S / 2, S / 2)
      g.scale(k, k)
      g.fillStyle = '#d9d2d4'
      g.fillText(glyph, m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2)
      g.restore()
    })
    return () => { live = false }
  }, [glyph])

  const point = (e: React.PointerEvent): [number, number] => {
    const r = ink.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S]
  }
  const stroke = (a: [number, number], b: [number, number]) => {
    const g = ink.current!.getContext('2d')!
    g.strokeStyle = '#7a1f35'
    g.lineWidth = PEN
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(...a)
    g.lineTo(b[0] + 0.01, b[1])
    g.stroke()
  }

  const score = useCallback(() => {
    const a = guide.current!.getContext('2d')!.getImageData(0, 0, S, S).data
    const b = ink.current!.getContext('2d')!.getImageData(0, 0, S, S).data
    const near = PEN * 0.55
    const isGlyph = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S && a[(y * S + x) * 4 + 3] > 100
    let shape = 0, hit = 0, drawn = 0, stray = 0
    for (let y = 0; y < S; y += 4) for (let x = 0; x < S; x += 4) {
      const g = isGlyph(x, y), d = b[(y * S + x) * 4 + 3] > 100
      if (g) { shape++; if (d) hit++ }
      if (d) {
        drawn++
        let close = g
        for (let t = 0; t < 8 && !close; t++) close = isGlyph(Math.round(x + near * Math.cos(t * 0.785)), Math.round(y + near * Math.sin(t * 0.785)))
        if (!close) stray++
      }
    }
    const cover = shape ? hit / shape : 0
    const wild = drawn ? stray / drawn : 0
    if (wild > 0.25) setMsg('Some strokes left the letter. Clear it and try to stay on the shape.')
    else if (cover > 0.82) setMsg('Well traced. Clear it and try again from memory, or go on.')
    else setMsg(`${Math.round(cover * 100)}% of the letter covered. Keep going.`)
  }, [])

  const clear = () => {
    ink.current!.getContext('2d')!.clearRect(0, 0, S, S)
    setUsed(false)
    setMsg('Trace the letter with your finger or mouse.')
  }
  const end = () => { if (last.current) { last.current = null; score() } }

  return (
    <div className="trace">
      <div className="pad">
        <canvas ref={guide} width={S} height={S} aria-hidden="true" />
        <canvas
          ref={ink} width={S} height={S} role="img" aria-label={`Tracing area for the letter ${glyph}`}
          onPointerDown={e => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const p = point(e); last.current = p; stroke(p, p); setUsed(true) }}
          onPointerMove={e => { if (!last.current) return; const p = point(e); stroke(last.current, p); last.current = p }}
          onPointerUp={end} onPointerCancel={end}
        />
      </div>
      <div className="trace-foot"><p role="status">{msg}</p><button type="button" className="btn small" onClick={clear} disabled={!used}>Clear</button></div>
    </div>
  )
}
