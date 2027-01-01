import Tag from '@/server/models/tag'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'
import { tagSchema } from '@/server/validation/tag'

// change tag name and color
export async function PATCH(req: Request, { params }: { params: Promise<{ tagId: string }> }) {
  try {
    const { user, error } = await authMiddleware()
    if (error) return error

    const { tagId } = await params
    const result = tagSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    const tag = await Tag.findOneAndUpdate({ _id: tagId, userId: user.id }, result.data, { returnDocument: 'after' })
    if (!tag) return Response.json({ success: false, message: "Tag not found" }, { status: 404 })

    return Response.json({ success: true, message: "Tag updated", tag })
  } catch {
    return Response.json({ success: false, message: "Something went wrong" }, { status: 500 })
  }
}
