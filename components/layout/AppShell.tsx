'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import SideBar from '@/components/layout/SideBar'
import SidebarSkeleton from '@/components/sidebar/SidebarSkeleton'
import Terminal from '@/components/home/Terminal'
import { useAuth } from '@/lib/store/useAuth'
import { useIntro } from '@/lib/store/useIntro'

// wraps every page: checks login, then shows sidebar + page
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, me } = useAuth()
  const isIntro = useIntro(s => s.isPlaying)
  const pathname = usePathname()
  const isHome = pathname === '/'

  // check login once, when the app opens
  useEffect(() => { me() }, [])

  // guest needs a guestId, logged in user doesn't (runs again after login and logout)
  useEffect(() => {
    if (loading) return
    if (user) {
      localStorage.removeItem('guestId')
    } else if (!localStorage.getItem('guestId')) {
      localStorage.setItem('guestId', crypto.randomUUID())
    }
  }, [user, loading])

  // Home doesn't need login, so show it at once (google can read it)
  const isReady = !loading || isHome

  return (
    <>
      {isReady ? (
        <div className={`h-dvh flex flex-col md:flex-row ${isIntro ? 'intro' : ''}`}>
          {!isHome && pathname !== '/login' && pathname !== '/signup' && <SideBar />}

          <div className='flex-1 min-w-0'>
            {children}
          </div>
        </div>
      ) : pathname.startsWith('/chat') && !isIntro && <SidebarSkeleton />}

      {/* stays on screen from Home to chat, until its animation is done */}
      {(isHome || isIntro) && <Terminal />}
    </>
  )
}
