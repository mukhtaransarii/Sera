'use client'

import { Bookmark as BookmarkIcon, Plus, X } from 'lucide-react'
import { toolClass, toolIcon } from '@/components/chat/ChatTools'
import HoverMenu from '@/components/layout/HoverMenu'
import { scrollToBookmark } from '@/lib/scroll'
import { useChatStore } from '@/lib/store/useChat'
import type { Chat } from '@/lib/types/types'

// bookmark button below the input box: add a bookmark, or jump to one
export default function BookmarkMenu({ chat, onAdd, disabled }: { chat: Chat; onAdd: () => void; disabled: boolean }) {
  const setBookmarks = useChatStore(s => s.setBookmarks)
  const bookmarks = chat.bookmarks ?? []

  return (
    <HoverMenu
      side='top'
      align='left'
      label='Bookmarks'
      triggerClass={toolClass(bookmarks.length > 0)}
      menuClass='w-56 sm:w-64'
      trigger={<>
        <BookmarkIcon {...toolIcon} fill={bookmarks.length ? 'currentColor' : 'none'} />
        <span>Bookmarks</span> {bookmarks.length > 0 && bookmarks.length}
      </>}
    >
      <button onClick={onAdd} disabled={disabled} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-light text-ink hover:bg-hover cursor-pointer disabled:opacity-40 disabled:cursor-default">
        <Plus strokeWidth={1} size={14} /> Add bookmark
      </button>

      {bookmarks.length > 0 && (
        <div className="max-h-60 overflow-y-auto border-t border-line mt-1 pt-1">
          {bookmarks.map(b => (
            <div key={b._id} className="flex items-center rounded-md hover:bg-hover">
              <button onClick={() => scrollToBookmark(b)} className="flex-1 min-w-0 px-2 py-1.5 text-left text-xs font-light text-ink truncate cursor-pointer">
                {b.text}
              </button>
              <button
                aria-label="Remove bookmark"
                onClick={(e) => { e.stopPropagation(); setBookmarks(chat._id, bookmarks.filter(x => x._id !== b._id)) }} // stop: keep the menu open
                className="shrink-0 p-1.5 text-muted hover:text-danger cursor-pointer"
              >
                <X strokeWidth={1} size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </HoverMenu>
  )
}
