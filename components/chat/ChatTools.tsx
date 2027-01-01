'use client'

import { Pin, RefreshCw, Tag } from 'lucide-react'
import BookmarkMenu from '@/components/chat/BookmarkMenu'
import { openTagDialog } from '@/components/dialogs/TagDialog'
import { useChatStore } from '@/lib/store/useChat'
import type { Chat } from '@/lib/types/types'

// green when it is on
export const toolClass = (isOn = false) =>
  `h-7 px-1.5 min-[360px]:px-2 sm:px-3 flex items-center gap-1 sm:gap-1.5 rounded-full text-[11px] sm:text-xs whitespace-nowrap cursor-pointer transition duration-200 hover:bg-hover disabled:opacity-40 disabled:cursor-default ${isOn ? 'text-accent' : 'text-muted hover:text-ink'}`

export const toolIcon = { strokeWidth: 1.25, size: 14, className: 'shrink-0' }

type Props = {
  chat: Chat
  onAddBookmark: () => void
  onRegenerate: () => void
  isLoading: boolean
}

// buttons for the open chat, in the bar below the input box.
export default function ChatTools({ chat, onAddBookmark, onRegenerate, isLoading }: Props) {
  const pinChat = useChatStore(s => s.pinChat)
  const tag = useChatStore(s => s.tags.find(t => t._id === chat.tagId))

  return (
    <div className="flex items-center">
      <BookmarkMenu chat={chat} onAdd={onAddBookmark} disabled={isLoading} />

      <button aria-label={chat.pinned ? 'Unpin chat' : 'Pin chat'} onClick={() => pinChat(chat._id, !chat.pinned)} className={toolClass(chat.pinned)}>
        <Pin {...toolIcon} fill={chat.pinned ? 'currentColor' : 'none'} />
        <span>{chat.pinned ? 'Pinned' : 'Pin'}</span>
      </button>

      <button aria-label={tag ? `Tag: ${tag.name}` : 'Add chat to a tag'} onClick={() => openTagDialog([chat._id])} className={toolClass()}>
        <Tag {...toolIcon} color={tag?.color} fill={tag?.color ?? 'none'} />
        <span className="max-w-12 sm:max-w-28 truncate">{tag?.name ?? 'Tag'}</span>
      </button>

      <button aria-label="Regenerate" title="Get a new answer for your last message" onClick={onRegenerate} disabled={isLoading} className={toolClass()}>
        <RefreshCw {...toolIcon} /> <span>Retry</span>
      </button>
    </div>
  )
}
