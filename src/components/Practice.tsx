'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, Deck, DECKS, deckById } from '@/data/decks'
import { CHANGED, grade, isDue, isKnown, load, loadSaved, Progress } from '@/lib/progress'
import { LEVELS, useSession } from '@/lib/session'
import type { Level } from '@/lib/supabase'
import PlayButton from './PlayButton'

const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

const savedDeck = (cards: Card[]): Deck => ({ id: 'saved', levels: [], title: 'Saved words', about: 'Words you saved while reading', color: 'f-white', ask: 'meaning', cards })

export function Decks({ level, withSaved }: { level: Level; withSaved?: boolean }) {
  const [progress, setProgress] = useState<Progress>({})
  const [saved, setSaved] = useState<Card[]>([])
  useEffect(() => { setProgress(load()); setSaved(loadSaved()) }, [])
  const list = DECKS.filter(d => d.levels.includes(level))
  if (withSaved && saved.length) list.unshift(savedDeck(saved))
  return (
    <div className="decks">
      {list.map(d => {
        const known = d.cards.filter(c => isKnown(progress, c.id)).length
        return (
          <Link key={d.id} href={`/practice?deck=${d.id}`} className={`deck ${d.color}`}>
            <span className="bo" lang="bo">{d.cards[0].bo.split('་').slice(0, 2).join('་')}</span>
            <h3>{d.title}</h3>
            <p>{d.about}</p>
            <p className="count">{known ? `${known} of ${d.cards.length} learned` : `${d.cards.length} ${d.cards.length === 1 ? 'card' : 'cards'}`}</p>
          </Link>
        )
      })}
    </div>
  )
}

type Audio = Record<string, string>
type Session = { mode: 'cards' | 'quiz'; cards: Card[]; n: number }

export default function Practice({ audio }: { audio: Audio }) {
  const wanted = useSearchParams().get('deck')
  const { level } = useSession()
  const [saved, setSaved] = useState<Card[]>([])
  const deck = wanted === 'saved' ? savedDeck(saved) : deckById(wanted)
  const [progress, setProgress] = useState<Progress>({})
  const [session, setSession] = useState<Session | null>(null)
  useEffect(() => {
    const read = () => { setProgress(load()); setSaved(loadSaved()) }
    read()
    window.addEventListener(CHANGED, read)
    return () => window.removeEventListener(CHANGED, read)
  }, [])
  useEffect(() => setSession(null), [deck?.id])

  const mark = (id: string, right: boolean) => setProgress(grade(id, right))

  if (!deck) {
    return (
      <>
        <h1>Practice</h1>
        <p className="lede">Pick a set. Cards you know come back days later; ones you miss come back sooner.</p>
        <Decks level={level!} withSaved />
        {LEVELS.filter(l => l.id !== level).map(l => (
          <details key={l.id} className="other"><summary><h2>{l.id === 'elementary' ? 'Beginner' : l.name} sets</h2></summary><Decks level={l.id} /></details>
        ))}
        <section className="spaced two">
          <div><h2>Oral evaluation</h2><p>A mid-semester pronunciation and conversation assessment with Professor Sonam, by appointment.</p></div>
          <div><h2>Placement</h2><p>Students with prior Tibetan study can contact Professor Sonam to find the right level.</p></div>
        </section>
      </>
    )
  }

  const due = deck.cards.filter(c => isDue(progress, c.id))
  const start = (mode: Session['mode'], cards: Card[]) => setSession({ mode, cards: shuffle(cards), n: Date.now() })

  return (
    <>
      <p><Link href="/practice">All practice sets</Link></p>
      <h1>{deck.title}</h1>
      {!session ? (
        <>
          <p className="lede">{deck.about}. {due.length ? `${due.length} ${due.length === 1 ? 'card is' : 'cards are'} ready to review.` : 'You’re up to date. Come back later, or practice anyway.'}</p>
          <div className="row">
            <button type="button" className="btn primary" disabled={!deck.cards.length} onClick={() => start('cards', due.length ? due : deck.cards)}>Study flashcards</button>
            {deck.cards.length > 3 && <button type="button" className="btn" onClick={() => start('quiz', shuffle(deck.cards).slice(0, 10))}>Take a quiz</button>}
          </div>
          <ul className="wordlist">
            {deck.cards.map(c => (
              <li key={c.id}><span className="bo" lang="bo">{c.bo}</span><b>{c.sound}</b><span>{c.meaning}</span><PlayButton src={audio[c.id]} /></li>
            ))}
          </ul>
        </>
      ) : session.mode === 'cards' ? (
        <Flashcards key={session.n} cards={session.cards} audio={audio} mark={mark} done={() => setSession(null)} />
      ) : (
        <Quiz key={session.n} deck={deck} cards={session.cards} audio={audio} mark={mark}
          again={c => start('quiz', c)} done={() => setSession(null)} />
      )}
    </>
  )
}

