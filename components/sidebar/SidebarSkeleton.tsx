const WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-5/6', 'w-3/5', 'w-2/5']

// gray moving lines, shown while chats are loading
export function ChatSkeleton() {
  return (
    <div role="status" aria-label="Loading chats" className="px-2 py-1 animate-pulse">
      {WIDTHS.map(width => (
        <div key={width} className="h-9 flex items-center">
          <div className={`h-3 rounded-full bg-ink/10 ${width}`} />
        </div>
      ))}
    </div>
  )
}

// whole sidebar, shown while the app checks login
export default function SidebarSkeleton() {
  return (
    <aside className="glass hidden md:flex flex-col gap-6 h-[calc(100dvh-1rem)] m-2 w-72 px-2 py-4 rounded-xl">
      <div className="mx-2 h-5 w-20 rounded-full bg-ink/10 animate-pulse" />
      <ChatSkeleton />
    </aside>
  )
}
