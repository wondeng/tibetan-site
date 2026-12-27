import type { Metadata } from 'next'
import { Suspense } from 'react'
import Practice from '@/components/Practice'
import { getAudio } from '@/lib/audio'

export const metadata: Metadata = { title: 'Practice' }

export default function Page() {
  return (
    <div className="wrap page">
      <Suspense><Practice audio={getAudio()} /></Suspense>
    </div>
  )
}
