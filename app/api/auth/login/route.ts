import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import User from '@/server/models/user'
import { connectDb } from '@/server/config/db'
import { setAuthCookie } from '@/server/middleware/auth'
import { loginSchema } from '@/server/validation/user'

// login
export async function POST(req: Request) {
  try {
    const result = loginSchema.safeParse(await req.json())
    if (!result.success) return Response.json({ success: false, message: result.error.issues[0].message }, { status: 400 })

    await connectDb()
    const { email, password } = result.data
    const user = await User.findOne({ email })
    if (!user) return Response.json({ success: false, message: 'Wrong email or password' }, { status: 400 })

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) return Response.json({ success: false, message: 'Wrong email or password' }, { status: 400 })

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: '7d' })
    await setAuthCookie(token)

    return Response.json({ success: true, message: 'user logged in successfully', user })
  } catch (error) {
    console.log(error)
    return Response.json({ success: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
