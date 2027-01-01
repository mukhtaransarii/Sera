import type { Bookmark } from '@/lib/types/types'

// scroll softly to an element and make it glow for a moment
const focusElement = (el: Element) => {
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ block: 'center', behavior: isReduced ? 'auto' : 'smooth' })
  el.animate(
    [{ backgroundColor: 'rgb(34 197 94 / 0.3)', boxShadow: '0 0 0 6px rgb(34 197 94 / 0.3)', offset: 0 }],
    { duration: 2500, easing: 'ease-in' }
  )
}

const getMessage = (index: number) => document.getElementById(`message-${index}`)

// from search: scroll to the exact place of the text inside a message
export const scrollToMessage = (index: number, query: string) => {
  const message = getMessage(index)
  if (!message) return

  const texts = document.createTreeWalker(message, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) {
    if (texts.currentNode.textContent?.toLowerCase().includes(query.toLowerCase())) {
      return focusElement(texts.currentNode.parentElement ?? message)
    }
  }
  focusElement(message)
}

// parts of a message that can have a bookmark: paragraph, list item, heading, code, table row
const BLOCKS = 'p, li, h1, h2, h3, h4, h5, h6, pre, tr'

export const getBookmarkElement = ({ messageIndex, blockIndex }: Bookmark) =>
  getMessage(messageIndex)?.querySelectorAll(BLOCKS)[blockIndex]

export const scrollToBookmark = (bookmark: Bookmark) => {
  const el = getBookmarkElement(bookmark)
  if (el) focusElement(el)
}

// clicked element → bookmark for that part of the chat
export const createBookmark = (clicked: Element): Bookmark | null => {
  const block = clicked.closest(BLOCKS)
  const message = block?.closest('[id^="message-"]')
  if (!block || !message) return null

  // text for the list. code block: only the code, without line numbers
  const copy = (block.matches('pre') ? block.querySelector('code') ?? block : block).cloneNode(true) as Element
  copy.querySelectorAll('.linenumber').forEach(n => n.remove())
  copy.querySelectorAll('th, td').forEach(cell => cell.append(' ')) // space between table cells

  return {
    _id: crypto.randomUUID(),
    messageIndex: Number(message.id.replace('message-', '')),
    blockIndex: [...message.querySelectorAll(BLOCKS)].indexOf(block),
    text: copy.textContent?.trim().slice(0, 80) || 'Bookmark'
  }
}
