import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: false, // StrictMode was off in the old main.tsx also

  // files are in public/seo, but search engines need them at the root URL
  rewrites: async () => [
    { source: '/robots.txt', destination: '/seo/robots.txt' },
    { source: '/sitemap.xml', destination: '/seo/sitemap.xml' },
    { source: '/googled815d97647504780.html', destination: '/seo/googled815d97647504780.html' },
  ],
}

export default nextConfig
