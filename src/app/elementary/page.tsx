import type { Metadata } from 'next'
import CoursePage from '@/components/CoursePage'

export const metadata: Metadata = { title: 'Elementary' }

export default function Page() {
  return <CoursePage level="elementary" title="Elementary Tibetan" subtitle="Script, phonology, basic grammar, and everyday vocabulary. No prior knowledge required." />
}
