'use client'
import { ReactNode, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from '@/lib/session'
import Entrance from './Entrance'
import Nav from './Nav'
import PrayerFlags, { Scene } from './PrayerFlags'

export default function Shell({ children }: { children: ReactNode }) {
  const { ready, entered } = useSession()
  const path = usePathname()

  useEffect(() => {
    if (ready) document.documentElement.dataset.scene = entered ? 'site' : 'entrance'
  }, [ready, entered])

  const scene: Scene = !ready ? 'wait' : !entered ? 'entrance' : path === '/' ? 'home' : path.startsWith('/teach') ? 'none' : 'strip'
  return (
    <>
      <PrayerFlags scene={scene} />
      {!entered ? <Entrance /> : (
        <div className="site">
          <a className="skip" href="#main">Skip to content</a>
          <Nav />
          <main id="main">{children}</main>
          <footer className="footer"><div className="wrap">
            <p><span className="bo" lang="bo">བོད་སྐད།</span> Tibetan Language Program<br />Columbia University, MESAAS</p>
          </div></footer>
        </div>
      )}
    </>
  )
}
