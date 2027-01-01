'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/store/useTheme'

export default function ThemeToggle() {
  const { toggleTheme } = useTheme()

  return (
    <button onClick={toggleTheme} aria-label='Change theme' title='Change theme' className='p-1.5 rounded-md text-ink hover:bg-hover transition cursor-pointer'>
      <Moon strokeWidth={1} size={18} className='dark:hidden' />
      <Sun strokeWidth={1} size={18} className='hidden dark:block' />
    </button>
  )
}
