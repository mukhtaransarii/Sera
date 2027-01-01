'use client'

import { useEffect, useState } from 'react'
import { getLimitKey, getRemaining } from '@/lib/rateLimits'
import { useChatStore } from '@/lib/store/useChat'
import { useModel } from '@/lib/store/useModel'

// how much of the groq limit is left for the selected model
export default function UsageBar() {
  const model = useModel(s => s.model)
  const allLimits = useChatStore(s => s.rateLimits)
  const limits = allLimits[getLimitKey(model, localStorage.getItem('apiKey'))]

  // draw again every 5 seconds, because the limit fills up with time
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 5000)
    return () => clearInterval(timer)
  }, [])

  if (!Number(limits?.limitRequests)) return null // no message sent with this model yet

  const rows = [
    { name: 'Req', about: 'Requests left today', limit: limits.limitRequests, remaining: getRemaining(limits.remainingRequests, limits.limitRequests, limits.resetRequests, limits.savedAt) },
    { name: 'Tok', about: 'Tokens left this minute', limit: limits.limitTokens, remaining: getRemaining(limits.remainingTokens, limits.limitTokens, limits.resetTokens, limits.savedAt) },
  ]

  return (
    <div aria-label="Usage" className="flex items-center gap-3 px-3 pb-2 only:pt-2 transition duration-300 starting:opacity-0">
      {rows.map(r => {
        const percent = (r.remaining / Number(r.limit)) * 100
        return (
          <div key={r.name} title={`${r.about}: ${r.remaining} / ${r.limit}`} className="flex items-center gap-1.5 text-[10px] leading-none text-muted">
            <span>{r.name}</span>
            <div className="w-12 h-0.5 rounded-full bg-hover overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-500 ${percent < 15 ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${percent}%` }} />
            </div>
            <span>{r.remaining}</span>
          </div>
        )
      })}
    </div>
  )
}
