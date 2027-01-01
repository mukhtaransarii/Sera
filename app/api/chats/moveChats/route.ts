import Chat from '@/server/models/chat'
import Tag from '@/server/models/tag'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { moveChatsSchema } from '@/server/validation/tag'

// move many chats to one tag (tagId null = no tag)
export async function PATCH(req: Request) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const result = moveChatsSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    const { chatIds, tagId } = result.data

    await connectDb()
    if (tagId && !await Tag.exists({ _id: tagId, userId: user.id })) {
      return Response.json({ success: false, message: "Tag not found" }, { status: 404 })
    }

    await Chat.updateMany({ _id: { $in: chatIds }, userId: user.id }, { tagId })
    return Response.json({ success: true, message: "Chats moved" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
