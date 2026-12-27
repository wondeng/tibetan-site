import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Reader from '@/components/Reader'
import { TEXTS, textById } from '@/data/texts'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => TEXTS.map(t => ({ id: t.id }))
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: textById((await params).id)?.title })

export default async function Page({ params }: Props) {
  const text = textById((await params).id)
  if (!text) notFound()
  return (
    <div className="wrap page">
      <p><Link href="/read">All texts</Link></p>
      <h1>{text.title}</h1>
      <p className="lede">{text.about}</p>
      <Reader text={text} />
      {text.source && <p className="fine">Tibetan text: <a href={text.source.url}>{text.source.name}</a>. Translation and glosses by this site.</p>}
    </div>
  )
}
