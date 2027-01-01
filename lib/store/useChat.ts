import { create } from "zustand"
import { createNewChat, genAiResponse, fetchAllChats, fetchMessages, saveChat, deleteAllChatsApi, deleteChatApi, renameChatApi, pinChatApi, deleteChatsApi, pinChatsApi, moveChatsApi, saveBookmarksApi } from "@/lib/api/chat"
import { createTagApi, updateTagApi, deleteTagApi } from '@/lib/api/tag'
import { useAuth } from '@/lib/store/useAuth'
import { getLimitKey, readLimits } from '@/lib/rateLimits'
import { getSettings } from '@/lib/storage'
import type { ChatStore, Chat, Messages, Tag } from "@/lib/types/types"

// add new messages at the end of one chat
const addMessages = (chats: Chat[], chatId: string, messages: Messages[]) =>
  chats.map(c => c._id === chatId ? { ...c, messages: [...(c.messages ?? []), ...messages] } : c)

// replace the last message of one chat
const updateLastMsg = (chats: Chat[], chatId: string, message: Messages) =>
  chats.map(c => c._id === chatId ? { ...c, messages: [...(c.messages ?? []).slice(0, -1), message] } : c)

// change some fields of some chats
const updateChats = (chats: Chat[], chatIds: string[], changes: Partial<Chat>) =>
  chats.map(c => chatIds.includes(c._id) ? { ...c, ...changes } : c)

let loadedUserId: string | null = null // whose chats are loaded (null = guest)

const isLoggedIn = () => !!useAuth.getState().user

