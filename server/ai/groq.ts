import Groq from "groq-sdk"
import { defaultModel } from "@/lib/constants/models"

export const groqStream = async (
  message: string,
  history: { role: string; content: string }[],
  systemPrompt: string,
  model: string,
  apiKey: string
): Promise<Response> => {
  // who Sera is — base64 text in .env
  const prompt = Buffer.from(process.env.SYSTEM_PROMPT ?? "", "base64").toString("utf-8")
  const groq = new Groq({ apiKey: apiKey || process.env.GROQ_API_KEY })  // ← BYOK

  const { data: stream, response } = await groq.chat.completions.create({
    model: model || defaultModel,
    stream: true,
    temperature: 0.5,
    max_completion_tokens: 4096,
    top_p: 1,
    stop: null,
    messages: [
      { role: "system" as const, content: prompt },
      ...(systemPrompt
        ? [{ role: "system" as const, content: systemPrompt }]
        : []),
      ...history.slice(-5).map(m => ({
        role: (m.role === "model"
          ? "assistant"
          : m.role) as "user" | "assistant",
        content: m.content
      })),
      { role: "user" as const, content: message }
    ]
  }).withResponse()

  const h = response.headers
  const encoder = new TextEncoder()
  let cancelled = false

  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (cancelled) return
          const text = chunk.choices[0]?.delta?.content ?? ""
          if (text) controller.enqueue(encoder.encode(text))
        }
      } catch {
        if (cancelled) return
        controller.enqueue(encoder.encode("\n[Something went wrong]"))
      }
      if (!cancelled) controller.close()
    },
    // user pressed stop → stop groq also
    cancel() {
      cancelled = true
      stream.controller.abort()
    }
  })

  return new Response(body, {
    headers: {
      "x-ratelimit-limit-requests":     h.get('x-ratelimit-limit-requests') ?? '',
      "x-ratelimit-limit-tokens":       h.get('x-ratelimit-limit-tokens') ?? '',
      "x-ratelimit-remaining-requests": h.get('x-ratelimit-remaining-requests') ?? '',
      "x-ratelimit-remaining-tokens":   h.get('x-ratelimit-remaining-tokens') ?? '',
      "x-ratelimit-reset-requests":     h.get('x-ratelimit-reset-requests') ?? '',
      "x-ratelimit-reset-tokens":       h.get('x-ratelimit-reset-tokens') ?? '',
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform" // no compression, so chunks arrive live
    }
  })
}
