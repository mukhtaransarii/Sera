import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// pin or unpin chat
export async function PATCH(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params
    const { pinned } = await req.json()

    if (typeof pinned !== 'boolean') return Response.json({ success: false, message: "pinned must be true or false" }, { status: 400 })

    await connectDb()
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId: user.id },
      { pinned },
      { returnDocument: 'after' }
    )

    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })
    return Response.json({ success: true, message: pinned ? "Chat pinned" : "Chat unpinned", chat })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
