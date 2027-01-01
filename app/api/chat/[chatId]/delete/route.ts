import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// delete chat
export async function DELETE(_req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params

    await connectDb()
    const chat = await Chat.findOneAndDelete({ _id: chatId, userId: user.id })
    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })

    return Response.json({ success: true, message: "Chat deleted" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
