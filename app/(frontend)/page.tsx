'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// the terminal is in AppShell, so it can stay on screen while the page changes to /chat
export default function Home() {
  const router = useRouter()

  // visited before → go to chat
  useEffect(() => {
    if (localStorage.getItem("hasVisited")) router.replace("/chat")
  }, [])

  return (
    <main className="sr-only">
      {/* for google and screen readers */}
      <h1>Sera - Your Personal AI Assistant</h1>
      <p>Chat with Sera to write, research, code and explore ideas. Free, no account needed.</p>
    </main>
  )
}
