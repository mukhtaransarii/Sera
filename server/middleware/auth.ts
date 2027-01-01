import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'

type AuthResult =
  | { user: { id: string }; error?: undefined }
  | { user?: undefined; error: Response }

// login required — returns the user, or the 401 response to send back
export const authMiddleware = async (): Promise<AuthResult> => {
  const token = (await cookies()).get('token')?.value
  if (!token) return { error: Response.json({ success: false, message: 'token is missing' }, { status: 401 }) }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }
    return { user: { id: payload.id } }
  } catch (error: any) {
    return { error: Response.json({ success: false, message: 'Not Authorized', error: error.message }, { status: 401 }) }
  }
}

// login optional — no token or invalid token = guest
export const optionalAuth = async (): Promise<{ id: string } | null> => {
  const { user } = await authMiddleware()
  return user ?? null
}

// save login token in cookie
export const setAuthCookie = async (token: string) => {
  (await cookies()).set('token', token, {
    httpOnly: true,        // JS can't access → prevents XSS
    secure: process.env.NODE_ENV === 'production', // true for HTTPS, and false for HTTP
    sameSite: 'strict',    // CSRF protection, frontend and backend are on the same domain now
    path: '/',
    maxAge: 7 * 24 * 60 * 60 // 7 days (seconds here, not ms like express)
  })
}
