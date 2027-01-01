import Chat from '@/server/models/chat'
import Tag from '@/server/models/tag'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// delete tag — its chats are kept, only without a tag
export async function DELETE(_req: Request, { params }: { params: Promise<{ tagId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { tagId } = await params

    await connectDb()
    const tag = await Tag.findOneAndDelete({ _id: tagId, userId: user.id })
    if (!tag) return Response.json({ success: false, message: "Tag not found" }, { status: 404 })

    await Chat.updateMany({ tagId, userId: user.id }, { tagId: null })
    return Response.json({ success: true, message: "Tag deleted" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
