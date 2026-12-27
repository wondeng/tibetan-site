'use client'
import { useState } from 'react'
import { LEVELS, useSession } from '@/lib/session'
import { supabase } from '@/lib/supabase'

type Mode = 'in' | 'up' | 'forgot'
const COPY = {
  in: { button: 'Sign in', busy: 'Signing in…' },
  up: { button: 'Create account', busy: 'Creating…' },
  forgot: { button: 'Email me a reset link', busy: 'Sending…' },
  reset: { button: 'Save new password', busy: 'Saving…' },
}
const why = (e: unknown) => {
  const m = (e as { message?: string })?.message || 'Something went wrong. Try again.'
  if (/invalid login/i.test(m)) return 'That email and password don’t match.'
  return /fetch|network|load failed/i.test(m) ? 'Sign-in isn’t available right now. You can still continue as a guest.' : m
}

export default function Entrance() {
  const { email, guest, level, recovering, enterAsGuest, setLevel, doneRecovering } = useSession()
  const [mode, setMode] = useState<Mode>('in')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const choosing = !recovering && (email || guest) && !level
  const step = recovering ? 'reset' : mode
  const swap = (m: Mode) => { setMode(m); setError(''); setNote('') }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const mail = String(f.get('email') ?? ''), password = String(f.get('password') ?? '')
    setError(''); setNote('')
    if (!supabase) return setError(why({ message: 'network' }))
    setBusy(true)
    try {
      if (step === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
        if (error) throw error
      } else if (step === 'up') {
        const { data, error } = await supabase.auth.signUp({ email: mail, password, options: { emailRedirectTo: location.origin } })
        if (error) throw error
        if (!data.session) setNote('Check your email and open the link to finish.')
      } else if (step === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: location.origin })
        if (error) throw error
        setNote('If that email has an account, a reset link is on its way.')
      } else {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        doneRecovering()
      }
    } catch (e) {
      setError(why(e))
    }
    setBusy(false)
  }

  return (
    <div className="entrance">
      <main className="gate">
        <h1><span className="bo" lang="bo">བོད་སྐད།</span>Tibetan Language Program</h1>
        <p className="gate-sub">Columbia University, MESAAS</p>
        {choosing ? (
          <div className="levels">
            <h2>How much Tibetan do you read?</h2>
            {LEVELS.map(l => (
              <button key={l.id} type="button" onClick={() => setLevel(l.id)}><b>{l.name}</b><span>{l.about}</span></button>
            ))}
            <p className="fine">You can change this at any time.</p>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="form">
              {step !== 'reset' && <label>Email<input name="email" type="email" autoComplete="username" required /></label>}
              {step !== 'forgot' && (
                <label>{step === 'reset' ? 'New password' : 'Password'}
                  <input name="password" type="password" required minLength={step === 'in' ? undefined : 8} autoComplete={step === 'in' ? 'current-password' : 'new-password'} />
                </label>
              )}
              {error && <p className="error" role="alert">{error}</p>}
              {note && <p role="status"><b>{note}</b></p>}
              <button className="btn primary" disabled={busy}>{busy ? COPY[step].busy : COPY[step].button}</button>
            </form>
            {!recovering && (
              <>
                <div className="gate-links">
                  {mode === 'in'
                    ? <><button type="button" onClick={() => swap('up')}>Create an account</button><button type="button" onClick={() => swap('forgot')}>Forgot password?</button></>
                    : <button type="button" onClick={() => swap('in')}>Back to sign in</button>}
                </div>
                <button type="button" className="guest" onClick={enterAsGuest}>Continue as guest</button>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
