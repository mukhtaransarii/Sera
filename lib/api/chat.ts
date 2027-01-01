import { request } from '@/lib/api/request'
import type { Bookmark, Messages, RateLimits } from '@/lib/types/types'
import type { Settings } from '@/lib/storage'

// create new chat — server makes the title from the first message
export const createNewChat = (message: string, { guestId, model, apiKey }: Settings) =>
  request('/api/chat/createNewChat', 'POST', { message, guestId, model, apiKey })

// fetch all chats and tags, without messages
export const fetchAllChats = () => request('/api/chats/fetchAllChats')

// fetch messages of one chat
export const fetchMessages = (chatId: string) => request(`/api/chat/${chatId}/messages`)

// search in the messages of all chats
export const searchChatsApi = (query: string) => request(`/api/chats/searchChats?q=${encodeURIComponent(query)}`)

// all chats with messages
export const exportChatsApi = () => request('/api/chats/exportChats')

// save chat
export const saveChat = (chatId: string, messages: Messages[]) =>
  request(`/api/chat/${chatId}/save`, 'PATCH', { messages })

// delete chat
export const deleteChatApi = (chatId: string) => request(`/api/chat/${chatId}/delete`, 'DELETE')

// rename chat
export const renameChatApi = (chatId: string, title: string) =>
  request(`/api/chat/${chatId}/rename`, 'PATCH', { title })

// pin or unpin chat
export const pinChatApi = (chatId: string, pinned: boolean) =>
  request(`/api/chat/${chatId}/pin`, 'PATCH', { pinned })

// save all bookmarks of a chat
export const saveBookmarksApi = (chatId: string, bookmarks: Bookmark[]) =>
  request(`/api/chat/${chatId}/bookmarks`, 'PATCH', { bookmarks })

// many chats at once
export const deleteChatsApi = (chatIds: string[]) => request('/api/chats/deleteChats', 'DELETE', { chatIds })
export const deleteAllChatsApi = () => request('/api/chats/deleteAllChats', 'DELETE')
export const pinChatsApi = (chatIds: string[], pinned: boolean) =>
  request('/api/chats/pinChats', 'PATCH', { chatIds, pinned })
export const moveChatsApi = (chatIds: string[], tagId: string | null) =>
  request('/api/chats/moveChats', 'PATCH', { chatIds, tagId })

// validate API key
export const validateApiKey = (apiKey: string) => request('/api/validate-key', 'POST', { apiKey })

// doesn't use request(), because the answer comes in small pieces (stream), not as JSON
// 🔥 generate ai response — returns error text if failed, otherwise null
export const genAiResponse = async ({ message, history, settings, signal, onRateLimits, onLimitReached, onChunk }: {
  message: string
  history: Messages[] // old messages, so AI remembers the chat
  settings: Settings
  signal?: AbortSignal // for stop button
  onRateLimits: (rateLimits: RateLimits) => void
  onLimitReached: () => void // groq limit is used up
  onChunk: (chunk: string) => void // called for every small piece of the answer
}): Promise<string | null> => {
  try {
    const res = await fetch(`/api/chat/genAiResponse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history,
        model: settings.model,
        systemPrompt: settings.systemPrompt,
        apiKey: settings.apiKey
      }),
      signal
    });

    if (!res.ok) {
      if (res.status === 429) onLimitReached()
      const err = await res.json().catch(() => null);
      return err?.message ?? "Something went wrong.";
    }

    // read rate limits from this request's headers
    onRateLimits({
      limitRequests:     res.headers.get('x-ratelimit-limit-requests'),
      limitTokens:     res.headers.get('x-ratelimit-limit-tokens'),
      remainingRequests: res.headers.get('x-ratelimit-remaining-requests'),
      remainingTokens:       res.headers.get('x-ratelimit-remaining-tokens'),
      resetRequests:   res.headers.get('x-ratelimit-reset-requests'),
      resetTokens:   res.headers.get('x-ratelimit-reset-tokens'),
    })

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    while (true) {
      if (signal?.aborted) {
        reader.cancel();
        break;
      }
      const { done, value } = await reader.read();
      if (done) break;
      onChunk(decoder.decode(value, { stream: true })); // stream: true → don't break hindi/emoji split between chunks
    }
    return null
  } catch (error) {
    if (signal?.aborted) return null // user pressed stop, not an error
    console.log("Something went wrong", error)
    return "Something went wrong."
  }
};
