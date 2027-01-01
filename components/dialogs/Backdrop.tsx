'use client'

import { useEffect, useRef } from 'react'

type Props = {
  onClose: () => void
  isOpen?: boolean // false = close animation is playing
  className?: string
  children: React.ReactNode
}

// dark layer behind dialogs — closes on outside click and on Escape
export default function Backdrop({ onClose, isOpen = true, className = '', children }: Props) {
  const startedOutside = useRef(false) // so selecting text and releasing outside doesn't close

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  return (
    <div
      onPointerDown={(e) => { startedOutside.current = e.target === e.currentTarget }}
      onClick={(e) => { if (startedOutside.current && e.target === e.currentTarget) onClose() }}
      className={`fixed inset-0 z-50 flex justify-center bg-black/15 dark:bg-black/40
        transition duration-200 ease-out starting:opacity-0 ${isOpen ? '' : 'opacity-0 pointer-events-none'} ${className}`}
    >
      {children}
    </div>
  )
}
