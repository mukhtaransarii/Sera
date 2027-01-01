import Chat from '@/server/models/chat'
import Tag from '@/server/models/tag'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// all chats with messages, for the export file
export async function GET() {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    await connectDb()
    const [chats, tags] = await Promise.all([
      Chat.find({ userId: user.id }).sort({ createdAt: -1 }),
      Tag.find({ userId: user.id }).sort({ createdAt: 1 })
    ])
    return Response.json({ success: true, message: "Chats exported", chats, tags })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
