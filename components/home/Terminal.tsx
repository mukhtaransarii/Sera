'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CornerDownLeft } from 'lucide-react'
import LiquidMetal from '@/components/ui/LiquidMetal'
import MetalButton, { MetalFace } from '@/components/ui/MetalButton'
import { playIntro } from '@/lib/introAnimation'
import { playSound } from '@/lib/sound'
import { useIntro } from '@/lib/store/useIntro'

const COMMAND = 'npx start @sera'
const OUTPUT = ['waking up sera...', 'loading models...', 'ready. ask me anything']

// liquid metal terminal: types the command, then Enter or Run starts Sera
// and the terminal turns into the send button of the chat
export default function Terminal() {
  const [typed, setTyped] = useState(0) // letters of COMMAND on screen
  const [lines, setLines] = useState(0) // lines of OUTPUT on screen
  const [isRunning, setIsRunning] = useState(false)
  const router = useRouter()
  const boxRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<HTMLDivElement>(null)

  // type the command, letter by letter
  useEffect(() => {
    if (typed >= COMMAND.length) return
    const timer = setTimeout(() => {
      setTyped(typed + 1)
      // browsers block sound until the first click or key press
      if (navigator.userActivation?.hasBeenActive) playSound('key')
    }, typed === 0 ? 900 : 50 + Math.random() * 80)
    return () => clearTimeout(timer)
  }, [typed])

  // after Run: show the output line by line, then start
  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(() => {
      if (lines === OUTPUT.length) return openChat()
      setLines(lines + 1)
      playSound('key')
    }, lines === OUTPUT.length ? 450 : 300)
    return () => clearTimeout(timer)
  }, [isRunning, lines])

  // open the chat behind the terminal, then play the animation over it
  const openChat = async () => {
    localStorage.setItem('hasVisited', 'true')
    useIntro.setState({ isPlaying: true })
    router.push('/chat')

    const cleanUp = await playIntro(boxRef.current!, contentRef.current!, faceRef.current!)
    useIntro.setState({ isPlaying: false }) // removes this terminal
    requestAnimationFrame(cleanUp)
  }

  const run = () => {
    if (isRunning) return
    setTyped(COMMAND.length)
    setIsRunning(true)
    playSound('run')
    router.prefetch('/chat')
  }

  // Enter works from anywhere on the page, but not when another button has focus
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target as Element).closest?.('button, a')) run()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isRunning])

  return (
    <div ref={boxRef} className="fixed z-30 inset-0 m-auto w-[min(575px,90vw,68dvh)] h-[max(20rem,min(575px,90vw,68dvh))]">
      <LiquidMetal wave={5} rim={12} className="size-full rounded-[52px]">
        <div ref={contentRef} className="absolute inset-0 p-8 sm:p-12 flex flex-col">
          <div className="font-mono text-xs sm:text-[11.5px] font-normal leading-5 sm:leading-6 text-white text-shadow-[0_0_6px_rgb(0_0_0/0.9),0_1px_2px_rgb(0_0_0/0.8)]">
            <div className="flex gap-1.5 mb-3.5">
              {[1, 2, 3].map(i => <span key={i} className="size-1.75 rounded-full bg-white/50" />)}
            </div>
            <p className="opacity-75">you@sera ~ zsh</p>
            <p className="opacity-75"># best with a curious mind</p>
            <p>
              <span className="opacity-75">~ $ </span>{COMMAND.slice(0, typed)}
              {!isRunning && <Cursor />}
            </p>
            {OUTPUT.slice(0, lines).map((line, i) => (
              <p key={line} className="transition duration-300 starting:opacity-0">
                <span className="opacity-75">{i === OUTPUT.length - 1 ? '✓' : '›'} </span>{line}
                {i === lines - 1 && <Cursor />}
              </p>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between p-2 pl-4 rounded-2xl bg-white/80 text-sm text-neutral-500">
            <p className="flex items-center gap-1.5">
              <span className="hidden sm:inline">Press</span>
              <kbd className="hidden sm:inline px-2 py-1 rounded-md bg-neutral-200/70 font-mono text-[13px] font-normal text-neutral-800">return ⏎</kbd>
              <span className="hidden sm:inline">to run</span>
              <span className="sm:hidden">Tap to run</span>
            </p>
            <MetalButton onClick={run} disabled={isRunning} className="h-9 w-20 rounded-[10px]">
              Run <CornerDownLeft strokeWidth={1.5} size={14} />
            </MetalButton>
          </div>
        </div>

        {/* seen only at the end, when the terminal is the send button */}
        <div ref={faceRef} aria-hidden className="absolute inset-[3px] rounded-full opacity-0 pointer-events-none">
          <MetalFace><CornerDownLeft strokeWidth={1.5} size={16} className="opacity-40" /></MetalFace>
        </div>
      </LiquidMetal>
    </div>
  )
}

const Cursor = () => <span className="inline-block w-[0.6em] h-[1.15em] ml-px align-text-bottom bg-white animate-blink" />
