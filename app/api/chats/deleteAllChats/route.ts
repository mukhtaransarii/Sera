import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// delete all chats of the user (tags are kept)
export async function DELETE() {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    await connectDb()
    await Chat.deleteMany({ userId: user.id })
    return Response.json({ success: true, message: "All chats deleted" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
