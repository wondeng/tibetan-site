'use client'
import { useState } from 'react'
import { EMPTY, SLOTS, WORDS, Parts, Slot, isValid, meaningOf, needsAchung, read, setPart, spell } from '@/data/syllable'

const show = (slot: Slot, c: string) =>
  slot === 'sub' ? '◌' + String.fromCharCode(c.charCodeAt(0) + 0x50) : slot === 'vowel' ? '◌' + c : c

export default function SyllableBuilder() {
  const [p, setP] = useState<Parts>(WORDS[0].parts)
  const word = spell(p)
  const r = read(p)
  const meaning = meaningOf(word)

  return (
    <div className="builder">
      <section className="panel result" aria-live="polite">
        <div className="bo huge" lang="bo">{word}</div>
        <p className="reading"><b>{r.sound}</b> <span>{r.tone} tone{meaning ? `, “${meaning}”` : ''}</span></p>
        <ol className="notes">
          {r.notes.map((n, i) => <li key={i}><span className="bo" lang="bo">{n.part}</span><span>{n.text}</span></li>)}
        </ol>
        <p className="fine">Approximate Lhasa pronunciation. Not every allowed combination is a real word.</p>
      </section>

      <div className="controls">
        <div className="chips" role="group" aria-label="Load a real word">
          {WORDS.map(w => (
            <button key={spell(w.parts)} type="button" className="chip" aria-pressed={spell(w.parts) === word} onClick={() => setP(w.parts)}>
              <span className="bo" lang="bo">{spell(w.parts)}</span> {w.meaning.split(',')[0]}
            </button>
          ))}
        </div>
        {SLOTS.map(({ slot, label, options }) => (
          <fieldset key={slot}>
            <legend>{label}</legend>
            <div className="keys">
              {slot !== 'root' && (
                <button type="button" className="key none" aria-pressed={!p[slot]} onClick={() => setP(setPart(p, slot, ''))}>None</button>
              )}
              {options.map(o => {
                const next = setPart(p, slot, o)
                return (
                  <button key={o} type="button" className="key bo" lang="bo" aria-pressed={p[slot] === o}
                    disabled={!isValid(next)} onClick={() => setP(next)}>{show(slot, o)}</button>
                )
              })}
            </div>
            {slot === 'suffix' && needsAchung(p) && <p className="fine">Spelling adds འ here automatically.</p>}
          </fieldset>
        ))}
        <button type="button" className="btn" onClick={() => setP(EMPTY)}>Start over</button>
      </div>
    </div>
  )
}
