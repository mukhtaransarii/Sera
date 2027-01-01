import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { pinChatsSchema } from '@/server/validation/tag'

// pin or unpin many chats
export async function PATCH(req: Request) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const result = pinChatsSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    const { chatIds, pinned } = result.data

    await connectDb()
    await Chat.updateMany({ _id: { $in: chatIds }, userId: user.id }, { pinned })
    return Response.json({ success: true, message: "Chats updated" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
