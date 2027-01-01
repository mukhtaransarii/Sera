'use client'

import { useState, memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useTheme } from '@/lib/store/useTheme'
import type { Messages } from '@/lib/types/types'
import { Copy, CopyCheck } from 'lucide-react'
import { Logo} from '@/components/layout/Logo'

interface Props {
  messages: Messages
  isStreaming?: boolean
}

function MessageBubble( { messages, isStreaming } : Props) {
  const isUser = messages.role === 'user';
  const isError = messages?.type === 'error';
  const [isCopied, setIsCopied] = useState(false);
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messages.content)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch (err) {
      console.error("Copy failed")
    }
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} my-2`}>
      
      {isUser && (
        <p className="glass max-w-[80%] text-[15px] leading-relaxed text-ink whitespace-pre-wrap wrap-anywhere px-4 py-2 rounded-xl">
          {messages.content}
        </p>
      )}

      {isError && <p className="w-fit px-4 py-2 text-sm font-light text-danger bg-danger-bg border border-danger/40 rounded-lg">{messages.content}</p>}

      {!isUser && !isError && (
        <div className="w-full min-w-0 max-w-none prose prose-neutral dark:prose-invert text-[15px] leading-7 font-light prose-headings:font-medium prose-headings:tracking-tight prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-strong:font-medium prose-a:font-normal prose-a:text-accent prose-pre:p-0 prose-pre:bg-transparent prose-pre:my-0 prose-code:before:hidden prose-code:after:hidden">
          <ReactMarkdown remarkPlugins={remarkPlugins} components={markdownComponents}>
            {messages.content}
          </ReactMarkdown>

          {/* Actions — the row is there from the start, so nothing jumps when the answer ends */}
          <div className='not-prose mt-2 h-6 flex items-center gap-1 text-xs text-muted'>
            <span className={isStreaming ? 'animate-pulse' : ''}><Logo /></span>
            {!isStreaming && (isCopied
              ? <span className='text-accent flex items-center gap-1'><CopyCheck size={24} strokeWidth={0.8} className='p-1' />Copied</span>
              : <Copy onClick={handleCopy} size={24} strokeWidth={0.8} className='p-1 rounded hover:bg-hover cursor-pointer' />)}
          </div>
        </div>
      )}
    </div>
  )
}

export default memo(MessageBubble);

// outside the component: if these are new on every render, React builds all code blocks again and they flicker
const remarkPlugins = [remarkGfm]
const markdownComponents = {
  code({ className, children }: any) {
    const match = /language-(\w+)/.exec(className || '')
    const code = String(children).replace(/\n$/, '')
    return match
      ? <CodeBlock language={match[1]} code={code} />
      : <code className="bg-hover text-ink px-1.5 py-0.5 rounded text-xs font-normal font-mono">{children}</code>
  },
}


const CodeBlock = memo(function CodeBlock({ language, code }: { language: string; code: string }) {
  const { isDark } = useTheme()
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="my-4 rounded-xl border border-line bg-page/50 overflow-hidden not-prose">
      <div className="flex items-center justify-between px-4 py-2 bg-hover border-b border-line">
        <span className="text-xs font-light text-muted font-mono">{language}</span>
        <button onClick={copy} className="flex items-center gap-1.5 font-sans text-xs font-light text-muted hover:text-ink transition-colors cursor-pointer">
          {copied
            ? <><CheckIcon className="text-accent" /><span className="text-accent">Copied</span></>
            : <><CopyIcon /><span>Copy</span></>}
        </button>
      </div>
      <SyntaxHighlighter style={isDark ? oneDark : oneLight} language={language} PreTag="div"
        customStyle={{ margin: 0, borderRadius: 0, fontSize: '13px', background: 'transparent' }}
        codeTagProps={{ style: { background: 'transparent' } }}
        showLineNumbers lineNumberStyle={{ color: 'var(--color-faint)', fontSize: '12px' }}>
        {code}
      </SyntaxHighlighter>
    </div>
  )
})

const CopyIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
)
const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)
