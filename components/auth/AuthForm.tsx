'use client'

import { useState } from "react"
import { useAuth } from "@/lib/store/useAuth"

const inputClass = "input"

// login + signup form, used in /login, /signup and LoginPopup
export default function AuthForm({ mode, onSwitch }: { mode: "login" | "signup"; onSwitch: () => void }) {
  const { login, signup } = useAuth()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isSignup = mode === "signup"
  const title = isSignup ? "Signup" : "Login"
  const isEmpty = !email || !password || (isSignup && !name)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    setError(isSignup ? await signup(name, email, password) : await login(email, password))
    setLoading(false)
  }

  const handleSwitch = () => {
    setError(null)
    onSwitch()
  }

  return (
    <div className="glass w-full max-w-md rounded-xl p-4 flex flex-col gap-4">

      <h2 className="text-xl font-medium tracking-tight text-ink">{title}</h2>

      {isSignup && (
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      )}

      <input
        type="email"
        placeholder="Enter you email e.g bbs@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={inputClass}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={inputClass}
      />

      {error && <p className="px-4 py-2 text-sm text-danger bg-danger-bg border border-danger/40 rounded-lg">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={loading || isEmpty}
        className="w-full bg-green-700 hover:bg-green-800 text-white font-light transition rounded-xl p-2.5 cursor-pointer disabled:opacity-50"
      >
        {loading ? "Loading..." : title}
      </button>

      <p className="text-xs text-muted text-center">
        {isSignup ? "Already have an account?" : "Don’t have an account?"}{" "}
        <span className="text-ink cursor-pointer" onClick={handleSwitch}>{isSignup ? "Login" : "Signup"}</span>
      </p>
    </div>
  )
}
