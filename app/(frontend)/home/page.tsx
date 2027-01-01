'use client'

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function HomeReset() {
  const router = useRouter()

  useEffect(() => {
    localStorage.removeItem("hasVisited")
    router.replace("/")
  }, [])

  return null
}
