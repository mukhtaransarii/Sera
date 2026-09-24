import Groq from "groq-sdk"

const prompt = Buffer.from(process.env.SYSTEM_PROMPT!, "base64").toString("utf-8")

export const groqStream = async (
  message: string,
  history: { role: string; content: string }[],
  systemPrompt: string,
  model: string,
  apiKey: string,
  res: any
) => {
  const groq = new Groq({ apiKey: apiKey || process.env.GROQ_API_KEY })  // ← BYOK
  

  const { data: stream, response } = await groq.chat.completions.create({
    model: model || "llama-3.3-70b-versatile",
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
  res.setHeader("x-ratelimit-limit-requests",     h.get('x-ratelimit-limit-requests') ?? '')
  res.setHeader("x-ratelimit-limit-tokens",     h.get('x-ratelimit-limit-tokens') ?? '')
  res.setHeader("x-ratelimit-remaining-requests", h.get('x-ratelimit-remaining-requests') ?? '')
  res.setHeader("x-ratelimit-remaining-tokens", h.get('x-ratelimit-remaining-tokens') ?? '')
  res.setHeader("x-ratelimit-reset-requests",       h.get('x-ratelimit-reset-requests') ?? '')
  res.setHeader("x-ratelimit-reset-tokens",   h.get('x-ratelimit-reset-tokens') ?? '')


  res.setHeader("Content-Type", "text/plain; charset=utf-8")
  res.flushHeaders()

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? ""
    if (text) res.write(text)
  }
}
