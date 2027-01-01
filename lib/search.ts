import type { Messages } from '@/lib/types/types'

const MAX_MATCHES = 3 // messages shown under one chat

export type Match = { index: number; role: string; snippet: string[] }

// cut a short text around the match → [before, match, after]
const getSnippet = (content: string, query: string) => {
  const start = content.toLowerCase().indexOf(query.toLowerCase())
  const end = start + query.length
  return [
    (start > 20 ? '…' : '') + content.slice(Math.max(0, start - 20), start),
    content.slice(start, end),
    content.slice(end, end + 60)
  ]
}

// find text in the messages of one chat — used by the browser for guests, and by the search API
export const searchMessages = (messages: Messages[], query: string): Match[] =>
  messages
    .map((m, index) => ({ ...m, index }))
    .filter(m => m.type !== 'error' && m.content.toLowerCase().includes(query.toLowerCase()))
    .slice(0, MAX_MATCHES)
    .map(m => ({ index: m.index, role: m.role, snippet: getSnippet(m.content, query) }))
