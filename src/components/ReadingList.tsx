'use client'
import Link from 'next/link'
import { TEXTS } from '@/data/texts'
import { useSession } from '@/lib/session'

export default function ReadingList({ skip }: { skip?: string }) {
  const { level } = useSession()
  const advanced = level === 'advanced'
  const list = TEXTS.filter(t => t.id !== skip).sort((a, b) => (advanced ? 1 : -1) * (Number(b.level === 'advanced') - Number(a.level === 'advanced')))
  return (
    <ul className="texts">
      {list.map(t => (
        <li key={t.id}><Link href={`/read/${t.id}`}>
          <span className="bo" lang="bo">{t.bo}</span>
          <span><b>{t.title}</b>{t.about}</span>
          <em>{t.level === 'advanced' ? 'Advanced' : 'Intermediate'}</em>
        </Link></li>
      ))}
    </ul>
  )
}
