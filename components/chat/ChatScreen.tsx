'use client'

import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { useRouter, useParams } from "next/navigation"
import MessageBubble from '@/components/chat/MessageBubble'
import InputBox from '@/components/chat/InputBox'
import LoginPopup from '@/components/auth/LoginPopup'
import { useAutoScroll } from '@/lib/hooks/useAutoScroll'
import { useAuth } from '@/lib/store/useAuth'
import { createBookmark, getBookmarkElement, scrollToMessage } from '@/lib/scroll'
import { useChatStore } from '@/lib/store/useChat'
import { useModel } from '@/lib/store/useModel'
import { Logo } from '@/components/layout/Logo'

export default function ChatScreen() {
  const [inputValue, setInputValue] = useState('')
  const { model, setModel, resetModel } = useModel()

  const { chats, chatsLoaded, failedChatId, streamingId, loadChat, loadMessages, createChat, sendMessage, regenerate, setBookmarks } = useChatStore()
  const { user } = useAuth()
  const router = useRouter()
  const { id } = useParams<{ id?: string }>()
  
  // URL decides which chat is open (/chat has no id → new chat screen)
  const currentChat = chats.find(c => c._id === id)
  const messages = currentChat?.messages ?? []

  // load chats, and load again after login or logout
  useEffect(() => { loadChat() }, [user])

  // load messages when a chat opens
  const needsMessages = !!currentChat && !currentChat.messages
  useEffect(() => { if (id && needsMessages) loadMessages(id) }, [id, needsMessages])

  // new chat starts with the default model from Settings
  useEffect(() => { if (!id) resetModel() }, [id])

  // open a chat at the last message, and follow the AI answer while it is written
  const scrollRef = useRef<HTMLDivElement>(null)
  const hasMessages = messages.length > 0
  const isStreaming = !!id && streamingId === id
  useLayoutEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight) }, [id, hasMessages])
  useAutoScroll(scrollRef, isStreaming && hasMessages)

  // opened from search → scroll to that message
  const jumpTo = useChatStore(s => s.jumpTo)
  useEffect(() => {
    if (!jumpTo || jumpTo.chatId !== id || !hasMessages) return
    scrollToMessage(jumpTo.index, jumpTo.query)
    useChatStore.setState({ jumpTo: null })
  }, [jumpTo, id, hasMessages])

  // show a bookmark icon on every bookmarked place
  const bookmarks = currentChat?.bookmarks
  useEffect(() => {
    const marked = new Set(bookmarks?.map(getBookmarkElement))
    document.querySelectorAll('[data-bookmark]').forEach(el => { if (!marked.has(el)) el.removeAttribute('data-bookmark') })
    marked.forEach(el => el?.setAttribute('data-bookmark', ''))
  }, [bookmarks, messages])

  // add bookmark: next click on a text bookmarks it (click on a bookmarked text removes it)
  const [isPicking, setIsPicking] = useState(false)
  useEffect(() => setIsPicking(false), [id])
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsPicking(false) }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  const handlePick = (e: React.MouseEvent) => {
    if (!isPicking || !currentChat) return
    e.preventDefault() // don't open links or press copy
    e.stopPropagation()

    const picked = createBookmark(e.target as Element)
    if (!picked) return
    const old = currentChat.bookmarks ?? []
    const others = old.filter(b => b.messageIndex !== picked.messageIndex || b.blockIndex !== picked.blockIndex)
    setBookmarks(currentChat._id, others.length < old.length ? others : [...old, picked])
    setIsPicking(false)
  }

  // chat is in the URL, but it is not loaded yet
  const isLoadingChat = currentChat ? needsMessages : !!id && !chatsLoaded
  const isNew = !isLoadingChat && !hasMessages

  const controllerRef = useRef<AbortController | null>(null)

  // sends the input text, or an example question from the new chat screen
  const handleSend = async (message: string = inputValue) => {
    if (!message.trim() || streamingId || isLoadingChat) return

    setInputValue('')

    controllerRef.current?.abort()
    controllerRef.current = new AbortController()

    // first message → create chat and change URL to /chat/:id
    const chat = currentChat ?? await createChat(message)
    if (!chat) return
    if (!currentChat) router.push(`/chat/${chat._id}`)

    // get the AI answer
    await sendMessage(chat._id, message, controllerRef.current.signal)
  }

  // new answer for the last message
  const handleRegenerate = () => {
    if (!id || streamingId) return
    controllerRef.current = new AbortController()
    regenerate(id, controllerRef.current.signal)
  }

  const handleAbort = () => controllerRef.current?.abort()

  return (
    <div className="relative w-full h-full flex flex-col items-center">
      {/* full height, so messages scroll behind the glass input */}
      {hasMessages && (
        <div ref={scrollRef} onClickCapture={handlePick} className={`fade-bottom absolute inset-0 overflow-y-auto [overflow-anchor:none] ${isPicking ? 'picking' : ''}`}>
          <div className="max-w-2xl mx-auto px-4 pt-16 pb-44">
            {messages.map((m, i) => (
              <div key={i} id={`message-${i}`}>
                <MessageBubble messages={m} isStreaming={isStreaming && i === messages.length - 1} />
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoadingChat && (
        <div className="absolute inset-0 flex items-center justify-center text-sm font-light text-muted">
          {failedChatId === id
            ? <p>Could not load this chat. <button onClick={() => loadMessages(id!)} className="text-accent cursor-pointer">Try again</button></p>
            : <span className="animate-pulse"><Logo /></span>}
        </div>
      )}

      <InputBox
        inputValue={inputValue}
        setInputValue={setInputValue}
        handleSend={handleSend}
        handleAbort={handleAbort}
        model={model}
        setModel={setModel}
        isNew={isNew}
        isLoading={!!streamingId}
        chat={currentChat}
        isPicking={isPicking}
        setIsPicking={setIsPicking}
        handleRegenerate={handleRegenerate}
      />

      <LoginPopup />
    </div>
  )
}
