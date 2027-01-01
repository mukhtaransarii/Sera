'use client'

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import AuthForm from "@/components/auth/AuthForm"
import GuestButton from "@/components/auth/GuestButton"
import { useAuth } from "@/lib/store/useAuth"

export default function Signup() {
  const { user } = useAuth()
  const router = useRouter()

  // already logged in → go to chat
  useEffect(() => {
    if (user) router.replace("/chat")
  }, [user])

  if (user) return null

  return (
    <div className="min-h-dvh p-4 flex flex-col items-center justify-center gap-6">
      <AuthForm mode="signup" onSwitch={() => router.push("/login")} />

      <GuestButton onClick={() => router.push("/chat")} />
    </div>
  )
}
