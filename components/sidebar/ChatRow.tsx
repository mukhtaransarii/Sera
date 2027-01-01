'use client'

import { memo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Pin, PinOff, Trash, PencilLine, Save, MoreHorizontal, Tag, ListChecks } from 'lucide-react'
import HoverMenu from '@/components/layout/HoverMenu'
import { openTagDialog } from '@/components/dialogs/TagDialog'
import { useHold } from '@/lib/hooks/useHold'
import { useChatStore } from '@/lib/store/useChat'
import type { Chat } from '@/lib/types/types'

const menuItemClass = 'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-light cursor-pointer'
const iconProps = { strokeWidth: 1, size: 14, color: 'var(--color-muted)' }

const setSelected = (selectedIds: string[] | null) => useChatStore.setState({ selectedIds })

// one chat in the sidebar. memo: don't draw all chats again for every piece of an AI answer
export default memo(function ChatRow({ chat, showTag, closeMobileNav }: { chat: Chat; showTag: boolean; closeMobileNav: () => void }) {
  const tags = useChatStore(s => s.tags)
  const selectedIds = useChatStore(s => s.selectedIds)
  const { deleteChat, renameChat, pinChat } = useChatStore.getState()
  const [titleDraft, setTitleDraft] = useState<string | null>(null) // null = not renaming
  const router = useRouter()
  const isOpen = usePathname() === `/chat/${chat._id}`

  const tag = tags.find(t => t._id === chat.tagId)
  const dot = showTag && tag && <span title={tag.name} className='shrink-0 size-2 rounded-full' style={{ background: tag.color }} />

  const handleRename = () => {
    if (titleDraft?.trim()) renameChat(chat._id, titleDraft.trim())
    setTitleDraft(null)
  }

  const handleDelete = () => {
    deleteChat(chat._id)
    if (isOpen) router.push('/chat')
  }

  // hold a chat (or menu → Select) to start selecting, then a click selects
  const isSelecting = !!selectedIds
  const isSelected = !!selectedIds?.includes(chat._id)

  const select = () => setSelected([...(selectedIds ?? []).filter(id => id !== chat._id), chat._id])
  const unselect = () => {
    const rest = (selectedIds ?? []).filter(id => id !== chat._id)
    setSelected(rest.length ? rest : null) // nothing selected → close the select bar
  }
  const toggle = () => isSelected ? unselect() : select()

  const holdProps = useHold(select, () => {
    if (isSelecting) return toggle()
    router.push(`/chat/${chat._id}`)
    closeMobileNav()
  })

  // renaming
  if (titleDraft !== null) return (
    <div className="group flex items-center gap-1 rounded bg-hover">
      <input
        autoFocus
        aria-label="Chat name"
        value={titleDraft}
        onChange={(e) => setTitleDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleRename()
          if (e.key === 'Escape') setTitleDraft(null)
        }}
        className="flex-1 min-w-0 text-base sm:text-sm border border-line rounded p-1 outline-none bg-transparent mx-2 my-1"
      />
      <button aria-label="Save name" onClick={handleRename} className="shrink-0 bg-accent/10 p-0.75 border border-accent/50 rounded mr-1 cursor-pointer">
        <Save strokeWidth={0.75} size={14} color="var(--color-accent)" />
      </button>
    </div>
  )

  return (
    <div className={`relative h-8 flex items-center text-sm rounded group transition-colors duration-200
      ${dot || isSelecting ? 'pl-2' : ''} ${isSelected ? 'bg-accent/10' : isOpen ? 'bg-hover' : 'hover:bg-hover'}`}
    >
      {isSelecting && (
        <input
          type="checkbox"
          aria-label={`Select ${chat.title}`}
          checked={isSelected}
          onChange={toggle}
          className={`shrink-0 w-3.5 accent-green-700 cursor-pointer transition-all duration-200 ease-out starting:w-0 starting:opacity-0 ${dot ? 'mr-2' : ''}`}
        />
      )}
      {dot}
      <button
        {...holdProps}
        className="flex-1 min-w-0 text-left px-2 py-1.5 font-light truncate cursor-pointer select-none [-webkit-touch-callout:none]"
      >
        {chat.title}
      </button>

      {!isSelecting && <HoverMenu
        label='Chat options'
        triggerClass='block p-1 mr-1 rounded'
        menuClass='w-36'
        trigger={<MoreHorizontal strokeWidth={1} size={16} />}
      >
        <button onClick={() => pinChat(chat._id, !chat.pinned)} className={`${menuItemClass} hover:bg-hover`}>
          {chat.pinned ? <><PinOff {...iconProps} /> Unpin</> : <><Pin {...iconProps} /> Pin</>}
        </button>
        <button onClick={() => setTitleDraft(chat.title)} className={`${menuItemClass} hover:bg-hover`}>
          <PencilLine {...iconProps} /> Rename
        </button>
        <button onClick={() => openTagDialog([chat._id])} className={`${menuItemClass} hover:bg-hover`}>
          <Tag {...iconProps} /> Move to tag
        </button>
        <button onClick={select} className={`${menuItemClass} hover:bg-hover`}>
          <ListChecks {...iconProps} /> Select
        </button>
        <button onClick={handleDelete} className={`${menuItemClass} hover:bg-danger-bg text-danger`}>
          <Trash strokeWidth={1} size={14} /> Delete
        </button>
      </HoverMenu>}
    </div>
  )
})
