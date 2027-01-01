'use client'

import { ChevronsUpDown, LogOut } from 'lucide-react'
import HoverMenu from '@/components/layout/HoverMenu'
import { useAuth } from '@/lib/store/useAuth'

// bottom of the sidebar: picture (first letter), name and email. Logout is inside the menu
export default function ProfileMenu() {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <HoverMenu
      side='top'
      label='Profile menu'
      triggerClass='w-full flex items-center gap-2.5 p-2 rounded-lg text-left'
      menuClass='w-40'
      trigger={<>
        <span className="shrink-0 size-8 flex items-center justify-center rounded-full bg-green-700 text-white text-sm font-normal uppercase">
          {(user.name || user.email || '?')[0]}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-normal truncate">{user.name}</span>
          <span className="block text-xs text-muted truncate">{user.email}</span>
        </span>
        <ChevronsUpDown strokeWidth={1} size={14} className="shrink-0 text-muted" />
      </>}
    >
      <button onClick={logout} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-danger hover:bg-danger-bg cursor-pointer">
        <LogOut strokeWidth={1} size={14} /> Logout
      </button>
    </HoverMenu>
  )
}
