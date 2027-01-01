'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, Trash2, Plus, Loader } from 'lucide-react'
import Dialog, { closeDialog } from '@/components/dialogs/Dialog'
import { useLocalStorage } from '@/lib/hooks/useLocalStorage'
import { validateApiKey } from '@/lib/api/chat'

type ApiKeyEntry = { label: string; key: string }

export default function ApiKeyDialog() {
  const [activeKey, setActiveKey] = useLocalStorage<string | null>('apiKey', null)
  const [savedKeys, setSavedKeys] = useLocalStorage<ApiKeyEntry[]>('savedApiKeys', [])

  // "add new key" form
  const [showAdd, setShowAdd] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [keyStatus, setKeyStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const resetForm = () => {
    setShowAdd(false)
    setNewKey('')
    setNewLabel('')
    setKeyStatus('idle')
  }

  const handleClose = () => {
    closeDialog()
    resetForm()
  }

  const handleAddKey = async () => {
    const key = newKey.trim()
    if (!key) return

    setKeyStatus('loading')
    const data = await validateApiKey(key)
    if (!data.success) return setKeyStatus('error')

    const label = newLabel.trim() || `Key ${savedKeys.length + 1}`
    setSavedKeys([...savedKeys, { label, key }])
    setActiveKey(key)
    setNewKey('')
    setNewLabel('')
    setKeyStatus('success')
    setTimeout(() => { setKeyStatus('idle'); setShowAdd(false) }, 1200)
  }

  const handleDeleteKey = (key: string) => {
    const updated = savedKeys.filter(k => k.key !== key)
    setSavedKeys(updated)
    if (activeKey === key) setActiveKey(updated[0]?.key ?? null)
  }

  return (
    <Dialog name="apiKey" title="API Keys" about="Use your own Groq key, it stays in this browser" onClose={handleClose}>
      {/* Saved keys list */}
      {savedKeys.length > 0 && (
        <div className="flex flex-col gap-2">

          <div className='flex items-center justify-between'>
            <p className="text-xs text-muted font-light">Saved Keys</p>

            {activeKey && (
              <button
                onClick={() => setActiveKey(null)}
                className="text-xs text-accent hover:underline cursor-pointer"
              >
                Unselect API Key
              </button>
            )}
          </div>

          {savedKeys.map((entry) => (
            <div
              key={entry.key}
              onClick={() => setActiveKey(entry.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-all ${
                activeKey === entry.key
                  ? 'border-accent/50 bg-accent/10'
                  : 'border-line hover:bg-hover'
              }`}
            >
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-light ${activeKey === entry.key ? 'text-accent' : 'text-ink'}`}>{entry.label}</p>
                <p className="text-xs text-faint truncate font-mono">{entry.key.slice(0, 8)}...{entry.key.slice(-4)}</p>
              </div>

              {activeKey === entry.key && <CheckCircle size={14} className="text-accent shrink-0" />}

              <button
                onClick={(e) => { e.stopPropagation(); handleDeleteKey(entry.key) }}
                className="shrink-0 p-1 hover:bg-danger-bg rounded cursor-pointer"
              >
                <Trash2 size={13} className="text-danger" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new key */}
      {showAdd ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted font-light">Add New Key</p>

          <input
            type="text"
            placeholder="Label (optional)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="input"
          />
          <input
            type="text"
            placeholder="gsk_..."
            value={newKey}
            onChange={(e) => { setNewKey(e.target.value); setKeyStatus('idle') }}
            className={`input ${
              keyStatus === 'error' ? 'border-danger/40 focus:ring-danger' :
              keyStatus === 'success' ? 'border-accent/50 focus:ring-accent' :
              'border-line focus:ring-accent'
            }`}
          />

          {/* Status messages */}
          {keyStatus === 'error' && (
            <div className="flex items-center gap-1.5 text-xs text-danger">
              <XCircle size={13} /> Invalid API key
            </div>
          )}
          {keyStatus === 'success' && (
            <div className="flex items-center gap-1.5 text-xs text-accent">
              <CheckCircle size={13} /> API key validated and saved!
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={resetForm}
              className="btn flex-1"
            >
              Cancel
            </button>
            <button
              onClick={handleAddKey}
              disabled={keyStatus === 'loading' || !newKey.trim()}
              className="btn btn-primary flex-1 flex items-center justify-center gap-1"
            >
              {keyStatus === 'loading' ? <><Loader size={12} className="animate-spin" /> Validating...</> : 'Validate & Save'}
            </button>
          </div>

          <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="text-xs text-accent text-right underline">
            Get a free Groq API key
          </a>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 text-xs border border-dashed border-line rounded-xl py-2.5 hover:bg-hover cursor-pointer text-muted"
        >
          <Plus size={14} /> Add New API Key
        </button>
      )}

      <div className="flex justify-end">
        <button onClick={handleClose} className="btn">Done</button>
      </div>
    </Dialog>
  )
}
