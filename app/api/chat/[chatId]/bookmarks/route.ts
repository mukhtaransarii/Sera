import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { bookmarksSchema } from '@/server/validation/chat.schema'

// save all bookmarks of a chat
export async function PATCH(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { chatId } = await params
    const result = bookmarksSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId: user.id },
      { bookmarks: result.data.bookmarks },
      { returnDocument: 'after' }
    )

    if (!chat) return Response.json({ success: false, message: "Chat not found" }, { status: 404 })
    return Response.json({ success: true, message: "Bookmarks saved" })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
