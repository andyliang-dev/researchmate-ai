
import { useState } from 'react'

import { ChatWelcome } from './ChatWelcome'
import { ChatConversation } from './ChatConversation'
import { SourcesPanel } from './SourcesPanel'

import {
  mockCitations,
  mockPapers,
} from './chat.data'

import type {
  ChatSession,
  Citation,
  SerializableChatMessage,
} from './chat.types'

import type { Dispatch, SetStateAction } from 'react'

import './chat.css'

interface ChatProps {
  conversations: ChatSession[]
  setConversations: Dispatch<SetStateAction<ChatSession[]>>
  activeConversationId: string | null
  setActiveConversationId: (id: string | null) => void
  onCreateChat: () => string
}

export default function Chat({
  conversations,
  setConversations,
  activeConversationId,
  setActiveConversationId,
  onCreateChat,
}: ChatProps) {
  const [activeCitation, setActiveCitation] =
    useState<Citation | null>(null)

  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [input, setInput] = useState('')

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  ) ?? null

  const startNewChat = () => {
    setInput('')
    setActiveCitation(null)
    setSourcesOpen(false)
    onCreateChat()
  }

  const openConversation = (conversationId: string) => {
    setActiveConversationId(conversationId)
    setInput('')
    setActiveCitation(null)
    setSourcesOpen(false)
  }

  const sendMessage = (message: string) => {
    const trimmed = message.trim()
    if (!trimmed) return

    let conversationId = activeConversationId

    if (!conversationId) {
      conversationId = onCreateChat()
    }

    const userMessage: SerializableChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              title: conversation.messages.length === 0
                ? trimmed.slice(0, 48)
                : conversation.title,
              updatedAt: new Date().toISOString(),
              messages: [
                ...conversation.messages,
                userMessage,
              ],
            }
          : conversation,
      ),
    )

    setInput('')

    // Temporary demonstration response.
    // This will eventually be replaced by the backend RAG endpoint.
    window.setTimeout(() => {
      const assistantMessage: SerializableChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: [
          {
            type: 'paragraph',
            segments: [
              {
                type: 'text',
                text: 'Based on the selected research papers, the key idea is that modern retrieval-augmented systems combine information retrieval with generative language models.',
              },
            ],
          },
          {
            type: 'paragraph',
            segments: [
              {
                type: 'text',
                text: 'The Transformer architecture introduced a mechanism based on self-attention, allowing the model to represent relationships between tokens without relying on recurrence. ',
              },
              {
                type: 'citation',
                citationId: mockCitations[0].id,
              },
            ],
          },
          {
            type: 'paragraph',
            segments: [
              {
                type: 'text',
                text: 'Retrieval-augmented generation extends this idea by giving the language model access to external, non-parametric knowledge. ',
              },
              {
                type: 'citation',
                citationId: mockCitations[1].id,
              },
            ],
          },
          {
            type: 'heading',
            level: 3,
            segments: [
              {
                type: 'text',
                text: 'Key takeaway',
              },
            ],
          },
          {
            type: 'paragraph',
            segments: [
              {
                type: 'text',
                text: 'Retrieval can help ground generated answers in external knowledge, while citations provide a way to verify the supporting material.',
              },
            ],
          },
        ],
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        citations: mockCitations.slice(0, 2),
      }

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                updatedAt: new Date().toISOString(),
                messages: [
                  ...conversation.messages,
                  assistantMessage,
                ],
              }
            : conversation,
        ),
      )
    }, 700)
  }

  const handleCitationClick = (citation: Citation) => {
    setActiveCitation(citation)
    setSourcesOpen(true)
  }

  const displayMessages = activeConversation?.messages ?? []

  const recentConversations = conversations
    .slice()
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    )
    .map((conversation) => ({
      id: conversation.id,
      title: conversation.title,
      updatedAt: new Date(conversation.updatedAt).toLocaleDateString(),
    }))

  return (
    <div className="chat-page">
      <div className="chat-main">
        {!activeConversation || displayMessages.length === 0 ? (
          <ChatWelcome
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            papers={mockPapers}
            selectedPapers={
              activeConversation?.selectedPapers ?? ['paper-1', 'paper-2']
            }
            onSelectedPapersChange={(ids) => {
              if (!activeConversationId) return

              setConversations((current) =>
                current.map((conversation) =>
                  conversation.id === activeConversationId
                    ? { ...conversation, selectedPapers: ids }
                    : conversation,
                ),
              )
            }}
            conversations={recentConversations}
            onStartConversation={sendMessage}
            onSelectConversation={openConversation}
            onNewChat={startNewChat}
          />
        ) : (
          <ChatConversation
            title={activeConversation.title}
            messages={displayMessages}
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            papers={mockPapers}
            selectedPapers={activeConversation.selectedPapers}
            onSelectedPapersChange={(ids) => {
              setConversations((current) =>
                current.map((conversation) =>
                  conversation.id === activeConversationId
                    ? { ...conversation, selectedPapers: ids }
                    : conversation,
                ),
              )
            }}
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
