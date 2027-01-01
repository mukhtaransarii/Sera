'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Dialog, { closeDialog, openDialog } from '@/components/dialogs/Dialog'
import ConfirmButton from '@/components/sidebar/ConfirmButton'
import { MODELS } from '@/lib/constants/models'
import { exportChats } from '@/lib/exportChats'
import { useAuth } from '@/lib/store/useAuth'
import { useChatStore } from '@/lib/store/useChat'
import { useModel } from '@/lib/store/useModel'
import { useTheme, type Theme } from '@/lib/store/useTheme'

const THEMES: { value: Theme; name: string }[] = [
  { value: 'light', name: 'Light' },
  { value: 'dark', name: 'Dark' },
  { value: 'system', name: 'System' },
]

export default function SettingsDialog() {
  const { theme, setTheme } = useTheme()
  const { defaultModel, setDefaultModel } = useModel()
  const { user, logout } = useAuth()
  const hasChats = useChatStore(s => s.chats.length > 0)
  const deleteAllChats = useChatStore(s => s.deleteAllChats)
  const router = useRouter()

  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    closeDialog()
    setError(null)
  }

  const handleExport = async () => {
    setIsExporting(true)
    setError(await exportChats())
    setIsExporting(false)
  }

  const handleDeleteAll = () => {
    deleteAllChats()
    handleClose()
    router.push('/chat')
  }

  const handleAccount = () => {
    handleClose()
    if (user) logout()
    else router.push('/login')
  }

  return (
    <Dialog name="settings" title="Settings" onClose={handleClose}>
      <Section title="General">
        <Row title="Theme" about="Light or dark look">
          <div className="flex p-0.5 rounded-lg bg-hover">
            {THEMES.map(t => (
              <button
                key={t.value}
                aria-pressed={theme === t.value}
                onClick={() => setTheme(t.value)}
                className={`px-2.5 py-1 rounded-md text-xs cursor-pointer transition duration-200 ${theme === t.value ? 'bg-green-700 text-white' : 'text-muted hover:text-ink'}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="AI">
        <Row title="Default model" about="For every new chat">
          <select
            aria-label="Default model"
            value={defaultModel}
            onChange={(e) => setDefaultModel(e.target.value)}
            className="max-w-36 px-2 py-1.5 rounded-lg bg-page border border-line text-base sm:text-xs outline-none cursor-pointer focus:ring-1 focus:ring-accent"
          >
            <option value="">Last used</option>
            {MODELS.map(m => <option key={m.value} value={m.value}>{m.alias}</option>)}
          </select>
        </Row>
        <Row title="System prompt" about="How the AI should answer">
          <button onClick={() => openDialog('systemPrompt')} className="btn">Edit</button>
        </Row>
        <Row title="API keys" about="Use your own Groq key">
          <button onClick={() => openDialog('apiKey')} className="btn">Manage</button>
        </Row>
      </Section>

      <Section title="Data">
        <Row title="Export chats" about="Download as a JSON file">
          <button onClick={handleExport} disabled={!hasChats || isExporting} className="btn">{isExporting ? 'Exporting...' : 'Export'}</button>
        </Row>
        <Row title="Delete all chats" about="This can't be undone">
          <ConfirmButton label="Delete all chats" onConfirm={handleDeleteAll} disabled={!hasChats} className="btn">Delete all</ConfirmButton>
        </Row>
      </Section>

      <Section title="Account">
        <Row title={user ? user.name : 'Guest'} about={user ? user.email : 'Login to save your chats'}>
          <button onClick={handleAccount} className="btn">{user ? 'Log out' : 'Log in'}</button>
        </Row>
      </Section>

      {error && <p className="text-xs text-danger">{error}</p>}
    </Dialog>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 text-xs font-medium text-muted">{title}</h3>
      <div className="rounded-xl border border-line divide-y divide-line">{children}</div>
    </section>
  )
}

// one setting: text on the left, control on the right
function Row({ title, about, children }: { title: string; about: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-normal truncate">{title}</p>
        <p className="text-xs text-muted truncate">{about}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
