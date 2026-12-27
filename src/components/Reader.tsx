'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Text, Word } from '@/data/texts'
import { loadSaved, toggleSaved } from '@/lib/progress'

const bare = (s: string) => s.replace(/[་།\s]+$/g, '')

/** Tibetan text where each word opens its gloss. Help starts hidden, so advanced students meet the text first. */
export default function Reader({ text, lines = text.lines, compact }: { text: Text; lines?: Text['lines']; compact?: boolean }) {
  const [pick, setPick] = useState<[number, number] | null>(null)
  const [sounds, setSounds] = useState(text.level === 'intermediate')
  const [english, setEnglish] = useState(false)
  const [saved, setSaved] = useState<string[]>([])
  useEffect(() => setSaved(loadSaved().map(c => c.id)), [])

  const word: Word | null = pick ? lines[pick[0]].words[pick[1]] : null
  const id = word ? `saved-${text.id}-${bare(word[0])}` : ''
  const save = () => word && setSaved(toggleSaved({ id, bo: bare(word[0]), sound: word[1], meaning: word[2] }).map(c => c.id))

  return (
    <div className={`reader ${compact ? 'compact' : ''}`}>
      <div className="row reader-tools">
        <button type="button" className="chip" aria-pressed={sounds} onClick={() => setSounds(!sounds)}>Pronunciation</button>
        <button type="button" className="chip" aria-pressed={english} onClick={() => setEnglish(!english)}>Translation</button>
      </div>
      <div className="reader-text">
        {lines.map((l, i) => (
          <div key={i} className="reader-line">
            <p>
              {l.words.map((w, j) => (
                <button key={j} type="button" aria-pressed={pick?.[0] === i && pick[1] === j}
                  onClick={() => setPick(pick?.[0] === i && pick[1] === j ? null : [i, j])}>
                  <span className="bo" lang="bo">{w[0]}</span>{sounds && <small>{w[1]}</small>}
                </button>
              ))}
            </p>
            {english && <p className="reader-en">{l.en}</p>}
          </div>
        ))}
      </div>
      <div className={`gloss ${word ? 'on' : ''}`} aria-live="polite">
        {word ? (
          <>
            <span className="bo" lang="bo">{bare(word[0])}</span>
            <p><b>{word[1]}</b><br />{word[2]}</p>
            <button type="button" className="btn small" onClick={save}>{saved.includes(id) ? 'Remove from review' : 'Save for review'}</button>
          </>
        ) : <p>Tap any word for its meaning.</p>}
      </div>
      {!compact && saved.length > 0 && <p className="fine">Saved words are waiting in <Link href="/practice?deck=saved">Practice</Link>.</p>}
    </div>
  )
}
