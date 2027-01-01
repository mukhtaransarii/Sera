'use client'

import { useEffect, useRef } from 'react'
import ChatTools from '@/components/chat/ChatTools'
import UsageBar from '@/components/chat/UsageBar'
import HoverMenu from '@/components/layout/HoverMenu'
import NewChat from '@/components/chat/NewChat'
import MetalButton from '@/components/ui/MetalButton'
import { MODELS } from '@/lib/constants/models'
import { ChevronUp, CornerDownLeft, Square } from 'lucide-react'

export default function InputBox({ inputValue, setInputValue, handleSend, handleAbort, model, setModel, isNew, isLoading, chat, isPicking, setIsPicking, handleRegenerate }: any) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const selected = MODELS.find(m => m.value === model)

  useEffect(() => {
    if (!ref.current) return
    ref.current.style.height = 'auto'
    ref.current.style.height = Math.min(ref.current.scrollHeight, 10 * 24) + 'px'
  }, [inputValue])

  return (
    <div className={`absolute z-10 w-full max-w-2xl px-4 transition-all duration-500 ease-out
      ${isNew ? 'bottom-1/2 translate-y-1/2' : 'bottom-0 translate-y-0'}
    `}>
      {isNew && !isLoading && <NewChat onAsk={handleSend} isHidden={!!inputValue} />}

      {/* one line high, grows when the text is longer */}
      <div className="chat-input glass flex items-end gap-1 p-1.5 pl-4 rounded-3xl">
        <textarea 
          ref={ref}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent)
            if (e.key === 'Enter' && !e.shiftKey && !isMobile) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="How can I help you?"
          rows={1}
          className="flex-1 min-w-0 py-1.5 leading-6 focus:outline-none resize-none overflow-y-auto bg-transparent font-light text-ink placeholder:text-faint placeholder:whitespace-nowrap"
        />

        {/* Model DropDown */}
        <HoverMenu
          side='top'
          label='Select model'
          triggerClass='h-9 text-xs font-light text-muted flex items-center gap-1 rounded-full px-2.5'
          menuClass='w-44'
          trigger={<>
            <span className='max-w-20 sm:max-w-none truncate'>{selected?.alias}</span>
            <ChevronUp strokeWidth={0.8} size={16} className='transition group-aria-expanded/menu:rotate-180' />
          </>}
        >
          {MODELS.map((m) => (
            <button key={m.value} onClick={() => setModel(m.value)}
              className={`w-full text-left flex flex-col px-2 py-1 rounded-md hover:bg-hover cursor-pointer ${model === m.value ? 'bg-hover' : ''}`}>
              <span className='text-xs text-ink font-light leading-none'>{m.alias}</span>
              <span className='text-[10px] text-muted font-light'>{m.about}</span>
            </button>
          ))}
        </HoverMenu>

        {/* Send Button (last in the row, the Home animation ends on it) */}
        <MetalButton
          onClick={() => isLoading ? handleAbort() : handleSend()}
          isBusy={isLoading}
          aria-label={isLoading ? 'Stop' : 'Send'}
          className="size-9 rounded-full"
          disabled={!inputValue && !isLoading}
        >
          {isLoading ? <Square fill='currentColor' strokeWidth={0} size={12} className='drop-shadow-[0_0_2px_#000]' /> : <CornerDownLeft strokeWidth={1.5} size={16} />}
        </MetalButton>
      </div>

      {/* Bar below: chat tools + usage, or help while adding a bookmark */}
      <div className="mt-2 flex justify-center">
        {isPicking ? (
          <p className="h-8 flex items-center gap-2 text-xs text-muted transition duration-300 starting:opacity-0">
            Click any text in the chat to bookmark it.
            <button onClick={() => setIsPicking(false)} className="text-accent font-normal cursor-pointer">Cancel</button>
          </p>
        ) : (
          <div className="glass px-0.5 flex flex-col items-center rounded-full empty:hidden">
            {chat?.messages?.length > 0 && 
              <ChatTools chat={chat} onAddBookmark={() => setIsPicking(true)} onRegenerate={handleRegenerate} isLoading={isLoading} />
            }
            {/* <UsageBar /> */}
          </div>
        )}
      </div>

      <p className="chat-note py-2 text-[11px] text-faint text-center"><mark className='text-accent bg-transparent'>Sera</mark> can make mistakes, So study hard and make your own better LLM.</p>
    </div>
  )
}
