import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// messages of one chat, loaded when the chat opens
export async function GET(_req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params

    await connectDb()
    const chat = await Chat.findOne({ _id: chatId, userId: user.id }).select('messages')
    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })

    return Response.json({ success: true, message: "Messages fetched", messages: chat.messages })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
