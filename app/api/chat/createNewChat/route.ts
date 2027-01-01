import Groq from "groq-sdk"
import { defaultModel } from '@/lib/constants/models'
import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { optionalAuth } from '@/server/middleware/auth'
import { createNewChatSchema } from '@/server/validation/chat.schema'

// create new chat
export async function POST(req: Request) {
  try {
    const user = await optionalAuth()
    const result = createNewChatSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    const { message, guestId, model, apiKey } = result.data

    if (!user && !guestId) return Response.json({ success: false, message: "guestId required" }, { status: 400 })

    // generate title using groq — if it fails (rate limit, invalid key) use "New Chat",
    // then genAiResponse shows the real error inside the chat
    let title = "New Chat"
    try {
      const groq = new Groq({ apiKey: apiKey || process.env.GROQ_API_KEY })
      const data = await groq.chat.completions.create({
        model: model || defaultModel,
        messages: [{ role: "user", content: `Create a short 3-5 word title for this message. Return only the title, no extra words: ${message}` }]
      })
      title = (data.choices[0]?.message?.content ?? "").trim().replace(/["']/g, '').split('\n')[0].trim() || "New Chat"
    } catch (err) {
      console.log("Title generation failed", err)
    }

    // guest user — no db
    if (!user) return Response.json({
      success: true,
      message: "New Guest Chat Created",
      chat: { _id: crypto.randomUUID(), guestId, title, messages: [], createdAt: Date.now() }
    })

    // logged in user — save to db
    await connectDb()
    const chat = await Chat.create({ userId: user.id, title, messages: [] })
    return Response.json({ success: true, message: "New Chat Created", chat })
  } catch (err) {
    console.log(err)
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
