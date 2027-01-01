import ChatScreen from '@/components/chat/ChatScreen'

// ChatScreen lives in the layout, so it stays mounted when /chat → /chat/:id
// (otherwise the stop button loses its AbortController on the first message)
export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ChatScreen />
      {children}
    </>
  )
}
