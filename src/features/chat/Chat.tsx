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

import {
  insertMessage,
  updateConversation,
} from '../../services'

import './chat.css'

interface ChatProps {
  conversations: ChatSession[]
  setConversations: Dispatch<SetStateAction<ChatSession[]>>
  activeConversationId: string | null
  conversationOpenVersion: number
  onCreateChat: () => Promise<ChatSession>
  onConversationUpdated?: (
    conversation: ChatSession,
  ) => void
  isAuthenticated: boolean
}

export default function Chat({
  conversations,
  setConversations,
  activeConversationId,
  conversationOpenVersion,
  onCreateChat,
  onConversationUpdated,
  isAuthenticated,
}: ChatProps) {
  const [activeCitation, setActiveCitation] =
    useState<Citation | null>(null)

  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  ) ?? null

  const updateLocalConversation = (
    conversationId: string,
    updater: (conversation: ChatSession) => ChatSession,
  ) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? updater(conversation)
          : conversation,
      ),
    )
  }

  const sendMessage = async (message: string) => {
    const trimmed = message.trim()

    if (!trimmed || sending) return

    setSending(true)

    let conversationId = activeConversationId
    let currentConversation = activeConversation

    try {
      // Create the conversation only when the first message is sent.
      if (!conversationId) {
        currentConversation = await onCreateChat()
        conversationId = currentConversation.id
      }

      if (!currentConversation) {
        currentConversation = conversations.find(
          (item) => item.id === conversationId,
        ) ?? null
      }

      if (!currentConversation || !conversationId) {
        throw new Error('Could not find or create the conversation.')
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

      const newTitle =
        currentConversation.messages.length === 0
          ? trimmed.slice(0, 48)
          : currentConversation.title

      // Save the user's message and update the conversation timestamp.
      if (isAuthenticated) {
        await insertMessage(conversationId, userMessage)

        // Calling updateConversation also updates updated_at in Supabase.
        await updateConversation(conversationId, {
          title: newTitle,
        })
      }

      const updatedConversation: ChatSession = {
        ...currentConversation,
        title: newTitle,
        updatedAt: new Date().toISOString(),
        messages: [
          ...currentConversation.messages,
          userMessage,
        ],
      }

      // Update the UI.
      if (
        !conversations.some(
          (item) => item.id === conversationId,
        )
      ) {
        setConversations((current) => [
          updatedConversation,
          ...current,
        ])
      } else {
        updateLocalConversation(conversationId, () => updatedConversation)
      }

      currentConversation = updatedConversation

      setInput('')

      // Refresh project navigation after every user message.
      onConversationUpdated?.(updatedConversation)

      // Temporary demonstration response.
      // This will eventually be replaced by the backend RAG endpoint.
      window.setTimeout(() => {
        void (async () => {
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

          try {
            if (isAuthenticated) {
              await insertMessage(conversationId!, assistantMessage)

              // Update the Supabase conversation timestamp too.
              await updateConversation(conversationId!, {
                title: currentConversation!.title,
              })
            }

            const latestConversation: ChatSession = {
              ...currentConversation!,
              updatedAt: new Date().toISOString(),
              messages: [
                ...currentConversation!.messages,
                assistantMessage,
              ],
            }

            updateLocalConversation(
              conversationId!,
              () => latestConversation,
            )

            currentConversation = latestConversation

            // Refresh project navigation after the assistant response.
            onConversationUpdated?.(latestConversation)
          } catch (error) {
            console.error('Failed to save assistant response:', error)

            alert(
              'The response was generated, but could not be saved. Please check your connection.',
            )
          }
        })()
      }, 700)
    } catch (error) {
      console.error('Failed to send message:', error)
      alert('Your message could not be saved. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const handleSelectedPapersChange = async (ids: string[]) => {
    if (!activeConversationId) return

    updateLocalConversation(activeConversationId, (current) => ({
      ...current,
      selectedPapers: ids,
    }))

    if (isAuthenticated) {
      try {
        await updateConversation(activeConversationId, {
          selectedPapers: ids,
        })
      } catch (error) {
        console.error('Failed to save selected documents:', error)
        alert('Could not save your selected documents.')
      }
    }
  }

  const handleCitationClick = (citation: Citation) => {
    setActiveCitation(citation)
    setSourcesOpen(true)
  }

  const displayMessages = activeConversation?.messages ?? []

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
              activeConversation?.selectedPapers ?? []
            }
            onSelectedPapersChange={handleSelectedPapersChange}
            onStartConversation={sendMessage}
          />
        ) : (
          <ChatConversation
            activeConversationId={activeConversationId!}
            conversationOpenVersion={conversationOpenVersion}
            messages={displayMessages}
            input={input}
            onInputChange={setInput}
            onSend={sendMessage}
            papers={mockPapers}
            selectedPapers={activeConversation.selectedPapers}
            onSelectedPapersChange={handleSelectedPapersChange}
            onCitationClick={handleCitationClick}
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