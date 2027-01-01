'use client'

import { DialogPanel, openDialog } from '@/components/dialogs/Dialog'
import { useChatStore } from '@/lib/store/useChat'

// Groq said "limit reached" → ask for the user's own API key
export default function LimitDialog() {
  const isOpen = useChatStore(s => s.isLimitReached)
  const hasOwnKey = typeof window !== 'undefined' && !!localStorage.getItem('apiKey')

  const close = () => useChatStore.setState({ isLimitReached: false })

  const openKeys = () => {
    close()
    openDialog('apiKey')
  }

  return (
    <DialogPanel isOpen={isOpen} title={hasOwnKey ? 'Your API key reached its limit' : 'Free limit reached'} onClose={close}>
      <p className="text-sm text-muted leading-relaxed">
        {hasOwnKey
          ? 'Groq stopped this key for now. Wait a little, or use another API key.'
          : 'The free messages are used up for now. Add your own Groq API key to keep chatting. The key is free.'}
      </p>
      <div className="flex justify-end gap-2">
        <button onClick={close} className="btn">Later</button>
        <button onClick={openKeys} className="btn btn-primary">{hasOwnKey ? 'Change API key' : 'Add API key'}</button>
      </div>
    </DialogPanel>
  )
}
