import type { Metadata } from 'next'
import CoursePage from '@/components/CoursePage'

export const metadata: Metadata = { title: 'Advanced' }

export default function Page() {
  return <CoursePage level="advanced" title="Advanced Tibetan" subtitle="Classical and modern literary texts, philosophical vocabulary, and independent reading." />
}
