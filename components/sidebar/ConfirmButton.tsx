'use client'

import { useState } from 'react'

// needs 2 clicks: first click shows "Sure?", second click does it
export default function ConfirmButton({ label, onConfirm, disabled, className = '', children }: {
  label: string
  onConfirm: () => void
  disabled?: boolean
  className?: string
  children: React.ReactNode
}) {
  const [isAsking, setIsAsking] = useState(false)

  const handleClick = () => {
    if (isAsking) onConfirm()
    setIsAsking(!isAsking)
  }

  return (
    <button
      aria-label={isAsking ? `${label}, are you sure?` : label}
      title={label}
      disabled={disabled}
      onClick={handleClick}
      onBlur={() => setIsAsking(false)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setIsAsking(false)}
      className={`text-xs font-light text-danger hover:bg-danger-bg cursor-pointer disabled:opacity-40 disabled:cursor-default ${className}`}
    >
      {isAsking ? 'Sure?' : children}
    </button>
  )
}
