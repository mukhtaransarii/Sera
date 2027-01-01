import { useRef } from 'react'

// press and hold (mouse or finger) → onHold, normal click → onClick
export function useHold(onHold: () => void, onClick: () => void, ms = 450) {
  const timer = useRef<number>(undefined)
  const isHeld = useRef(false)
  const isTouch = useRef(false)
  const start = useRef({ x: 0, y: 0 })

  const stop = () => clearTimeout(timer.current)

  return {
    onPointerDown: (e: React.PointerEvent) => {
      stop()
      isHeld.current = false
      isTouch.current = e.pointerType !== 'mouse'
      start.current = { x: e.clientX, y: e.clientY }
      if (e.button !== 0) return
      timer.current = window.setTimeout(() => { isHeld.current = true; onHold() }, ms)
    },
    onPointerMove: (e: React.PointerEvent) => { // moved more than 10px = not a hold
      if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) stop()
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop, // finger started to scroll
    onContextMenu: (e: React.MouseEvent) => { if (isTouch.current) e.preventDefault() }, // no phone menu on hold
    onClick: () => {
      if (isHeld.current) isHeld.current = false // this click is the end of the hold
      else onClick()
    },
  }
}
