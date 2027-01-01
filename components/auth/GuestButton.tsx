import { MessageCircle } from "lucide-react"

export default function GuestButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="glass w-full max-w-md rounded-xl p-4 flex items-center justify-center gap-4 cursor-pointer" onClick={onClick}>
      <MessageCircle strokeWidth={0.8} size={16} />
      <p className="text-xs text-ink text-center">Continue as Guest</p>
    </div>
  )
}
