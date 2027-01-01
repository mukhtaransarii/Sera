import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { deleteChatsSchema } from '@/server/validation/tag'

// delete many chats
export async function DELETE(req: Request) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const result = deleteChatsSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    await Chat.deleteMany({ _id: { $in: result.data.chatIds }, userId: user.id })
    return Response.json({ success: true, message: "Chats deleted" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
