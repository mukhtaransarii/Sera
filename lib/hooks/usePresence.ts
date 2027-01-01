import { useEffect, useState } from 'react'

// keeps something on screen a little longer after it closes, so the close animation can play
export function usePresence(isOpen: boolean, ms = 200) {
  const [isMounted, setIsMounted] = useState(isOpen)

  useEffect(() => {
    if (isOpen) return setIsMounted(true)
    const timer = setTimeout(() => setIsMounted(false), ms)
    return () => clearTimeout(timer)
  }, [isOpen, ms])

  return isOpen || isMounted
}
