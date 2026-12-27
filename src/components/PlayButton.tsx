'use client'
import { useRef, useState } from 'react'

/** Renders nothing until a recording exists for this item. */
export default function PlayButton({ src, label = 'Listen' }: { src?: string; label?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  if (!src) return null
  const play = () => {
    audio.current?.pause()
    const a = new Audio(src)
    audio.current = a
    a.onended = a.onerror = () => setPlaying(false)
    setPlaying(true)
    a.play().catch(() => setPlaying(false))
  }
  return (
    <button type="button" className="btn play" onClick={play} aria-pressed={playing}>
      <svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M0 0l12 7-12 7z" fill="currentColor" /></svg>{label}
    </button>
  )
}
