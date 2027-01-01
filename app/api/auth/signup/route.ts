import jwt from 'jsonwebtoken'
import User from '@/server/models/user'
import { connectDb } from '@/server/config/db'
import { setAuthCookie } from '@/server/middleware/auth'
import { singupSchema } from '@/server/validation/user'

// signup
export async function POST(req: Request) {
  try {
    const result = singupSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    const { name, email, password } = result.data
    const user = new User({ name, email, password })
    await user.save()

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: '7d' })
    await setAuthCookie(token)

    return Response.json({ success: true, message: 'user creates successfully', user })
  } catch (error: any) {
    if (error.code === 11000) return Response.json({ success: false, message: 'Email is already registered' }, { status: 409 })
    console.log(error)
    return Response.json({ success: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
