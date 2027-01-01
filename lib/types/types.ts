import type { SavedLimits } from '@/lib/rateLimits'

export type Messages = {
  role: "user" | "model"
  content: string
  type?: "error"
}

export type Chat = {
  _id: string
  userId: string | null
  guestId: string | null
  title: string
  messages?: Messages[] // missing = not loaded yet, they load when the chat opens
  pinned?: boolean
  tagId?: string | null
  bookmarks?: Bookmark[]
}

// a place in a chat: which message, and which paragraph, list item, code... inside it
export type Bookmark = {
  _id: string
  messageIndex: number
  blockIndex: number
  text: string
}

// like a folder: one chat can be in one tag
export type Tag = {
  _id: string
  name: string
  color: string
}

export type RateLimits = {
  limitRequests: string | null
  limitTokens: string | null
  remainingRequests: string | null
  remainingTokens: string | null
  resetRequests: string | null
  resetTokens: string | null
}

export type ChatStore = {
  chats: Chat[]
  tags: Tag[]
  selectedIds: string[] | null // null = not selecting
  movingIds: string[] // chats to move in TagDialog
  jumpTo: { chatId: string; index: number; query: string } | null // message to scroll to, from search
  chatsLoaded: boolean
  failedChatId: string | null // messages of this chat could not load
  streamingId: string | null // chat that is getting an AI answer now
  rateLimits: SavedLimits // for the usage bar below the input box
  isLimitReached: boolean

  createChat: (message: string) => Promise<Chat | null>
  sendMessage: (chatId: string, message: string, signal?: AbortSignal) => Promise<void>

  regenerate: (chatId: string, signal?: AbortSignal) => Promise<void>

  loadChat: () => void
  loadMessages: (chatId: string) => Promise<void>
  deleteChat: (chatId: string) => void
  renameChat: (chatId: string, title: string) => void
  pinChat: (chatId: string, pinned: boolean) => void

  setBookmarks: (chatId: string, bookmarks: Bookmark[]) => void

  // many chats at once
  deleteChats: (chatIds: string[]) => void
  deleteAllChats: () => void
  pinChats: (chatIds: string[], pinned: boolean) => void
  moveChats: (chatIds: string[], tagId: string | null) => void

  createTag: (name: string, color: string) => Promise<{ tag?: Tag; error?: string }>
  updateTag: (tag: Tag) => void
  deleteTag: (tagId: string) => void
}


export type User = {
  _id: string
  name: string
  email: string
}

export type AuthState = {
  user: User | null
  loading: boolean

  signup: (name: string, email: string, password: string) => Promise<string | null>
  login: (email: string, password: string) => Promise<string | null>
  logout: () => Promise<void>
  me: () => Promise<void>
}
