'use client'

import { useState } from 'react'
import { Search, Tag, X } from 'lucide-react'
import ChatGroup from '@/components/sidebar/ChatGroup'
import SearchResults from '@/components/sidebar/SearchResults'
import { ChatSkeleton } from '@/components/sidebar/SidebarSkeleton'
import SelectBar from '@/components/sidebar/SelectBar'
import { openTagDialog } from '@/components/dialogs/TagDialog'
import { useLocalStorage } from '@/lib/hooks/useLocalStorage'
import { useSearch } from '@/lib/hooks/useSearch'
import { useChatStore } from '@/lib/store/useChat'

// search + select + chats in groups (Pinned, every tag, Recent)
export default function ChatList({ closeMobileNav }: { closeMobileNav: () => void }) {
  const { chats, tags, selectedIds, chatsLoaded } = useChatStore()
  const [searchText, setSearchText] = useState('')
  const [closedGroups, setClosedGroups] = useLocalStorage<string[]>('closedGroups', [])

  const query = searchText.trim()
  const { results, status } = useSearch(query)
  const visibleIds = (query ? results.map(r => r.chat) : chats).map(c => c._id)

  const unpinned = chats.filter(c => !c.pinned)
  const groups = [
    { id: 'pinned', name: 'Pinned', color: null, chats: chats.filter(c => c.pinned) },
    ...tags.map(t => ({ id: t._id, name: t.name, color: t.color, chats: unpinned.filter(c => c.tagId === t._id) })),
    { id: 'recent', name: 'Recent', color: null, chats: unpinned.filter(c => !tags.some(t => t._id === c.tagId)) },
  ].filter(g => g.color || g.chats.length > 0) // empty tags are shown, empty Pinned and Recent are not

  const toggleGroup = (id: string) =>
    setClosedGroups(closedGroups.includes(id) ? closedGroups.filter(g => g !== id) : [...closedGroups, id])

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      {/* Select bar or search */}
      {selectedIds ? <SelectBar selectedIds={selectedIds} visibleIds={visibleIds} /> : (
        <div className="h-9 flex items-center gap-1 px-1 transition duration-300 ease-out starting:opacity-0 starting:-translate-y-1">
          <div className="flex-1 min-w-0 flex items-center gap-2 px-2 rounded-lg bg-hover border border-line">
            <Search strokeWidth={1} size={14} className="shrink-0 text-muted" />
            <input
              aria-label="Search chats"
              placeholder="Search chats"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') setSearchText('') }}
              className="flex-1 min-w-0 py-1.5 text-base sm:text-sm font-light bg-transparent outline-none placeholder:text-faint"
            />
            {searchText && (
              <button aria-label="Clear search" onClick={() => setSearchText('')} className="shrink-0 cursor-pointer text-muted">
                <X strokeWidth={1} size={14} />
              </button>
            )}
          </div>
          <button aria-label="Tags" title="Tags" onClick={() => openTagDialog()} className="shrink-0 p-1.5 rounded-md hover:bg-hover cursor-pointer">
            <Tag strokeWidth={1} size={16} />
          </button>
        </div>
      )}

      {/* Chats */}
      <div className="flex-1 overflow-y-auto">
        {query
          ? <SearchResults results={results} status={status} query={query} closeMobileNav={closeMobileNav} />
          : !chatsLoaded ? <ChatSkeleton /> : groups.map(g => (
            <ChatGroup
              key={g.id}
              {...g}
              isOpen={!!selectedIds || !closedGroups.includes(g.id)} // selecting: show all chats
              onToggle={() => toggleGroup(g.id)}
              closeMobileNav={closeMobileNav}
            />
          ))}
      </div>
    </div>
  )
}
