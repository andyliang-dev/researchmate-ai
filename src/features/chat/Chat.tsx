
import { useState } from 'react'
import { ChatWelcome } from './ChatWelcome'
import { ChatConversation } from './ChatConversation'
import { SourcesPanel } from './SourcesPanel'
import {
  mockCitations,
  mockConversations,
  mockPapers,
} from './chat.data'
import type { ChatMessage, Citation } from './chat.types'
import './chat.css'

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [selectedPapers, setSelectedPapers] = useState<string[]>([
    'paper-1',
    'paper-2',
  ])
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [input, setInput] = useState('')
  const [conversationTitle, setConversationTitle] = useState('New conversation')

  const isConversationStarted = messages.length > 0

  const sendMessage = (message: string) => {
    const trimmed = message.trim()
    if (!trimmed) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setMessages((current) => [...current, userMessage])
    setConversationTitle(trimmed.slice(0, 48))
    setInput('')

    // Temporary demonstration response.
    // Replace this with a request to the backend RAG endpoint.
    window.setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: (
          <>
            <p>
              Based on the selected research papers, the key idea is that
              modern retrieval-augmented systems combine information retrieval
              with generative language models.
            </p>

            <p>
              The Transformer architecture introduced a mechanism based on
              self-attention, allowing the model to represent relationships
              between tokens without relying on recurrence.
              {' '}
              <button
                className="chat-inline-citation"
                onClick={() => {
                  setActiveCitation(mockCitations[0])
                  setSourcesOpen(true)
                }}
              >
                [1]
              </button>
            </p>

            <p>
              Retrieval-augmented generation extends this idea by giving the
              language model access to external, non-parametric knowledge.
              {' '}
              <button
                className="chat-inline-citation"
                onClick={() => {
                  setActiveCitation(mockCitations[1])
                  setSourcesOpen(true)
                }}
              >
                [2]
              </button>
            </p>

            <h3>Key takeaway</h3>
            <p>
              Retrieval can help ground generated answers in external
              knowledge, while citations provide a way to verify the
              supporting material.
            </p>
          </>
        ),
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        citations: mockCitations.slice(0, 2),
      }

      setMessages((current) => [...current, assistantMessage])
    }, 700)
  }

  const startNewChat = () => {
    setMessages([])
    setConversationTitle('New conversation')
    setActiveCitation(null)
    setSourcesOpen(false)
  }

  const handleCitationClick = (citation: Citation) => {
    setActiveCitation(citation)
    setSourcesOpen(true)
  }

  return (
    <div className="chat-page">
      <div className="chat-main">
        {!isConversationStarted ? (
          <ChatWelcome
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            papers={mockPapers}
            selectedPapers={selectedPapers}
            onSelectedPapersChange={setSelectedPapers}
            conversations={mockConversations}
            onStartConversation={sendMessage}
          />
        ) : (
          <ChatConversation
            title={conversationTitle}
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            papers={mockPapers}
            selectedPapers={selectedPapers}
            onSelectedPapersChange={setSelectedPapers}
            onCitationClick={handleCitationClick}
            onNewChat={startNewChat}
          />
        )}
      </div>

      {sourcesOpen && (
        <SourcesPanel
          papers={mockPapers}
          citations={mockCitations}
          activeCitation={activeCitation}
          onCitationClick={handleCitationClick}
          onClose={() => setSourcesOpen(false)}
        />
      )}
    </div>
  )
}
