import { useEffect, useState } from 'react'
import { searchChatsApi } from '@/lib/api/chat'
import { searchMessages, type Match } from '@/lib/search'
import { useAuth } from '@/lib/store/useAuth'
import { useChatStore } from '@/lib/store/useChat'
import type { Chat } from '@/lib/types/types'

export type SearchResult = { chat: Chat; matches: Match[] }
export type SearchStatus = 'done' | 'searching' | 'failed'

// titles: searched here. messages: guest → here, logged in → API (messages of closed chats are not in the browser)
export function useSearch(query: string): { results: SearchResult[]; status: SearchStatus } {
  const chats = useChatStore(s => s.chats)
  const user = useAuth(s => s.user)
  const [found, setFound] = useState<{ query: string; matches: Record<string, Match[]> | null }>({ query: '', matches: null })

  useEffect(() => {
    if (!user || !query) return
    let isOld = false

    // wait until the user stops typing
    const timer = setTimeout(async () => {
      const data = await searchChatsApi(query)
      if (isOld) return
      const matches = data.success
        ? Object.fromEntries(data.results.map((r: { chatId: string; matches: Match[] }) => [r.chatId, r.matches]))
        : null
      setFound({ query, matches })
    }, 300)

    return () => { isOld = true; clearTimeout(timer) }
  }, [query, user])

  if (!query) return { results: [], status: 'done' }

  const isReady = found.query === query
  const getMatches = (chat: Chat) => {
    if (!user) return searchMessages(chat.messages ?? [], query)
    return (isReady && found.matches?.[chat._id]) || []
  }

  return {
    results: chats
      .map(chat => ({ chat, matches: getMatches(chat) }))
      .filter(r => r.matches.length > 0 || r.chat.title.toLowerCase().includes(query.toLowerCase())),
    status: !user ? 'done' : !isReady ? 'searching' : found.matches ? 'done' : 'failed'
  }
}
