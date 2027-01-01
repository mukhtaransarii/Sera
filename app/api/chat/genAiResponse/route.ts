import { streamAI } from '@/server/ai'
import { chatSchema } from '@/server/validation/chat.schema'

// chat
export async function POST(req: Request) {
  try {
    const result = chatSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    const { message, history, model, systemPrompt, apiKey } = result.data

    return await streamAI(message, history, systemPrompt, model, apiKey ?? '')
  } catch (err: any) {
    if (err?.status === 429) return Response.json({ success: false, message: "Rate limit exceeded" }, { status: 429 })
    if (err?.status === 401) return Response.json({ success: false, message: "Invalid API key" }, { status: 401 })
    if (err?.status === 503) return Response.json({ success: false, message: "AI is overloaded, try again" }, { status: 503 })
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
