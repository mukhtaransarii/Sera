import { useEffect, type RefObject } from 'react'

// while the AI writes: glide to the bottom a little every frame, so the text moves up softly.
// stops when the user scrolls up, starts again when the user comes back to the bottom
export function useAutoScroll(ref: RefObject<HTMLDivElement | null>, isStreaming: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || !isStreaming) return

    const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let isFollowing = true
    let isTouching = false
    let isEnding = false
    let position = el.scrollTop // own number, because scrollTop can round it
    let lastTop = el.scrollTop

    const getGap = () => el.scrollHeight - el.clientHeight - el.scrollTop

    let lastTime = performance.now()

    const glide = (time: number) => {
      const ms = Math.max(0, time - lastTime)
      lastTime = time

      if (isFollowing && !isTouching) {
        if (Math.abs(position - el.scrollTop) > 2) position = el.scrollTop
        const bottom = el.scrollHeight - el.clientHeight
        const gap = bottom - position
        if (gap > 0) {
          position = isReduced ? bottom : Math.min(bottom, position + Math.max(0.5, gap * (1 - Math.exp(-ms / 130)))) // same speed on slow and fast screens
          el.scrollTop = position
        }
      }
      // answer finished → stop when we reach the bottom
      if (isEnding && (!isFollowing || getGap() < 1)) return removeEvents()
      requestAnimationFrame(glide)
    }

    const handleWheel = (e: WheelEvent) => { if (e.deltaY < 0) isFollowing = false }
    const handleScroll = () => {
      if (el.scrollTop < lastTop - 2 && getGap() > 10) isFollowing = false
      if (el.scrollTop > lastTop && getGap() < 80) isFollowing = true // 80: the text grows while the user scrolls down
      lastTop = el.scrollTop
    }
    const handleTouchStart = () => { isTouching = true }
    const handleTouchEnd = () => { isTouching = false; isFollowing = getGap() < 30 }

    el.addEventListener('wheel', handleWheel, { passive: true })
    el.addEventListener('scroll', handleScroll, { passive: true })
    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchend', handleTouchEnd)
    el.addEventListener('touchcancel', handleTouchEnd)
    const removeEvents = () => {
      el.removeEventListener('wheel', handleWheel)
      el.removeEventListener('scroll', handleScroll)
      el.removeEventListener('touchstart', handleTouchStart)
      el.removeEventListener('touchend', handleTouchEnd)
      el.removeEventListener('touchcancel', handleTouchEnd)
    }

    requestAnimationFrame(glide)
    return () => { isEnding = true }
  }, [isStreaming])
}
