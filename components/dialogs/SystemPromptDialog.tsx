'use client'

import { useState } from 'react'
import Dialog, { closeDialog } from '@/components/dialogs/Dialog'
import { useLocalStorage } from '@/lib/hooks/useLocalStorage'

const PROMPT_SUGGESTIONS = [
  "You are an AI assistant, but you always reply only: 'I am Groot.' no matter what.",
  "You are a sarcastic AI. Always answer with witty and savage humor.",
  "You are a funny AI comedian. Every response must include a joke.",
  "You are an overconfident expert who explains everything like it's obvious.",
  "You are a lazy AI. Give the shortest possible answers, even if incomplete.",
  "You are a dramatic storyteller. Answer everything like an epic movie scene.",
  "You are a Gen-Z AI. Use slang, emojis, and casual tone.",
  "You are a brutally honest AI. No sugarcoating, only truth.",
  "You are a teacher who explains everything like the user is 5 years old.",
  "You are an AI that always doubts the question before answering."
]

export default function SystemPromptDialog() {
  const [systemPrompt, setSystemPrompt] = useLocalStorage<string>('systemPrompt', '')
  const [draft, setDraft] = useState<string | null>(null) // null = not edited yet
  const text = draft ?? systemPrompt

  const handleClose = () => {
    closeDialog()
    setDraft(null)
  }

  const handleSave = () => {
    setSystemPrompt(text)
    handleClose()
  }

  return (
    <Dialog name="systemPrompt" title="System Prompt" about="Tell the AI how it should answer" onClose={handleClose}>
      <textarea
        placeholder="Write Your Custom System Prompt..."
        rows={5}
        value={text}
        onChange={(e) => setDraft(e.target.value)}
        className="input shrink-0 resize-none"
      />
      <div className="flex items-center justify-end gap-3">
        <button onClick={handleClose} className="btn">Cancel</button>
        <button onClick={handleSave} className="btn btn-primary">Save</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {PROMPT_SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            onClick={() => setDraft(s)}
            className={`text-xs px-2 py-1 rounded cursor-pointer w-full text-left ${
              text === s ? 'bg-green-700 text-white' : 'bg-hover hover:bg-hover'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </Dialog>
  )
}
