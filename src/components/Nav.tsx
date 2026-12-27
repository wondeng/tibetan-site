'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LEVELS, useSession } from '@/lib/session'
import type { Level } from '@/lib/supabase'

const LINKS: Record<Level, [string, string][]> = {
  elementary: [['/alphabet', 'Alphabet'], ['/syllables', 'Syllables'], ['/practice', 'Practice'], ['/elementary', 'Lessons']],
  intermediate: [['/read', 'Read'], ['/grammar', 'Grammar'], ['/practice', 'Practice'], ['/intermediate', 'Lessons']],
  advanced: [['/read', 'Read'], ['/grammar', 'Grammar'], ['/practice', 'Practice'], ['/advanced', 'Lessons']],
}

export default function Nav() {
  const path = usePathname()
  const router = useRouter()
  const { level, setLevel, guest, editor, leave } = useSession()
  return (
    <header className="nav">
      <Link href="/" className="brand"><span className="bo" lang="bo">བོད་སྐད།</span><span>Tibetan at Columbia</span></Link>
      <nav aria-label="Main">
        {LINKS[level!].map(([href, label]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>
        ))}
        {editor && <Link href="/teach" aria-current={path === '/teach' ? 'page' : undefined}>Manage</Link>}
      </nav>
      <div className="nav-end">
        <select aria-label="Your level" value={level!} onChange={e => { setLevel(e.target.value as Level); router.push('/') }}>
          {LEVELS.map(l => <option key={l.id} value={l.id}>{l.id === 'elementary' ? 'Beginner' : l.name}</option>)}
        </select>
        <button type="button" onClick={async () => { await leave(); router.push('/') }}>{guest ? 'Sign in' : 'Sign out'}</button>
      </div>
    </header>
  )
}
