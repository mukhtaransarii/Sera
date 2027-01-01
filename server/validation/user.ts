import z from 'zod';

// these messages are shown in the login and signup form
const email = z.email("Enter a valid email")
const password = z.string().min(6, "Password must be 6 to 16 characters").max(16, "Password must be 6 to 16 characters")
const name = z.string().min(1, "Enter your name").max(25, "Name can be 25 characters at most")

export const loginSchema = z.object({ email, password })

export const singupSchema = z.object({ email, password, name })
