import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// save chat messages
export async function PATCH(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params
    const { messages } = await req.json()

    await connectDb()
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId: user.id },
      { messages },
      { returnDocument: 'after' }
    )

    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })
    return Response.json({ success: true, message: "Chat saved", chat })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
