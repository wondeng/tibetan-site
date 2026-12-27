'use client'
import { useEffect, useRef, useState } from 'react'
import { LETTERS, VOWELS, rowClass } from '@/data/letters'
import PlayButton from './PlayButton'
import TracePad from './TracePad'

export default function AlphabetTrainer({ audio }: { audio: Record<string, string> }) {
  const [i, setI] = useState(0)
  const l = LETTERS[i]
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    const fromHash = () => {
      const n = LETTERS.findIndex(x => x.id === location.hash.slice(1))
      if (n >= 0) setI(n)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  const go = (n: number) => {
    setI(n)
    history.replaceState(null, '', '#' + LETTERS[n].id)
  }

  return (
    <>
      <div className="trainer">
        <div className="letter-grid">
          {LETTERS.map((x, n) => (
            <button key={x.id} type="button" className={`tile ${rowClass(n)}`} aria-pressed={n === i} onClick={() => { go(n); if (panel.current!.getBoundingClientRect().top < 0) panel.current!.scrollIntoView() }}>
              <span className="bo" lang="bo">{x.bo}</span><small>{x.wylie}</small>
            </button>
          ))}
        </div>
        <section ref={panel} className="panel detail" aria-live="polite">
          <TracePad key={l.id} glyph={l.bo} />
          <div className="detail-text">
            <h2>{l.wylie} <small>{l.tone} tone</small></h2>
            <p>{l.hint}.</p>
            <p className="example"><span className="bo" lang="bo">{l.word}</span><span><b>{l.wordSound}</b><br />{l.wordMeaning}</span></p>
            <div className="row">
              <PlayButton src={audio[l.id]} label="Hear the letter" />
              <PlayButton src={audio[`word-${l.id}`]} label="Hear the word" />
              <button type="button" className="btn" disabled={i === 0} onClick={() => go(i - 1)}>Previous</button>
              <button type="button" className="btn primary" disabled={i === 29} onClick={() => go(i + 1)}>Next letter</button>
            </div>
          </div>
        </section>
      </div>

      <h2 className="spaced">Four vowel signs</h2>
      <p className="lede">A letter with no sign already carries the vowel “a”. These change it.</p>
      <div className="vowels">
        {VOWELS.map(v => (
          <div key={v.id} className="panel">
            <span className="bo" lang="bo">{v.bo}</span>
            <div><b>{v.wylie}</b><p>{v.name}, {v.hint}</p><PlayButton src={audio[v.id]} /></div>
          </div>
        ))}
      </div>
    </>
  )
}
