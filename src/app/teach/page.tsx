import type { Metadata } from 'next'
import Teach from '@/components/Teach'

export const metadata: Metadata = { title: 'Professor', robots: { index: false } }

export default function Page() {
  return <div className="wrap page plain"><Teach /></div>
}
