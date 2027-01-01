'use client'

import { useEffect, useState } from "react"
import AuthForm from "@/components/auth/AuthForm"
import Backdrop from "@/components/dialogs/Backdrop"
import GuestButton from "@/components/auth/GuestButton"
import { useAuth } from "@/lib/store/useAuth"

export default function LoginPopup() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<"login" | "signup">("login")

  // show once to guests, after 2.5 seconds (when the Home animation is done)
  useEffect(() => {
    if (localStorage.getItem("isAlertClosed") || user) return
    setTimeout(() => setIsOpen(true), 2500)
  }, [])

  const handleClose = () => {
    localStorage.setItem("isAlertClosed", "true")
    setIsOpen(false)
  }

  return isOpen && !user && (
    <Backdrop onClose={handleClose} className="flex-col items-center p-4 gap-6">
      <AuthForm mode={mode} onSwitch={() => setMode(mode === "login" ? "signup" : "login")} />

      <GuestButton onClick={handleClose} />
    </Backdrop>
  )
}
