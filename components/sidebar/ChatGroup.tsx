'use client'

import { ChevronRight, Folder, FolderOpen } from 'lucide-react'
import ChatRow from '@/components/sidebar/ChatRow'
import { usePresence } from '@/lib/hooks/usePresence'
import type { Chat } from '@/lib/types/types'

type Props = {
  name: string
  color: string | null // tags have a color, Pinned and Recent don't
  chats: Chat[]
  isOpen: boolean
  onToggle: () => void
  closeMobileNav: () => void
}

// folder with its chats inside, like the file list in VS Code
export default function ChatGroup({ name, color, chats, isOpen, onToggle, closeMobileNav }: Props) {
  const isMounted = usePresence(isOpen, 250)
  const FolderIcon = isOpen ? FolderOpen : Folder

  return (
    <div className="mb-1">
      <button aria-expanded={isOpen} onClick={onToggle} className="w-full h-8 flex items-center gap-1.5 pl-1 pr-2 rounded text-sm font-normal text-ink hover:bg-hover transition cursor-pointer">
        <ChevronRight strokeWidth={1.25} size={14} className={`shrink-0 text-muted transition duration-250 ${isOpen ? 'rotate-90' : ''}`} />
        <FolderIcon strokeWidth={1.25} size={16} className="shrink-0" color={color ?? 'var(--color-muted)'} fill={color ? `${color}33` : 'none'} />
        <span className="truncate">{name}</span>
        <span className="ml-auto text-xs font-light text-faint">{chats.length}</span>
      </button>

      {isMounted && (
        <div className={`grid ${isOpen ? 'soft-open' : 'soft-close'}`}>
          {/* the line on the left shows what is inside the folder */}
          <div className="min-h-0 min-w-0 ml-2.5 pl-3 border-l border-line">
            {chats.map(chat => <ChatRow key={chat._id} chat={chat} showTag={!color} closeMobileNav={closeMobileNav} />)}
          </div>
        </div>
      )}
    </div>
  )
}
