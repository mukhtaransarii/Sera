'use client'

import { useEffect, useRef, useState } from 'react'
import { usePresence } from '@/lib/hooks/usePresence'

type Props = {
  label: string // for screen readers
  trigger: React.ReactNode // what the button shows
  triggerClass?: string
  menuClass?: string
  side?: 'top' | 'auto' // auto = opens down, or up when there is no space below
  align?: 'left' | 'right'
  children: React.ReactNode
}

// small menu: opens on hover with a mouse, on tap with a finger
export default function HoverMenu({ label, trigger, triggerClass = '', menuClass = '', side = 'auto', align = 'right', children }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const isMounted = usePresence(isOpen)
  const [openUp, setOpenUp] = useState(side === 'top')
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  const isHovering = useRef(false)

  // small delay, so the menu doesn't flicker when the mouse only passes over
  const setOpen = (open: boolean, delay = 0) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (open && side === 'auto' && ref.current) {
        const { top, bottom } = ref.current.getBoundingClientRect()
        setOpenUp(window.innerHeight - bottom < 260 && top > window.innerHeight / 2)
      }
      setIsOpen(open)
    }, delay)
  }

  const handleHover = (e: React.PointerEvent, hovering: boolean) => {
    if (e.pointerType !== 'mouse') return // finger uses onClick
    isHovering.current = hovering
    setOpen(hovering, hovering ? 100 : 200)
  }

  // close on outside click and on Escape
  useEffect(() => {
    if (!isOpen) return
    const handlePointer = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }

    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  return (
    <div ref={ref} className="relative shrink-0" onPointerEnter={(e) => handleHover(e, true)} onPointerLeave={(e) => handleHover(e, false)}>
      <button
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setOpen(isHovering.current || !isOpen)} // mouse: already open by hover, keep it open
        className={`group/menu cursor-pointer hover:bg-hover transition ${triggerClass}`}
      >
        {trigger}
      </button>

      {/* any click inside the menu also closes it */}
      {isMounted && (
        <div onClick={() => setOpen(false)} className={`absolute z-30 ${align === 'right' ? 'right-0' : 'left-0'} ${openUp ? 'bottom-full pb-1' : 'top-full pt-1'} ${isOpen ? '' : 'pointer-events-none'}`}>
          <div className={`glass glass-solid rounded-lg p-1 transition duration-200 ease-out starting:opacity-0 starting:scale-95 ${isOpen ? '' : 'opacity-0 scale-95'} ${menuClass}`}>
            {children}
          </div>
        </div>
      )}
    </div>
  )
}
