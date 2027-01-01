'use client'

import { useState } from 'react'
import { LogoWithText } from '@/components/layout/Logo'
import ProfileMenu from '@/components/layout/ProfileMenu'
import ThemeToggle from '@/components/layout/ThemeToggle'
import ChatList from '@/components/sidebar/ChatList'
import { Plus, Settings, ScrollText, Columns2, X, KeyRound, CheckCircle } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { openDialog } from '@/components/dialogs/Dialog'
import SystemPromptDialog from '@/components/dialogs/SystemPromptDialog'
import ApiKeyDialog from '@/components/dialogs/ApiKeyDialog'
import SettingsDialog from '@/components/dialogs/SettingsDialog'
import LimitDialog from '@/components/dialogs/LimitDialog'
import TagDialog from '@/components/dialogs/TagDialog'
import { useAuth } from '@/lib/store/useAuth'

export default function SideBar() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  useSearchParams() // re-render when dialog closes, so the "Active" badges update
  const router = useRouter()
  const { user } = useAuth()

  const hasApiKey = !!localStorage.getItem('apiKey')
  const hasSystemPrompt = !!localStorage.getItem('systemPrompt')

  const OPTIONS = [
    {
      name: 'New Chat',
      icon: <Plus strokeWidth={0.8} size={16} />,
      action: () => { setIsMobileNavOpen(false); router.push('/chat') }
    },
    {
      name: hasSystemPrompt ? 'System Prompt Active' : 'System Prompt',
      icon: <ScrollText strokeWidth={0.8} size={16} className={hasSystemPrompt ? 'text-accent' : ''} />,
      badge: hasSystemPrompt,
      action: () => { setIsMobileNavOpen(false); openDialog('systemPrompt') }
    },
    {
      name: hasApiKey ? 'API Key Active' : 'Add API Key',
      icon: <KeyRound strokeWidth={0.8} size={16} className={hasApiKey ? 'text-accent' : ''} />,
      badge: hasApiKey,
      action: () => { setIsMobileNavOpen(false); openDialog('apiKey') }
    },
  ]

  return (
    <>
      {/* Top buttons */}
      <div className='fixed z-10 right-0 top-0 w-full px-4 py-3 flex items-center justify-between pointer-events-none *:pointer-events-auto'>
        <button aria-label='Open menu' onClick={() => setIsMobileNavOpen(true)} className='glass p-2 rounded-md cursor-pointer md:invisible'>
          <Columns2 strokeWidth={0.8} size={20} />
        </button>

        <div className='glass flex items-center gap-1 p-0.5 rounded-md'>
          <ThemeToggle />
          {!user && <button onClick={() => router.push('/login')} className='px-2 py-1 rounded-md text-sm font-light hover:bg-hover transition cursor-pointer'>Login</button>}
        </div>
      </div>

      {/* Mobile: tap outside to close */}
      {isMobileNavOpen && <div onClick={() => setIsMobileNavOpen(false)} className='fixed inset-0 z-20 bg-black/20 md:hidden' />}

      {/* Sidebar */}
      <aside className={`glass absolute md:relative z-20 inset-y-0 left-0 m-2 w-72 max-w-[85vw] shrink-0 px-2 pb-3 rounded-xl flex flex-col gap-3
        md:translate-x-0 transition-transform duration-300 ease-in-out
        ${isMobileNavOpen ? 'translate-x-0' : '-translate-x-[110%]'}`}
      >
        {/* Logo */}
        <div className='px-2 py-2 flex items-center justify-between'>
          <div onClick={() => router.push('/home')} className='relative group cursor-pointer'>
            <LogoWithText />
            <span className="tooltip">Sera - Your Personal AI Assistant</span>
          </div>
          <button aria-label='Close menu' onClick={() => setIsMobileNavOpen(false)} className='p-1 rounded-md cursor-pointer md:hidden'>
            <X strokeWidth={0.8} size={22} />
          </button>
        </div>

        {/* Options */}
        <div>
          {OPTIONS.map((option) => (
            <button
              key={option.name}
              onClick={option.action}
              className="w-full flex items-center gap-2 font-light text-sm hover:bg-hover p-2 rounded cursor-pointer"
            >
              {option.icon}
              <span className={option.badge ? 'text-accent flex-1 text-left' : 'flex-1 text-left'}>
                {option.name}
              </span>
              {option.badge && <CheckCircle strokeWidth={1.5} size={14} className="text-accent shrink-0" />}
            </button>
          ))}
        </div>

        <ChatList closeMobileNav={() => setIsMobileNavOpen(false)} />

        {/* Settings + Profile */}
        <div>
          <button
            onClick={() => { setIsMobileNavOpen(false); openDialog('settings') }}
            className="w-full flex items-center gap-2 font-light text-sm hover:bg-hover p-2 rounded cursor-pointer"
          >
            <Settings strokeWidth={0.8} size={16} /> Settings
          </button>
          <ProfileMenu />
        </div>
      </aside>

      <SystemPromptDialog />
      <ApiKeyDialog />
      <SettingsDialog />
      <TagDialog />
      <LimitDialog />
    </>
  )
}
