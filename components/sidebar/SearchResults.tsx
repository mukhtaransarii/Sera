'use client'

import { useRouter } from 'next/navigation'
import ChatRow from '@/components/sidebar/ChatRow'
import type { SearchResult, SearchStatus } from '@/lib/hooks/useSearch'
import { useChatStore } from '@/lib/store/useChat'

type Props = {
  results: SearchResult[]
  status: SearchStatus
  query: string
  closeMobileNav: () => void
}

// found chats, and under each chat the messages that have the text
export default function SearchResults({ results, status, query, closeMobileNav }: Props) {
  const router = useRouter()

  const openMessage = (chatId: string, index: number) => {
    useChatStore.setState({ jumpTo: { chatId, index, query } }) // ChatScreen scrolls to it
    router.push(`/chat/${chatId}`)
    closeMobileNav()
  }

  const info = status === 'searching' ? 'Searching messages...'
    : status === 'failed' ? 'Could not search messages. Try again.'
    : !results.length ? 'No chats found.' : null

  return <>
    {results.map(({ chat, matches }) => (
      <div key={chat._id} className="mb-2">
        <ChatRow chat={chat} showTag closeMobileNav={closeMobileNav} />

        {matches.map((m) => {
          const [before, match, after] = m.snippet
          return (
            <button
              key={m.index}
              onClick={() => openMessage(chat._id, m.index)}
              className="w-full text-left px-2 py-1 rounded text-xs font-light text-muted line-clamp-2 wrap-anywhere hover:bg-hover cursor-pointer"
            >
              <span className="text-ink">{m.role === 'user' ? 'You' : 'Sera'}: </span>
              {before}<mark className="bg-accent/20 text-ink rounded-xs">{match}</mark>{after}
            </button>
          )
        })}
      </div>
    ))}

    {info && <p className="px-2 text-xs font-light text-muted">{info}</p>}
  </>
}
