import type { Metadata, Viewport } from 'next'
import { Gentium_Book_Plus, Instrument_Sans, Noto_Serif_Tibetan } from 'next/font/google'
import '../styles/globals.css'
import Shell from '@/components/Shell'
import { SessionProvider } from '@/lib/session'

const serif = Gentium_Book_Plus({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' })
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
const bo = Noto_Serif_Tibetan({ subsets: ['tibetan'], variable: '--font-bo' })

const description = 'Learn Tibetan at your level, from the first letter to classical texts. Courses by Professor Sonam at Columbia University.'

export const metadata: Metadata = {
  metadataBase: new URL('https://tibetan-site.vercel.app'),
  title: { default: 'Tibetan Language Program, Columbia University', template: '%s · Tibetan at Columbia' },
  description,
  openGraph: { title: 'Tibetan Language Program', description, type: 'website' },
}
export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' }

// Someone already inside shouldn't see the entrance flash by on a reload.
const SKIP_ENTRANCE = `try{if(localStorage.getItem('tibetan-level')&&(sessionStorage.getItem('tibetan-guest')||Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k)})))document.documentElement.dataset.scene='site'}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scene="entrance" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${bo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKIP_ENTRANCE }} />
      </head>
      <body><SessionProvider><Shell>{children}</Shell></SessionProvider></body>
    </html>
  )
}
