'use client'
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { isEditor, Level, supabase } from './supabase'
import { CHANGED, clearLocal, load, loadSaved, mergeIn } from './progress'

const GUEST = 'tibetan-guest' // this tab only, so each new visit starts at the entrance
const LEVEL = 'tibetan-level'
export const LEVELS: { id: Level; name: string; about: string }[] = [
  { id: 'elementary', name: 'New to Tibetan', about: 'Start with the letters and how they stack.' },
  { id: 'intermediate', name: 'Intermediate', about: 'I read the script and simple sentences.' },
  { id: 'advanced', name: 'Advanced', about: 'I read classical or literary Tibetan.' },
]
const asLevel = (x: unknown) => LEVELS.find(l => l.id === x)?.id ?? null

type Session = {
  ready: boolean
  email: string | null
  guest: boolean
  editor: boolean
  level: Level | null
  recovering: boolean
  entered: boolean
  enterAsGuest: () => void
  setLevel: (l: Level) => void
  doneRecovering: () => void
  leave: () => Promise<void>
}
const Ctx = createContext<Session | null>(null)
export const useSession = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('useSession needs SessionProvider')
  return s
}

const store = {
  get: (s: 'localStorage' | 'sessionStorage', k: string) => { try { return window[s].getItem(k) } catch { return null } },
  set: (s: 'localStorage' | 'sessionStorage', k: string, v: string | null) => {
    try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v) } catch {}
  },
}
// Read before Supabase tidies the address bar.
const cameToReset = typeof window !== 'undefined' && /type=recovery/.test(window.location.hash)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)
  const [guest, setGuest] = useState(false)
  const [editor, setEditor] = useState(false)
  const [level, setLevelState] = useState<Level | null>(null)
  const [recovering, setRecovering] = useState(cameToReset)
  const userId = useRef<string | null>(null)

  const push = useCallback(async () => {
    if (!supabase || !userId.current) return
    const { error } = await supabase.from('profiles').upsert({
      user_id: userId.current, level: asLevel(store.get('localStorage', LEVEL)), progress: load(), saved: loadSaved(), updated_at: new Date().toISOString(),
    })
    if (error) console.warn('Progress not synced.', error.message)
  }, [])

  // Load the profile before showing the site, so a returning student isn't asked for their level again.
  const adopt = useCallback(async (id: string, email: string) => {
    if (!supabase || userId.current === id) return
    userId.current = id
    try {
      const [{ data }, canEdit] = await Promise.all([
        supabase.from('profiles').select('level, progress, saved').eq('user_id', id).maybeSingle(),
        isEditor().catch(() => false),
      ])
      if (data) {
        mergeIn(data.progress ?? {}, data.saved ?? [])
        const l = asLevel(data.level)
        if (l) { store.set('localStorage', LEVEL, l); setLevelState(l) }
      }
      setEditor(canEdit)
    } catch (e) {
      console.warn('Profile unavailable.', e)
    }
    setUser({ id, email })
    push()
  }, [push])

  useEffect(() => {
    let live = true
    setLevelState(asLevel(store.get('localStorage', LEVEL)))
    setGuest(store.get('sessionStorage', GUEST) === '1')
    if (!supabase) { setReady(true); return }

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      // Supabase holds a lock during this callback, so any query has to wait until after it.
      if (s?.user) setTimeout(() => live && adopt(s.user.id, s.user.email ?? ''), 0)
      if (event === 'SIGNED_OUT') { userId.current = null; setUser(null); setEditor(false) }
    })
    const slow = new Promise<null>(r => setTimeout(() => r(null), 3000))
    Promise.race([supabase.auth.getSession(), slow])
      .then(async r => { const u = r?.data.session?.user; if (u && live) await Promise.race([adopt(u.id, u.email ?? ''), slow]) })
      .catch(() => {})
      .finally(() => live && setReady(true))
    return () => { live = false; sub.subscription.unsubscribe() }
  }, [adopt])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const flush = () => { if (timer) { clearTimeout(timer); timer = undefined; push() } }
    const later = () => { clearTimeout(timer); timer = setTimeout(flush, 1500) }
    const hide = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener(CHANGED, later)
    document.addEventListener('visibilitychange', hide)
    return () => { clearTimeout(timer); window.removeEventListener(CHANGED, later); document.removeEventListener('visibilitychange', hide) }
  }, [push])

  const entered = ready && !recovering && (!!user || guest) && !!level
  return (
    <Ctx.Provider value={{
      ready, email: user?.email ?? null, guest: guest && !user, editor, level, recovering, entered,
      enterAsGuest: () => { store.set('sessionStorage', GUEST, '1'); setGuest(true) },
      setLevel: l => { store.set('localStorage', LEVEL, l); setLevelState(l); window.dispatchEvent(new Event(CHANGED)) },
      doneRecovering: () => setRecovering(false),
      leave: async () => {
        if (userId.current) {
          await push()
          await supabase?.auth.signOut({ scope: 'local' }).catch(() => {})
          clearLocal() // the next person on this computer starts fresh
          store.set('localStorage', LEVEL, null)
          setLevelState(null)
        }
        userId.current = null
        store.set('sessionStorage', GUEST, null)
        setUser(null); setEditor(false); setGuest(false)
      },
    }}>{children}</Ctx.Provider>
  )
}
