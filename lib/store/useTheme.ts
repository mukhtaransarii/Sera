import { create } from "zustand"

export type Theme = 'light' | 'dark' | 'system'
type ThemeState = {
  theme: Theme // what the user chose
  isDark: boolean // what is on screen
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const isBrowser = typeof window !== 'undefined'
const systemDark = isBrowser ? matchMedia('(prefers-color-scheme: dark)') : null

// "dark" class on <html> decides the theme, app/(frontend)/layout.tsx adds it before the first paint
export const useTheme = create<ThemeState>((set, get) => ({
  theme: ((isBrowser && localStorage.getItem('theme')) || 'system') as Theme,
  isDark: isBrowser && document.documentElement.classList.contains('dark'),

  setTheme: (theme) => {
    const isDark = theme === 'dark' || (theme === 'system' && !!systemDark?.matches)
    document.documentElement.classList.toggle('dark', isDark)
    if (theme === 'system') localStorage.removeItem('theme')
    else localStorage.setItem('theme', theme)
    set({ theme, isDark })
  },

  toggleTheme: () => get().setTheme(get().isDark ? 'light' : 'dark'),
}))

// computer or phone changed its theme
systemDark?.addEventListener('change', () => {
  const { theme, setTheme } = useTheme.getState()
  if (theme === 'system') setTheme('system')
})
