import { useEffect, useRef } from 'react'

import { ChatComposer } from './ChatComposer'
import { ChatMessageView } from './ChatMessage'

import type {
  ChatMessage,
  SerializableChatMessage,
  Citation,
  ResearchPaper,
} from './chat.types'

interface ChatConversationProps {
  messages: (ChatMessage | SerializableChatMessage)[]
  input: string
  onInputChange: (value: string) => void
  onSend: (message: string) => void
  papers: ResearchPaper[]
  selectedPapers: string[]
  onSelectedPapersChange: (ids: string[]) => void
  onCitationClick: (citation: Citation) => void
}

export function ChatConversation({
  messages,
  input,
  onInputChange,
  onSend,
  papers,
  selectedPapers,
  onSelectedPapersChange,
  onCitationClick,
}: ChatConversationProps) {
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Scroll to the latest message whenever the conversation changes.
  useEffect(() => {
    const container = messagesContainerRef.current

    if (!container) return

    container.scrollTop = container.scrollHeight
  }, [messages])

  return (
    <div className="chat-conversation">
      <div
        className="chat-conversation__messages"
        ref={messagesContainerRef}
      >
        {messages.map((message) => (
          <ChatMessageView
            key={message.id}
            message={message}
            papers={papers}
            onCitationClick={onCitationClick}
          />
        ))}
      </div>

      <div className="chat-conversation__composer">
        <ChatComposer
          value={input}
          onChange={onInputChange}
          onSend={onSend}
          papers={papers}
          selectedPapers={selectedPapers}
          onSelectedPapersChange={onSelectedPapersChange}
          compact
        />

        <p>
          ResearchMate AI can make mistakes. Verify important information against the original papers.
        </p>
      </div>
    </div>
  )
}