import { create } from 'zustand'
import { defaultModel as fallbackModel, MODELS } from '@/lib/constants/models'

type ModelState = {
  model: string // used now
  defaultModel: string // from Settings, '' = keep the last used model
  setModel: (model: string) => void
  setDefaultModel: (model: string) => void
  resetModel: () => void // new chat → default model
}

// read from localStorage, only if this model still exists
const read = (key: string, fallback: string) => {
  const saved = typeof window === 'undefined' ? null : localStorage.getItem(key)
  return MODELS.some(m => m.value === saved) ? saved! : fallback
}

export const useModel = create<ModelState>((set, get) => ({
  model: read('model', fallbackModel),
  defaultModel: read('defaultModel', ''),

  setModel: (model) => {
    localStorage.setItem('model', model) // getSettings() reads it when a message is sent
    set({ model })
  },

  setDefaultModel: (defaultModel) => {
    localStorage.setItem('defaultModel', defaultModel)
    set({ defaultModel })
    get().resetModel()
  },

  resetModel: () => get().setModel(get().defaultModel || get().model),
}))

// saved model doesn't exist anymore → save the right one
if (typeof window !== 'undefined') localStorage.setItem('model', useModel.getState().model)
