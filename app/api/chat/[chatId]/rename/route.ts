import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// rename chat
export async function PATCH(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params
    const { title } = await req.json()

    if (!title?.trim()) return Response.json({ success: false, message: "Title required" }, { status: 400 })

    await connectDb()
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId: user.id },
      { title: title.trim() },
      { returnDocument: 'after' }
    )

    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })
    return Response.json({ success: true, message: "Chat renamed", chat })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
