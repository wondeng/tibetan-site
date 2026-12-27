import type { Metadata } from 'next'
import SyllableBuilder from '@/components/SyllableBuilder'

export const metadata: Metadata = { title: 'Syllable builder' }

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Build a syllable</h1>
      <p className="lede">Choose a root, then add letters around it. Only combinations that Tibetan spelling allows stay available.</p>
      <SyllableBuilder />
    </div>
  )
}
