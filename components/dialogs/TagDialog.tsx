'use client'

import { useState } from 'react'
import { PencilLine, Trash2 } from 'lucide-react'
import Dialog, { closeDialog, openDialog } from '@/components/dialogs/Dialog'
import ConfirmButton from '@/components/sidebar/ConfirmButton'
import { TAG_COLORS } from '@/lib/constants/tagColors'
import { useChatStore } from '@/lib/store/useChat'
import type { Tag } from '@/lib/types/types'

// with chatIds: choose a tag for these chats. without: only manage tags
export const openTagDialog = (chatIds: string[] = []) => {
  useChatStore.setState({ movingIds: chatIds })
  openDialog('tags')
}

export default function TagDialog() {
  const { tags, movingIds, createTag, updateTag, deleteTag, moveChats } = useChatStore()
  const [editing, setEditing] = useState<Tag | null>(null) // null = form makes a new tag
  const [name, setName] = useState('')
  const [color, setColor] = useState(TAG_COLORS[0])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isMoving = movingIds.length > 0

  // tag = edit this tag, null = empty form
  const fillForm = (tag: Tag | null) => {
    setEditing(tag)
    setName(tag?.name ?? '')
    setColor(tag?.color ?? TAG_COLORS[0])
    setError(null)
  }

  const handleClose = () => {
    closeDialog()
    fillForm(null)
  }

  const handleMove = (tagId: string | null) => {
    moveChats(movingIds, tagId)
    handleClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || loading) return

    if (editing) {
      updateTag({ ...editing, name: name.trim(), color })
      return handleClose()
    }

    setLoading(true)
    const { tag, error } = await createTag(name.trim(), color)
    setLoading(false)
    if (!tag) return setError(error ?? 'Something went wrong')

    if (isMoving) handleMove(tag._id)
    else handleClose()
  }

  return (
    <Dialog name="tags" title={isMoving ? `Move ${movingIds.length} ${movingIds.length === 1 ? 'chat' : 'chats'} to` : 'Tags'} about="A tag works like a folder for chats" onClose={handleClose}>
      {/* Tag list */}
      <div className="flex flex-col gap-1">
        {!tags.length && <p className="text-sm font-light text-muted">No tags yet. Make one below.</p>}

        {tags.map(tag => (
          <div key={tag._id} className="flex items-center gap-1 rounded-lg hover:bg-hover pr-1">
            <button
              onClick={() => isMoving ? handleMove(tag._id) : fillForm(tag)}
              className="flex-1 min-w-0 flex items-center gap-2 p-2 text-sm font-light text-left cursor-pointer"
            >
              <span className="shrink-0 size-2.5 rounded-full" style={{ background: tag.color }} />
              <span className="truncate">{tag.name}</span>
            </button>
            <button aria-label={`Edit ${tag.name}`} onClick={() => fillForm(tag)} className="shrink-0 p-1.5 rounded hover:bg-hover cursor-pointer">
              <PencilLine strokeWidth={1} size={14} />
            </button>
            <ConfirmButton
              label={`Delete ${tag.name} (chats are kept)`}
              onConfirm={() => { deleteTag(tag._id); if (editing?._id === tag._id) fillForm(null) }}
              className="shrink-0 p-1.5 rounded"
            >
              <Trash2 strokeWidth={1} size={14} />
            </ConfirmButton>
          </div>
        ))}

        {isMoving && (
          <button onClick={() => handleMove(null)} className="flex items-center gap-2 p-2 rounded-lg text-sm font-light text-muted hover:bg-hover cursor-pointer">
            <span className="size-2.5 rounded-full border border-faint" /> No tag
          </button>
        )}
      </div>

      {/* New tag / edit tag */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-3 border-t border-line">
        <p className="text-xs text-muted font-light">{editing ? 'Edit tag' : 'New tag'}</p>
        <input
          aria-label="Tag name"
          placeholder="Tag name"
          maxLength={25}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
        />
        <div className="flex gap-3 px-1">
          {TAG_COLORS.map(c => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={`size-5 rounded-full cursor-pointer ${color === c ? 'ring-2 ring-ink ring-offset-2 ring-offset-page' : ''}`}
              style={{ background: c }}
            />
          ))}
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={editing ? () => fillForm(null) : handleClose} className="btn">
            {editing ? 'Cancel' : 'Close'}
          </button>
          <button disabled={!name.trim() || loading} className="btn btn-primary">
            {editing ? 'Save' : isMoving ? 'Create and move' : 'Create'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