export const useChatStore = create<ChatStore>((set, get) => ({
  chats: [],
  tags: [],
  selectedIds: null,
  movingIds: [],
  jumpTo: null,
  chatsLoaded: false,
  failedChatId: null,
  streamingId: null,
  rateLimits: readLimits(),
  isLimitReached: false,

  // create an empty chat and show it in the sidebar
  createChat: async (message) => {
    const data = await createNewChat(message, getSettings())
    if (!data.success) return null

    set(s => ({ chats: [data.chat, ...s.chats] }))
    return data.chat
  },

  // send message and get the AI answer
  sendMessage: async (chatId, message, signal) => {
    const oldMessages = get().chats.find(c => c._id === chatId)?.messages
    if (!oldMessages) return // not loaded yet, saving now would delete the old messages

    // 1. show user message + empty AI message
    set(s => ({
      streamingId: chatId,
      chats: addMessages(s.chats, chatId, [
        { role: "user", content: message },
        { role: "model", content: "" }
      ])
    }))

    // 2. fill the empty AI message, piece by piece
    const settings = getSettings()
    let answer = ""
    let timer: ReturnType<typeof setTimeout> | undefined
    const error = await genAiResponse({
      message,
      history: oldMessages.filter(m => m.type !== "error"),
      settings,
      signal,
      onRateLimits: (limits) => {
        const key = getLimitKey(settings.model, settings.apiKey)
        const rateLimits = { ...get().rateLimits, [key]: { ...limits, savedAt: Date.now() } }
        localStorage.setItem("rateLimits", JSON.stringify(rateLimits)) // stays after refresh
        set({ rateLimits })
      },
      onLimitReached: () => set({ isLimitReached: true }), // opens LimitDialog
      onChunk: (chunk) => {
        answer += chunk
        // chunks come very fast, so show them together every 40ms
        timer ??= setTimeout(() => {
          timer = undefined
          set(s => ({ chats: updateLastMsg(s.chats, chatId, { role: "model", content: answer }) }))
        }, 40)
      }
    })

    clearTimeout(timer)

    // 3. finish — show the error only if no answer came
    const lastMsg: Messages = error && !answer
      ? { role: "model", content: error, type: "error" }
      : { role: "model", content: answer }
    set(s => ({ streamingId: null, chats: updateLastMsg(s.chats, chatId, lastMsg) }))

    // 4. save
    const { chats } = get()
    if (isLoggedIn()) await saveChat(chatId, chats.find(c => c._id === chatId)?.messages ?? [])
    else saveGuest()
  },

  // remove the last answer and ask again
  regenerate: async (chatId, signal) => {
    const chat = get().chats.find(c => c._id === chatId)
    const messages = chat?.messages ?? []
    const index = messages.map(m => m.role).lastIndexOf("user")
    if (!chat || index < 0) return

    // bookmarks inside the old answer go away with it
    const bookmarks = chat.bookmarks ?? []
    const keptBookmarks = bookmarks.filter(b => b.messageIndex <= index)

    set(s => ({ chats: updateChats(s.chats, [chatId], { messages: messages.slice(0, index), bookmarks: keptBookmarks }) }))
    await get().sendMessage(chatId, messages[index].content, signal)

    // no new answer (limit, error, stopped) → put the old answer back
    const answer = get().chats.find(c => c._id === chatId)?.messages?.at(-1)
    const oldAnswer = messages.at(-1)
    const isFailed = !answer?.content || answer.type === "error"
    if (isFailed && oldAnswer?.role === "model" && oldAnswer.type !== "error") {
      set(s => ({ chats: updateChats(s.chats, [chatId], { messages, bookmarks }) }))
      save(() => saveChat(chatId, messages))
    } else if (keptBookmarks.length < bookmarks.length) {
      get().setBookmarks(chatId, keptBookmarks)
    }
  },

  loadChat: async () => {
    if (get().streamingId) return

    // login or logout → old chats are from another account
    const userId = useAuth.getState().user?._id ?? null
    if (userId !== loadedUserId) set({ chats: [], tags: [], selectedIds: null, chatsLoaded: false })
    loadedUserId = userId

    try {
      if (isLoggedIn()) {
        const data = await fetchAllChats()
        if (data.success) set(s => ({
          // keep messages that are already loaded
          chats: data.chats.map((chat: Chat) => ({ ...chat, messages: s.chats.find(c => c._id === chat._id)?.messages })),
          tags: data.tags,
          selectedIds: null
        }))
      } else {
        set({
          chats: JSON.parse(localStorage.getItem("guestChats") ?? "[]"),
          tags: JSON.parse(localStorage.getItem("guestTags") ?? "[]"),
          selectedIds: null
        })
      }
    } catch {
      set({ chats: [], tags: [], selectedIds: null })
    }
    set({ chatsLoaded: true })
  },

  loadMessages: async (chatId) => {
    set({ failedChatId: null })
    const data = await fetchMessages(chatId)
    if (!data.success) return set({ failedChatId: chatId })

    set(s => ({ chats: s.chats.map(c => c._id === chatId && !c.messages ? { ...c, messages: data.messages } : c) }))
  },

  // all actions below: 1. change the screen at once  2. save it
  deleteChat: (chatId) => {
    set(s => ({ chats: s.chats.filter(c => c._id !== chatId) }))
    save(() => deleteChatApi(chatId))
  },

  renameChat: (chatId, title) => {
    set(s => ({ chats: updateChats(s.chats, [chatId], { title }) }))
    save(() => renameChatApi(chatId, title))
  },

  pinChat: (chatId, pinned) => {
    set(s => ({ chats: updateChats(s.chats, [chatId], { pinned }) }))
    save(() => pinChatApi(chatId, pinned))
  },

  setBookmarks: (chatId, bookmarks) => {
    set(s => ({ chats: updateChats(s.chats, [chatId], { bookmarks }) }))
    save(() => saveBookmarksApi(chatId, bookmarks))
  },

  deleteChats: (chatIds) => {
    set(s => ({ chats: s.chats.filter(c => !chatIds.includes(c._id)), selectedIds: null }))
    save(() => deleteChatsApi(chatIds))
  },

  deleteAllChats: () => {
    set({ chats: [], selectedIds: null })
    save(deleteAllChatsApi)
  },

  pinChats: (chatIds, pinned) => {
    set(s => ({ chats: updateChats(s.chats, chatIds, { pinned }), selectedIds: null }))
    save(() => pinChatsApi(chatIds, pinned))
  },

  moveChats: (chatIds, tagId) => {
    set(s => ({ chats: updateChats(s.chats, chatIds, { tagId }), selectedIds: null }))
    save(() => moveChatsApi(chatIds, tagId))
  },

  // waits for the API, because the server makes the tag id
  createTag: async (name, color) => {
    let tag: Tag = { _id: crypto.randomUUID(), name, color }
    if (isLoggedIn()) {
      const data = await createTagApi(name, color)
      if (!data.success) return { error: data.message }
      tag = data.tag
    }
    set(s => ({ tags: [...s.tags, tag] }))
    if (!isLoggedIn()) saveGuest()
    return { tag }
  },

  updateTag: (tag) => {
    set(s => ({ tags: s.tags.map(t => t._id === tag._id ? tag : t) }))
    save(() => updateTagApi(tag))
  },

  deleteTag: (tagId) => {
    set(s => ({
      tags: s.tags.filter(t => t._id !== tagId),
      chats: s.chats.map(c => c.tagId === tagId ? { ...c, tagId: null } : c)
    }))
    save(() => deleteTagApi(tagId))
  },
}))

const saveGuest = () => {
  const { chats, tags } = useChatStore.getState()
  localStorage.setItem("guestChats", JSON.stringify(chats))
  localStorage.setItem("guestTags", JSON.stringify(tags))
}

// logged in → API (if it fails, load the real data again), guest → localStorage
const save = async (callApi: () => Promise<{ success: boolean }>) => {
  if (!isLoggedIn()) return saveGuest()
  const data = await callApi()
  if (!data.success) useChatStore.getState().loadChat()
}
