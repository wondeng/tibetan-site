import type { Metadata } from 'next'
import AlphabetTrainer from '@/components/AlphabetTrainer'
import { getAudio } from '@/lib/audio'

export const metadata: Metadata = { title: 'Alphabet' }

export default function Page() {
  return (
    <div className="wrap page">
      <h1>The alphabet</h1>
      <p className="lede">Read across: each row of four is a family of related sounds. Pick a letter, then trace it.</p>
      <AlphabetTrainer audio={getAudio()} />
    </div>
  )
}
