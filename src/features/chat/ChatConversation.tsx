import { Plus } from 'lucide-react'

import { ChatComposer } from './ChatComposer'
import { ChatMessageView } from './ChatMessage'
import type {
  ChatMessage,
  SerializableChatMessage,
  Citation,
  ResearchPaper,
} from './chat.types'

interface ChatConversationProps {
  title: string
  messages: (ChatMessage | SerializableChatMessage)[]
  input: string
  onInputChange: (value: string) => void
  onSend: (message: string) => void
  papers: ResearchPaper[]
  selectedPapers: string[]
  onSelectedPapersChange: (ids: string[]) => void
  onCitationClick: (citation: Citation) => void
  onNewChat: () => void
}

export function ChatConversation({
  title,
  messages,
  input,
  onInputChange,
  onSend,
  papers,
  selectedPapers,
  onSelectedPapersChange,
  onCitationClick,
  onNewChat,
}: ChatConversationProps) {
  return (
    <div className="chat-conversation">
      <header className="chat-conversation__header">
        <div>
          <span className="chat-conversation__eyebrow">
            RESEARCH SESSION
          </span>
          <h2>{title}</h2>
        </div>

        <button
          className="chat-new-button"
          onClick={onNewChat}
          title="New conversation"
        >
          <Plus size={16} />
          <span>New chat</span>
        </button>
      </header>

      <div className="chat-conversation__messages">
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
        <p>ResearchMate AI can make mistakes. Verify important information against the original papers.</p>
      </div>
    </div>
  )
}
