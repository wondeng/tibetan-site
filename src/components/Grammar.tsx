'use client'
import { useEffect, useState } from 'react'
import { attach, NOUNS, PARTICLES, STEMS, TENSES, VERBS } from '@/data/grammar'
import { useSession } from '@/lib/session'

const any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const mix = <T,>(a: T[]) => [...a].map(x => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map(x => x[1])

function Score({ right, total }: { right: number; total: number }) {
  return <p className="count">{total ? `${right} of ${total} right` : 'Pick the form that fits.'}</p>
}

export function ParticleDrill({ table = true }: { table?: boolean }) {
  const { level } = useSession()
  const sets = PARTICLES.filter(p => level === 'advanced' || !p.advanced)
  const [setId, setSetId] = useState('genitive')
  const set = sets.find(s => s.id === setId) ?? sets[0]
  const words = (set.verbs ? VERBS : NOUNS).filter(w => set.rules.some(r => r.ends.includes(w[1])))
  const [word, setWord] = useState(words[0])
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })

  const choose = (id: string) => {
    const s = sets.find(x => x.id === id)!
    setSetId(id)
    setPicked(null)
    setScore({ right: 0, total: 0 })
    setWord(any((s.verbs ? VERBS : NOUNS).filter(w => s.rules.some(r => r.ends.includes(w[1])))))
  }
  const rule = set.rules.find(r => r.ends.includes(word[1])) ?? set.rules[0]
  const pick = (f: string) => {
    if (picked) return
    setPicked(f)
    setScore(s => ({ right: s.right + Number(f === rule.form), total: s.total + 1 }))
  }
  const next = () => { setPicked(null); setWord(any(words.filter(w => w !== word))) }

  return (
    <div className="drill">
      <div className="chips" role="group" aria-label="Particle">
        {sets.map(s => <button key={s.id} type="button" className="chip" aria-pressed={s.id === set.id} onClick={() => choose(s.id)}>{s.name}</button>)}
      </div>
      <div className={table ? 'drill-body' : ''}>
        <section className="panel">
          <p>{set.use}</p>
          <p className="drill-word"><span className="bo" lang="bo">{picked ? attach(word[0], word[1], rule.form) : word[0]}{!picked && <i>་?</i>}</span><span>{word[2]}</span></p>
          <div className="keys forms">
            {set.rules.map(r => (
              <button key={r.form} type="button" lang="bo" aria-disabled={!!picked} onClick={() => pick(r.form)}
                className={`answer bo ${picked && r.form === rule.form ? 'right' : picked === r.form ? 'wrong' : ''}`}>{r.form}</button>
            ))}
          </div>
          <div className="verdict" role="status">
            {picked ? <><p><b>{picked === rule.form ? 'Right.' : 'Not quite.'}</b> After <span className="rule">{rule.after}</span>, use <span className="bo" lang="bo">{rule.form}</span>.</p>
              <button type="button" className="btn primary" onClick={next}>Next</button></> : <Score {...score} />}
          </div>
          {picked && <Score {...score} />}
        </section>
        {table && (
          <table>
            <caption>{set.name} <span className="bo" lang="bo">{set.bo}</span></caption>
            <thead><tr><th>After</th><th>Use</th><th>Example</th></tr></thead>
            <tbody>{set.rules.map(r => <tr key={r.form}><td>{r.after}</td><td className="bo" lang="bo">{r.form}</td><td className="bo" lang="bo">{r.example}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  )
}

type Q = { verb: number; tense: number; options: string[] }
const ask = (verb: number, tense: number): Q => ({ verb, tense, options: Array.from(new Set(STEMS[verb].forms)) })

export function StemDrill({ table = true }: { table?: boolean }) {
  const [q, setQ] = useState<Q>(() => ask(0, 1))
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  useEffect(() => setQ(x => ({ ...x, options: mix(x.options) })), [])
  const verb = STEMS[q.verb], answer = verb.forms[q.tense]

  const pick = (f: string) => {
    if (picked) return
    setPicked(f)
    setScore(s => ({ right: s.right + Number(f === answer), total: s.total + 1 }))
  }
  const next = () => {
    const n = ask(any(STEMS.map((_, i) => i).filter(i => i !== q.verb)), Math.floor(Math.random() * 4))
    setPicked(null)
    setQ({ ...n, options: mix(n.options) })
  }
  return (
    <div className={`drill ${table ? 'drill-body' : ''}`}>
      <section className="panel">
        <p className="drill-word"><span className="ask">Which is the {TENSES[q.tense]} stem?</span><span>{verb.meaning}</span></p>
        <div className="keys forms">
          {q.options.map(f => (
            <button key={f} type="button" lang="bo" aria-disabled={!!picked} onClick={() => pick(f)}
              className={`answer bo ${picked && f === answer ? 'right' : picked === f ? 'wrong' : ''}`}>{f}</button>
          ))}
        </div>
        <div className="verdict" role="status">
          {picked ? <><p><b>{picked === answer ? 'Right.' : 'Not quite.'}</b> <span className="bo" lang="bo">{verb.forms.join('  ')}</span></p>
            <button type="button" className="btn primary" onClick={next}>Next</button></> : <Score {...score} />}
        </div>
        {picked && <Score {...score} />}
      </section>
      {table && (
        <details className="stems"><summary><h3>See all the stems</h3></summary>
          <div className="scroll"><table>
            <thead><tr><th>Meaning</th>{TENSES.map(t => <th key={t}>{t[0].toUpperCase() + t.slice(1)}</th>)}</tr></thead>
            <tbody>{STEMS.map(s => <tr key={s.meaning}><td style={{ fontSize: 17 }}>{s.meaning}</td>{s.forms.map((f, i) => <td key={i} className="bo" lang="bo">{f}</td>)}</tr>)}</tbody>
          </table></div>
        </details>
      )}
    </div>
  )
}
