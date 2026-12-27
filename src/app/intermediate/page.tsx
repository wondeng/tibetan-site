import type { Metadata } from 'next'
import CoursePage from '@/components/CoursePage'

export const metadata: Metadata = { title: 'Intermediate' }

export default function Page() {
  return <CoursePage level="intermediate" title="Intermediate Tibetan" subtitle="Expanding grammar, reading short texts, and building conversational fluency." />
}
