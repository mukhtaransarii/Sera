import { exportChatsApi } from '@/lib/api/chat'
import { useAuth } from '@/lib/store/useAuth'
import { useChatStore } from '@/lib/store/useChat'

// download all chats and tags as one JSON file — returns error text, or null if it worked
export const exportChats = async (): Promise<string | null> => {
  let { chats, tags } = useChatStore.getState()

  // logged in: get all messages from the server
  if (useAuth.getState().user) {
    const data = await exportChatsApi()
    if (!data.success) return data.message
    chats = data.chats
    tags = data.tags
  }

  const file = new Blob([JSON.stringify({ chats, tags }, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `sera-chats-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  return null
}
