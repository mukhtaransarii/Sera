import { cookies } from 'next/headers'

// logout
export async function GET() {
  (await cookies()).delete('token')
  return Response.json({ success: true, message: 'Logged out successfully' })
}
