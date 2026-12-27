'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { deckById } from '@/data/decks'
import { getLessons, Lesson, Level, Semester } from '@/lib/supabase'

const youTubeId = (url: string) => url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1]
const safe = (url?: string | null) => (url && /^https?:\/\//i.test(url) ? url : undefined)

export default function CoursePage({ level, title, subtitle }: { level: Level; title: string; subtitle: string }) {
  const [semester, setSemester] = useState<Semester>('fall')
  const [data, setData] = useState<{ lessons: Lesson[]; sample: boolean } | null>(null)
  useEffect(() => {
    let live = true
    getLessons(level).then(d => live && setData(d))
    return () => { live = false }
  }, [level])

  const list = data?.lessons.filter(l => l.semester === semester) ?? []
  return (
    <div className="wrap page">
      <h1>{title}</h1>
      <p className="lede">{subtitle}</p>
      <div className="seg" role="group" aria-label="Semester">
        {(['fall', 'spring'] as const).map(s => (
          <button key={s} type="button" aria-pressed={s === semester} onClick={() => setSemester(s)}>{s === 'fall' ? 'Fall' : 'Spring'}</button>
        ))}
      </div>
      {!data ? <p className="empty" role="status">Loading lessons…</p> : (
        <>
          {list.length ? <div className="lessons">{list.map((l, i) => <LessonRow key={l.id} lesson={l} open={i === 0} />)}</div>
            : <p className="empty">No {semester} lessons have been posted yet.</p>}
          {data.sample && <p className="fine">Showing sample lessons because the live lesson list isn’t available right now.</p>}
        </>
      )}
    </div>
  )
}

function LessonRow({ lesson, open }: { lesson: Lesson; open: boolean }) {
  const video = lesson.youtube_url ? youTubeId(lesson.youtube_url) : undefined
  const article = safe(lesson.article_url)
  const deck = deckById(lesson.deck)
  const files = lesson.lesson_files ?? []
  return (
    <details open={open}>
      <summary><span className="n">{lesson.lesson_number}</span><h2>{lesson.title}</h2></summary>
      <div className="lesson-body">
        {lesson.description && <p>{lesson.description}</p>}
        {video && <iframe src={`https://www.youtube-nocookie.com/embed/${video}`} title={lesson.title} loading="lazy" allowFullScreen />}
        {files.filter(f => f.file_type === 'audio' && f.public_url).map(f => (
          <figure key={f.id}><figcaption>{f.file_name}</figcaption><audio controls preload="none" src={f.public_url!} /></figure>
        ))}
        <div className="row">
          {deck && <Link className="btn primary" href={`/practice?deck=${deck.id}`}>Practice: {deck.title.toLowerCase()}</Link>}
          {files.filter(f => f.file_type !== 'audio' && f.public_url).map(f => (
            <a key={f.id} className="btn" href={f.public_url!} target="_blank" rel="noopener noreferrer">{f.file_name}</a>
          ))}
          {article && <a className="btn" href={article} target="_blank" rel="noopener noreferrer">Read the article</a>}
        </div>
      </div>
    </details>
  )
}
