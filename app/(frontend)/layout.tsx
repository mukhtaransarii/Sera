import '@/lib/index.css'
import { Outfit } from 'next/font/google'
import AppShell from '@/components/layout/AppShell'
import { seo, jsonLd } from '@/lib/seo'

export const metadata = seo

// downloaded at build time and served from our own site
const font = Outfit({ subsets: ['latin'] })

// runs before the page is painted, so users don't see the wrong theme or Home for a moment
const beforePaint = `
  const theme = localStorage.getItem('theme')
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches
  if (theme === 'dark' || (!theme && systemDark)) document.documentElement.classList.add('dark')

  if (location.pathname === '/' && localStorage.getItem('hasVisited')) {
    document.documentElement.style.display = 'none'
    location.replace('/chat')
  }
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${font.className} antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
