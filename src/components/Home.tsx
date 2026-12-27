'use client'
import Link from 'next/link'
import { ReactNode } from 'react'
import { LETTERS, rowClass } from '@/data/letters'
import { textById } from '@/data/texts'
import { useSession } from '@/lib/session'
import type { Level } from '@/lib/supabase'
import Anatomy from './Anatomy'
import { Decks } from './Practice'
import { ParticleDrill, StemDrill } from './Grammar'
import Reader from './Reader'
import ReadingList from './ReadingList'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="wrap section"><h2>{title}</h2>{children}</section>
)

const COURSE: Record<Level, [string, string]> = {
  elementary: ['Elementary Tibetan', 'Script, phonology, basic grammar, and everyday vocabulary. No prior knowledge required.'],
  intermediate: ['Intermediate Tibetan', 'Expanding grammar, reading short texts, and building conversational fluency.'],
  advanced: ['Advanced Tibetan', 'Classical and modern literary texts, philosophical vocabulary, and independent reading.'],
}

export default function Home() {
  const level = useSession().level!
  const [title, about] = COURSE[level]
  return (
    <>
      {level === 'elementary' && <Beginner />}
      {level === 'intermediate' && <Intermediate />}
      {level === 'advanced' && <Advanced />}
      <section className="maroon"><div className="wrap section course">
        <div><h2>{title}</h2><p>{about}</p></div>
        <Link className="btn" href={`/${level}`}>See the lessons</Link>
      </div></section>
      <section className="wrap section prof">
        <h2>Taught by Professor Sonam</h2>
        <div className="prose">
          <p>Professor Sonam teaches Tibetan language at Columbia University, guiding students through written and spoken Tibetan from the Tibetan script and basic vocabulary through advanced literary and philosophical texts.</p>
          <p>The courses emphasize both conversational fluency and engagement with classical Tibetan literature.</p>
        </div>
      </section>
    </>
  )
}

function Beginner() {
  return (
    <>
      <section className="hero wrap">
        <h1>Learn to read Tibetan, one letter at a time.</h1>
        <div className="hero-side">
          <p>Thirty letters, four vowels, and a clear set of rules for stacking them.</p>
          <div className="row">
            <Link className="btn primary" href="/alphabet">Start with the first letter</Link>
            <Link className="btn" href="/practice">Go to practice</Link>
          </div>
        </div>
      </section>
      <Section title="The whole alphabet fits on a string of flags">
        <div className="letter-strip">
          {LETTERS.map((l, i) => (
            <Link key={l.id} href={`/alphabet#${l.id}`} className={`tile ${rowClass(i)}`} aria-label={`${l.wylie}, open in the alphabet trainer`}>
              <span className="bo" lang="bo">{l.bo}</span><small>{l.wylie}</small>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Every syllable has a root. The rest gathers around it."><Anatomy /></Section>
    </>
  )
}

function Intermediate() {
  return (
    <>
      <section className="hero wrap">
        <h1>You know the letters. Now read whole pages.</h1>
        <div className="hero-side">
          <p>Short texts with help when you want it, and the particles that hold a sentence together.</p>
          <div className="row">
            <Link className="btn primary" href="/read">Choose a text</Link>
            <Link className="btn" href="/grammar">Practice particles</Link>
          </div>
        </div>
      </section>
      <Section title="Try this: at the teahouse"><Reader text={textById('teahouse')!} compact /></Section>
      <Section title="Which particle comes next?"><ParticleDrill /></Section>
      <Section title="Words worth knowing"><Decks level="intermediate" /></Section>
    </>
  )
}

function Advanced() {
  const song = textById('snow-mountain')!
  return (
    <>
      <section className="wrap hero verse">
        <div>
          <h1>{song.title}</h1>
          <p>Gendün Drup, the First Dalai Lama</p>
          <Link className="btn primary" href={`/read/${song.id}`}>Read on</Link>
        </div>
        <Reader text={song} lines={song.lines.slice(0, 4)} compact />
      </section>
      <Section title="More to read"><ReadingList skip={song.id} /></Section>
      <Section title="Four stems, one verb"><StemDrill /></Section>
      <Section title="The vocabulary of the texts"><Decks level="advanced" /></Section>
    </>
  )
}
