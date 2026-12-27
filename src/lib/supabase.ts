import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { SAMPLE_LESSONS } from '@/data/sample-lessons'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** Null when the site has no database configured; pages then show the sample lessons. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null

export type Level = 'elementary' | 'intermediate' | 'advanced'
export type Semester = 'fall' | 'spring'

export type LessonFile = {
  id: string
  lesson_id: string
  file_name: string
  file_path: string
  file_type: 'pdf' | 'audio' | 'other'
  public_url: string | null
}

export type Lesson = {
  id: string
  created_at: string
  level: Level
  semester: Semester
  lesson_number: number
  title: string
  description: string | null
  youtube_url: string | null
  article_url: string | null
  deck?: string | null
  published: boolean
  lesson_files?: LessonFile[]
}

export type LessonInput = Omit<Lesson, 'id' | 'created_at' | 'lesson_files'>

function db(): SupabaseClient {
  if (!supabase) throw new Error('The database is not set up yet.')
  return supabase
}

/** Published lessons for a level. `sample` is true when the database couldn't be reached. */
export async function getLessons(level: Level): Promise<{ lessons: Lesson[]; sample: boolean }> {
  const fallback = { lessons: SAMPLE_LESSONS.filter(l => l.level === level), sample: true }
  if (!supabase) return fallback
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 6000)
  try {
    const { data, error } = await supabase
      .from('lessons').select('*, lesson_files(*)')
      .eq('level', level).eq('published', true)
      .order('lesson_number', { ascending: true })
      .abortSignal(stop.signal)
    if (error) throw error
    return { lessons: data as Lesson[], sample: false }
  } catch (e) {
    console.warn('Lessons unavailable, showing samples.', e)
    return fallback
  } finally {
    clearTimeout(timer)
  }
}

// ---- Professor only. The database enforces this with row-level security (see supabase-schema.sql). ----

export async function isEditor(): Promise<boolean> {
  const { data, error } = await db().rpc('is_editor')
  if (error) throw error
  return data === true
}

export async function getAllLessons(): Promise<Lesson[]> {
  const { data, error } = await db().from('lessons').select('*, lesson_files(*)')
    .order('level').order('semester').order('lesson_number')
  if (error) throw error
  return data as Lesson[]
}

export async function saveLesson(input: LessonInput, id?: string): Promise<string> {
  const q = id ? db().from('lessons').update(input).eq('id', id) : db().from('lessons').insert(input)
  const { data, error } = await q.select('id').single()
  if (error) throw error
  return data.id
}

export async function deleteLesson(lesson: Lesson) {
  const { data, error } = await db().from('lessons').delete().eq('id', lesson.id).select('id')
  if (error) throw error
  if (!data.length) throw new Error('The lesson was not deleted. Try signing in again.')
  const paths = (lesson.lesson_files || []).map(f => f.file_path)
  if (paths.length) await db().storage.from('lesson-files').remove(paths)
}

export async function uploadLessonFile(lessonId: string, file: File) {
  const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const file_type = ['mp3', 'wav', 'm4a', 'ogg'].includes(ext) ? 'audio' : ext === 'pdf' ? 'pdf' : 'other'
  // Storage keys must be plain ASCII, so Tibetan file names live only in the table.
  const file_path = `${lessonId}/${crypto.randomUUID()}${ext ? '.' + ext : ''}`
  const bucket = db().storage.from('lesson-files')
  const up = await bucket.upload(file_path, file)
  if (up.error) throw up.error
  const { error } = await db().from('lesson_files').insert({
    lesson_id: lessonId, file_name: file.name, file_path, file_type, public_url: bucket.getPublicUrl(file_path).data.publicUrl,
  })
  if (error) {
    await bucket.remove([file_path])
    throw error
  }
}

export async function deleteLessonFile(file: LessonFile) {
  const { error } = await db().from('lesson_files').delete().eq('id', file.id)
  if (error) throw error
  await db().storage.from('lesson-files').remove([file.file_path])
}
