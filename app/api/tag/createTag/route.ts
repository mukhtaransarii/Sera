import Tag from '@/server/models/tag'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { tagSchema } from '@/server/validation/tag'

// create tag
export async function POST(req: Request) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const result = tagSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    const tag = await Tag.create({ userId: user.id, ...result.data })
    return Response.json({ success: true, message: "Tag created", tag })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
