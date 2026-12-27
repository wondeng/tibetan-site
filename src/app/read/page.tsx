import type { Metadata } from 'next'
import ReadingList from '@/components/ReadingList'

export const metadata: Metadata = { title: 'Read' }

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Read</h1>
      <p className="lede">Meet the Tibetan first. Pronunciation, translation and word-by-word glosses are one tap away.</p>
      <ReadingList />
    </div>
  )
}