function Bar({ at, of }: { at: number; of: number }) {
  return <div className="bar" role="progressbar" aria-label="Progress" aria-valuenow={at} aria-valuemin={0} aria-valuemax={of}><i style={{ width: `${(at / of) * 100}%` }} /></div>
}

function Flashcards({ cards, audio, mark, done }: { cards: Card[]; audio: Audio; mark: (id: string, r: boolean) => void; done: () => void }) {
  const [queue, setQueue] = useState(cards)
  const [open, setOpen] = useState(false)
  const [missed, setMissed] = useState<string[]>([])
  const c = queue[0]

  if (!c) return <div className="panel finish"><h2>Set complete</h2><p>You went through {cards.length} {cards.length === 1 ? 'card' : 'cards'}.</p><button type="button" className="btn primary" onClick={done}>Done</button></div>

  const answer = (right: boolean) => {
    // A missed card returns this session; seeing it again doesn't count as remembering it.
    if (!right) { mark(c.id, false); setMissed(m => [...m, c.id]) }
    else if (!missed.includes(c.id)) mark(c.id, true)
    setQueue(q => (right ? q.slice(1) : [...q.slice(1), c]))
    setOpen(false)
  }

  return (
    <div className="session">
      <Bar at={cards.length - queue.length} of={cards.length} />
      <div className="panel flash">
        <span className="bo big" lang="bo">{c.bo}</span>
        {open && <p aria-live="polite"><b>{c.sound}</b><br />{c.meaning}</p>}
        <PlayButton src={audio[c.id]} />
      </div>
      {open ? (
        <div className="row center">
          <button type="button" className="btn" onClick={() => answer(false)}>Didn’t know it</button>
          <button type="button" className="btn primary" onClick={() => answer(true)}>Knew it</button>
        </div>
      ) : (
        <div className="row center"><button type="button" className="btn primary" onClick={() => setOpen(true)}>Show answer</button></div>
      )}
      <button type="button" className="btn quiet" onClick={done}>End session</button>
    </div>
  )
}

function Quiz({ deck, cards, audio, mark, again, done }: {
  deck: Deck; cards: Card[]; audio: Audio; mark: (id: string, r: boolean) => void; again: (c: Card[]) => void; done: () => void
}) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [missed, setMissed] = useState<Card[]>([])
  const text = (c: Card) => c[deck.ask]

  // Odd questions flip direction: read the script, then find the script.
  // Fixed for the session: grading a card re-renders the parent, and answers must not jump around.
  const [options] = useState(() => cards.map(c =>
    shuffle([c, ...shuffle(deck.cards.filter(x => x.id !== c.id && text(x) !== text(c) && x.bo !== c.bo)).slice(0, 3)])
  ))

  if (i >= cards.length) {
    const right = cards.length - missed.length
    return (
      <div className="panel finish">
        <h2>{right} of {cards.length} right</h2>
        <p>{missed.length ? 'These are worth another look:' : 'No mistakes. These cards will come back in a few days.'}</p>
        {missed.length > 0 && <ul className="wordlist">{missed.map(c => <li key={c.id}><span className="bo" lang="bo">{c.bo}</span><b>{c.sound}</b><span>{c.meaning}</span></li>)}</ul>}
        <div className="row">
          {missed.length > 0 && <button type="button" className="btn primary" onClick={() => again(missed)}>Retry these</button>}
          <button type="button" className={`btn ${missed.length ? '' : 'primary'}`} onClick={done}>Done</button>
        </div>
      </div>
    )
  }

  const c = cards[i]
  const reverse = i % 2 === 1
  const pick = (o: Card) => {
    if (picked) return
    setPicked(o.id)
    mark(c.id, o.id === c.id)
    if (o.id !== c.id) setMissed(m => [...m, c])
  }

  return (
    <div className="session">
      <Bar at={i} of={cards.length} />
      <div className="panel flash">
        {reverse ? <span className="ask">Which one is “{text(c)}”?</span> : <span className="bo big" lang="bo">{c.bo}</span>}
        {(!reverse || picked) && <PlayButton src={audio[c.id]} />}
      </div>
      <div className="answers">
        {options[i].map(o => (
          <button key={o.id} type="button" onClick={() => pick(o)} aria-disabled={!!picked}
            className={`answer ${picked && o.id === c.id ? 'right' : picked === o.id ? 'wrong' : ''}`}>
            {reverse ? <span className="bo" lang="bo">{o.bo}</span> : text(o)}
          </button>
        ))}
      </div>
      <div className="verdict" role="status">
        {picked && <><p><b>{picked === c.id ? 'Right.' : 'Not quite.'}</b> <span className="bo" lang="bo">{c.bo}</span> {c.sound}: {c.meaning}</p>
          <button type="button" className="btn primary" autoFocus onClick={() => { setPicked(null); setI(i + 1) }}>{i + 1 === cards.length ? 'See score' : 'Next'}</button></>}
      </div>
    </div>
  )
}
