'use client'

import { usePathname, useRouter } from 'next/navigation'
import { MoreHorizontal, X } from 'lucide-react'
import HoverMenu from '@/components/layout/HoverMenu'
import ConfirmButton from '@/components/sidebar/ConfirmButton'
import { openTagDialog } from '@/components/dialogs/TagDialog'
import { useChatStore } from '@/lib/store/useChat'

const buttonClass = 'px-1.5 py-1.5 rounded-md text-xs font-light hover:bg-hover cursor-pointer'
const menuItemClass = 'w-full text-left px-2 py-1.5 rounded-md text-xs font-light hover:bg-hover cursor-pointer'

const setSelected = (selectedIds: string[] | null) => useChatStore.setState({ selectedIds })

// shown in place of the search box while selecting chats
export default function SelectBar({ selectedIds, visibleIds }: { selectedIds: string[]; visibleIds: string[] }) {
  const { chats, deleteChats, pinChats } = useChatStore()
  const router = useRouter()
  const currentChatId = usePathname().split('/chat/')[1]

  const isAllSelected = visibleIds.every(id => selectedIds.includes(id))
  const isAllPinned = chats.filter(c => selectedIds.includes(c._id)).every(c => c.pinned)

  const handleDelete = () => {
    deleteChats(selectedIds)
    if (selectedIds.includes(currentChatId)) router.push('/chat')
  }

  return (
    <div className="relative z-10 h-9 flex items-center px-1 rounded-lg bg-hover border border-line transition duration-300 ease-out starting:opacity-0 starting:-translate-y-1">
      <button aria-label="Cancel select" onClick={() => setSelected(null)} className={buttonClass}>
        <X strokeWidth={1} size={16} />
      </button>
      <span className="flex-1 px-1 text-xs font-light text-muted whitespace-nowrap">{selectedIds.length} selected</span>

      <button onClick={() => openTagDialog(selectedIds)} className={buttonClass}>Move to</button>
      <ConfirmButton label="Delete selected chats" onConfirm={handleDelete} className="px-1.5 py-1.5 rounded-md">Delete</ConfirmButton>

      <HoverMenu label="More actions" triggerClass="block p-1.5 rounded-md" menuClass="w-32" trigger={<MoreHorizontal strokeWidth={1} size={16} />}>
        {!isAllSelected && <button onClick={() => setSelected([...new Set([...selectedIds, ...visibleIds])])} className={menuItemClass}>Select all</button>}
        <button onClick={() => setSelected(null)} className={menuItemClass}>Deselect all</button>
        <button onClick={() => pinChats(selectedIds, !isAllPinned)} className={menuItemClass}>{isAllPinned ? 'Unpin' : 'Pin'}</button>
      </HoverMenu>
    </div>
  )
}
