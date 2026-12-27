'use client'
import Link from 'next/link'
import { useState } from 'react'
import { WORDS, SLOTS, spell, read, Slot } from '@/data/syllable'

const ORDER: Slot[] = ['prefix', 'top', 'root', 'sub', 'vowel', 'suffix', 'suffix2']
const SHOW = [0, 5, 3, 1, 10]

export default function Anatomy() {
  const [i, setI] = useState(0)
  const { parts, meaning } = WORDS[i]
  const r = read(parts)
  return (
    <div className="anatomy">
      <div className="anatomy-word">
        <div className="bo huge" lang="bo">{spell(parts)}</div>
        <p><b>{r.sound}</b> means “{meaning}”</p>
      </div>
      <div>
        <ul className="pieces">
          {ORDER.filter(s => parts[s]).map(s => (
            <li key={s} className={s === 'root' ? 'root' : ''}>
              <span className="bo" lang="bo">{s === 'sub' ? '◌' + String.fromCharCode(parts.sub.charCodeAt(0) + 0x50) : s === 'vowel' ? '◌' + parts.vowel : parts[s]}</span>
              <span>{SLOTS.find(x => x.slot === s)!.label}</span>
            </li>
          ))}
        </ul>
        <div className="chips" role="group" aria-label="Choose a word">
          {SHOW.map(n => (
            <button key={n} type="button" className="chip" aria-pressed={n === i} onClick={() => setI(n)}>
              <span className="bo" lang="bo">{spell(WORDS[n].parts)}</span> {WORDS[n].meaning.split(',')[0]}
            </button>
          ))}
        </div>
        <Link className="btn primary" href="/syllables">Build your own</Link>
      </div>
    </div>
  )
}
