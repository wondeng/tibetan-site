'use client'
import { useCallback, useEffect, useState } from 'react'
import { useSession } from '@/lib/session'
import { DECKS } from '@/data/decks'
import {
  deleteLesson, deleteLessonFile, getAllLessons, Lesson, LessonInput, saveLesson, uploadLessonFile,
} from '@/lib/supabase'

const BLANK: LessonInput = {
  level: 'elementary', semester: 'fall', lesson_number: 1, title: '', description: '', youtube_url: '', article_url: '', deck: '', published: true,
}
const why = (e: unknown) => {
  const m = (e as { message?: string })?.message || 'Something went wrong.'
  return /fetch|network|load failed/i.test(m) ? 'Can’t reach the database. Check that the Supabase project is running.' : m
}

export default function Teach() {
  const { editor, guest, leave } = useSession()
  if (editor) return <Editor />
  return (
    <>
      <h1>For the professor</h1>
      <p className="lede">{guest ? 'Sign in with the professor’s account to add and edit lessons.' : 'This account can’t edit lessons yet. Add it to the editors list in Supabase, then sign in again.'}</p>
      <button className="btn primary" onClick={leave}>{guest ? 'Sign in' : 'Sign out'}</button>
    </>
  )
}

function Editor() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [editing, setEditing] = useState<Lesson | 'new' | null>(null)
  const [msg, setMsg] = useState('')
  const refresh = useCallback(async () => {
    try { setLessons(await getAllLessons()) } catch (e) { setMsg(why(e)) }
  }, [])
  useEffect(() => { refresh() }, [refresh])

  const remove = async (l: Lesson) => {
    if (!confirm(`Delete “${l.title}” and its files? This can’t be undone.`)) return
    try { await deleteLesson(l); setMsg('Lesson deleted.') } catch (e) { setMsg(why(e)) }
    refresh()
  }

  if (editing) {
    return <LessonForm lesson={editing === 'new' ? null : editing} all={lessons ?? []}
      close={m => { setEditing(null); setMsg(m); refresh() }} />
  }
  return (
    <>
      <h1 className="title">Lessons</h1>
      <button className="btn primary" onClick={() => { setMsg(''); setEditing('new') }}>Add a lesson</button>
      {msg && <p role="status" className="note">{msg}</p>}
      {!lessons ? !msg && <p>Loading…</p> : lessons.length === 0 ? <p className="empty">No lessons yet.</p> : (
        <ul className="manage">
          {lessons.map(l => (
            <li key={l.id}>
              <div><b>{l.lesson_number}. {l.title}</b><span>{l.level}, {l.semester}{l.published ? '' : ', draft'}{l.lesson_files?.length ? `, ${l.lesson_files.length} files` : ''}</span></div>
              <div className="row"><button className="btn small" onClick={() => { setMsg(''); setEditing(l) }}>Edit</button><button className="btn small" onClick={() => remove(l)}>Delete</button></div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function LessonForm({ lesson, all, close }: { lesson: Lesson | null; all: Lesson[]; close: (msg: string) => void }) {
  const nextNumber = (level: string, semester: string) =>
    Math.max(0, ...all.filter(l => l.level === level && l.semester === semester).map(l => l.lesson_number)) + 1
  const [v, setV] = useState<LessonInput>(() => lesson
    ? { ...BLANK, ...Object.fromEntries(Object.keys(BLANK).map(k => [k, lesson[k as keyof Lesson] ?? ''])) } as LessonInput
    : { ...BLANK, lesson_number: nextNumber('elementary', 'fall') })
  const [id, setId] = useState(lesson?.id)
  const [kept, setKept] = useState(lesson?.lesson_files ?? [])
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k: keyof LessonInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...v, [k]: e.target.value } as LessonInput
    if (!lesson && (k === 'level' || k === 'semester')) next.lesson_number = nextNumber(next.level, next.semester)
    setV(next)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const saved = await saveLesson({
        ...v, title: v.title.trim(), lesson_number: Number(v.lesson_number),
        description: v.description || null, youtube_url: v.youtube_url || null, article_url: v.article_url || null, deck: v.deck || null,
      }, id)
      setId(saved) // if a file fails below, saving again updates this lesson instead of adding a copy
      let left = files
      for (const f of files) {
        await uploadLessonFile(saved, f)
        left = left.filter(x => x !== f)
        setFiles(left)
      }
      close('Lesson saved.')
    } catch (e) {
      setError(why(e))
      setBusy(false)
    }
  }
  const drop = async (f: (typeof kept)[number]) => {
    if (!confirm(`Delete the file “${f.file_name}”? This can’t be undone.`)) return
    try { await deleteLessonFile(f); setKept(k => k.filter(x => x.id !== f.id)) } catch (e) { setError(why(e)) }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h1>{lesson ? 'Edit lesson' : 'Add a lesson'}</h1>
      <div className="three">
        <label>Level<select value={v.level} onChange={set('level')}><option value="elementary">Elementary</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
        <label>Semester<select value={v.semester} onChange={set('semester')}><option value="fall">Fall</option><option value="spring">Spring</option></select></label>
        <label>Number<input type="number" min={1} required value={v.lesson_number} onChange={set('lesson_number')} /></label>
      </div>
      <label>Title<input required value={v.title} onChange={set('title')} /></label>
      <label>Description<textarea rows={4} value={v.description ?? ''} onChange={set('description')} /></label>
      <label>YouTube link<input type="url" pattern="https?://.*" value={v.youtube_url ?? ''} onChange={set('youtube_url')} /></label>
      <label>Article link<input type="url" pattern="https?://.*" value={v.article_url ?? ''} onChange={set('article_url')} /></label>
      <label>Practice set<select value={v.deck ?? ''} onChange={set('deck')}><option value="">None</option>{DECKS.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}</select></label>
      {kept.length > 0 && <ul className="manage">{kept.map(f => <li key={f.id}><div><b>{f.file_name}</b></div><button type="button" className="btn small" onClick={() => drop(f)}>Delete</button></li>)}</ul>}
      <label>Add files (PDF, Word, or audio)<input type="file" multiple accept=".mp3,.wav,.m4a,.ogg,.pdf,.doc,.docx" onChange={e => setFiles(Array.from(e.target.files ?? []))} /></label>
      <label className="check"><input type="checkbox" checked={v.published} onChange={e => setV({ ...v, published: e.target.checked })} />Visible to students</label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row"><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save lesson'}</button><button type="button" className="btn" disabled={busy} onClick={() => close('')}>Cancel</button></div>
    </form>
  )
}
