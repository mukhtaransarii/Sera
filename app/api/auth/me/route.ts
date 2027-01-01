import User from '@/server/models/user'
import { connectDb } from '@/server/config/db'
import { authMiddleware } from '@/server/middleware/auth'

// who is logged in — name and email are shown in the sidebar
export async function GET() {
  const { user: login, error } = await authMiddleware()
  if (error) return error

  try {
    await connectDb()
    const user = await User.findById(login.id)
    if (!user) return Response.json({ success: false, message: 'User not found' }, { status: 401 })

    return Response.json({ success: true, message: 'token is valid', user })
  } catch (err) {
    console.log(err)
    // database problem: the token is still good, so don't show the user as logged out
    return Response.json({ success: true, message: 'token is valid', user: { _id: login.id, name: '', email: '' } })
  }
}
