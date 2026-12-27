import type { Metadata } from 'next'
import { ParticleDrill, StemDrill } from '@/components/Grammar'

export const metadata: Metadata = { title: 'Grammar' }

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Grammar</h1>
      <p className="lede">The last letter of a word decides the shape of the particle after it. Drill it until you stop thinking about it.</p>
      <ParticleDrill />
      <h2 className="spaced" id="stems">Verb stems</h2>
      <p className="lede">Classical verbs change shape for present, past, future and imperative.</p>
      <StemDrill />
    </div>
  )
}
