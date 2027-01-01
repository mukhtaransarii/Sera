import type { Metadata } from 'next'

const url = 'https://sera-blue.vercel.app'
const title = 'Sera - Your Personal AI Assistant'
const description = 'Chat smarter with Sera, your personal AI assistant for coding, ideas, and everyday tasks.'
const image = { url: '/thumbnail.jpg', width: 1280, height: 720, alt: title }

// tags for google + link preview (WhatsApp, LinkedIn, X, etc)
export const seo: Metadata = {
  metadataBase: new URL(url),
  title,
  description,
  applicationName: 'Sera',
  keywords: ['Sera', 'AI assistant', 'AI chat', 'AI chatbot', 'coding assistant', 'writing assistant'],
  alternates: { canonical: './' }, // every page points to its own URL
  icons: { icon: { url: '/sera.svg', type: 'image/svg+xml' } },
  openGraph: { title, description, url, siteName: 'Sera', type: 'website', images: image },
  twitter: { card: 'summary_large_image', title, description, images: image },
}

// tells google that Sera is a web app
export const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Sera',
  url,
  description,
  image: `${url}/thumbnail.jpg`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
}
