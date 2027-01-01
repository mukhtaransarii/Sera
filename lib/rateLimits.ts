import type { RateLimits } from '@/lib/types/types'

// limits are different for every model and API key, so each pair is saved alone
export type SavedLimits = Record<string, RateLimits & { savedAt: number }>

export const getLimitKey = (model: string, apiKey: string | null) => `${model}|${apiKey?.slice(-4) ?? ''}`

export const readLimits = (): SavedLimits => {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(localStorage.getItem('rateLimits') ?? '{}')
  } catch {
    return {}
  }
}

// groq sends the reset time like "2m59.5s" → milliseconds
const UNITS: Record<string, number> = { d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000, ms: 1 }
const toMs = (time: string | null) =>
  [...(time ?? '').matchAll(/([\d.]+)(ms|d|h|m|s)/g)].reduce((sum, [, n, unit]) => sum + Number(n) * UNITS[unit], 0)

// reset time is over → the limit is full again
export const getRemaining = (remaining: string | null, limit: string | null, reset: string | null, savedAt: number) =>
  Date.now() > savedAt + toMs(reset) ? Number(limit) : Number(remaining)
