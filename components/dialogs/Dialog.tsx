'use client'

import { useSearchParams } from 'next/navigation'
import { X } from 'lucide-react'
import Backdrop from '@/components/dialogs/Backdrop'
import { usePresence } from '@/lib/hooks/usePresence'

type DialogName = 'systemPrompt' | 'apiKey' | 'settings' | 'tags'

// URL decides which dialog is open, like /chat?dialog=apiKey (no page load)
export const openDialog = (name: DialogName) => window.history.pushState(null, '', `?dialog=${name}`)
export const closeDialog = () => window.history.pushState(null, '', window.location.pathname)

type PanelProps = {
  isOpen: boolean
  title: string
  about?: string // small text under the title
  onClose: () => void
  children: React.ReactNode
}

// the look of every dialog: center on desktop, comes from the bottom on mobile
export function DialogPanel({ isOpen, title, about, onClose, children }: PanelProps) {
  const isMounted = usePresence(isOpen)

  return isMounted && (
    <Backdrop isOpen={isOpen} onClose={onClose} className="items-end sm:items-center p-2 sm:p-4">
      <div role="dialog" aria-label={title} className={`glass glass-solid w-full max-w-md max-h-[88dvh] rounded-xl flex flex-col overflow-hidden
        transition duration-200 ease-out starting:translate-y-6 sm:starting:translate-y-2 ${isOpen ? '' : 'translate-y-6 sm:translate-y-2'}`}>
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 pt-4 pb-3.5 border-b border-line">
          <div className="min-w-0">
            <h2 className="text-base font-medium tracking-tight text-ink">{title}</h2>
            {about && <p className="mt-0.5 text-xs text-muted">{about}</p>}
          </div>
          <button aria-label="Close dialog" onClick={onClose} className="shrink-0 -mr-1.5 p-1.5 rounded-full text-muted hover:text-ink hover:bg-hover transition cursor-pointer">
            <X strokeWidth={1.25} size={18} />
          </button>
        </div>
        <div className="p-5 flex flex-col gap-4 overflow-y-auto">{children}</div>
      </div>
    </Backdrop>
  )
}

// dialog that opens from the URL. onClose: give it when the dialog has a form to clear
export default function Dialog({ name, onClose = closeDialog, ...props }: Omit<PanelProps, 'isOpen' | 'onClose'> & { name: DialogName; onClose?: () => void }) {
  const isOpen = useSearchParams().get('dialog') === name
  return <DialogPanel isOpen={isOpen} onClose={onClose} {...props} />
}
