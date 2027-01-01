import { Code, GraduationCap, Lightbulb, PenLine } from 'lucide-react'
import { useAuth } from '@/lib/store/useAuth'

const EXAMPLES = [
  { icon: GraduationCap, name: 'Learn', question: 'Explain how black holes work in simple words' },
  { icon: Code, name: 'Code', question: 'Write a JavaScript function to debounce user input, and explain it' },
  { icon: PenLine, name: 'Write', question: 'Write a short and polite email to ask for a day off' },
  { icon: Lightbulb, name: 'Ideas', question: 'Give me 5 small project ideas to practice programming' },
]

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// greeting + example questions, above the input of an empty chat. click on an example sends it
export default function NewChat({ onAsk, isHidden }: { onAsk: (question: string) => void; isHidden: boolean }) {
  const firstName = useAuth(s => s.user?.name?.trim().split(' ')[0])

  return (
    <div className="chat-note absolute bottom-full inset-x-0 px-4 pb-5 text-center transition duration-500 ease-out starting:opacity-0 starting:translate-y-2">
      <h2 className="text-2xl sm:text-3xl font-light text-ink truncate">{getGreeting()}{firstName && `, ${firstName}`}</h2>
      <p className="mt-1.5 text-sm text-muted">What do you want to explore today?</p>

      {/* mobile: one row, swipe to see more. hidden while typing, and on very low screens */}
      <div className={`mt-6 -mx-4 px-4 flex overflow-x-auto sm:grid sm:grid-cols-2 gap-2 transition duration-300 [@media(max-height:600px)]:hidden ${isHidden ? 'opacity-0 invisible' : ''}`}>
        {EXAMPLES.map(({ icon: Icon, name, question }) => (
          <button key={name} onClick={() => onAsk(question)} className="w-48 sm:w-auto shrink-0 flex flex-col items-start text-left p-3 rounded-2xl border border-line hover:bg-hover hover:border-faint transition cursor-pointer active:scale-[0.98]">
            <span className="flex items-center gap-1.5 text-xs font-normal text-ink">
              <Icon strokeWidth={1} size={14} className="text-accent" /> {name}
            </span>
            <span className="mt-1 text-xs text-muted line-clamp-2">{question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
