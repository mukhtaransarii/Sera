import Chat from '@/server/models/chat'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { searchMessages } from '@/lib/search'

// search in the messages of all chats, like /api/chats/searchChats?q=hello
export async function GET(req: Request) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const query = new URL(req.url).searchParams.get('q')?.trim() ?? ''
    if (!query || query.length > 200) return Response.json({ success: false, message: "Search text must be 1 to 200 characters" }, { status: 400 })

    // \$& = use characters like . * ? as normal text
    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

    await connectDb()
    const chats = await Chat.find({ userId: user.id, 'messages.content': regex }).select('messages').lean()
    const results = chats.map(chat => ({ chatId: chat._id, matches: searchMessages(chat.messages, query) }))

    return Response.json({ success: true, message: "Search done", results })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
