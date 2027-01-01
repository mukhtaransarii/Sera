import { create } from 'zustand'

// true while the Home terminal turns into the chat send button
export const useIntro = create(() => ({ isPlaying: false }))
