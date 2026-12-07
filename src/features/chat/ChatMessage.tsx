
import {
  Bot,
  Copy,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'

import type {
  ChatMessage,
  ChatContentBlock,
  ChatTextSegment,
  Citation,
  ResearchPaper,
  SerializableChatMessage,
} from './chat.types'

interface ChatMessageProps {
  message: ChatMessage | SerializableChatMessage
  papers: ResearchPaper[]
  onCitationClick: (citation: Citation) => void
}

export function ChatMessageView({
  message,
  papers,
  onCitationClick,
}: ChatMessageProps) {
  const copyAnswer = async () => {
    const content = message.content

    const text = typeof content === 'string'
      ? content
      : Array.isArray(content)
        ? content.map((block) =>
            block.segments.map((segment) =>
              segment.type === 'text'
                ? segment.text
                : `[${segment.citationId}]`,
            ).join(''),
          ).join('\n\n')
        : 'ResearchMate AI response'

    await navigator.clipboard.writeText(text)
  }

  const paperForCitation = (citation: Citation) =>
    papers.find((paper) => paper.id === citation.paperId)

  const renderSegments = (segments: ChatTextSegment[]) =>
    segments.map((segment, index) => {
      if (segment.type === 'text') {
        return <span key={index}>{segment.text}</span>
      }

      const citation = message.citations?.find(
        (item) => item.id === segment.citationId,
      )

      if (!citation) return null

      return (
        <button
          key={index}
          className="chat-inline-citation"
          onClick={() => onCitationClick(citation)}
        >
          [{citation.id}]
        </button>
      )
    })

  const renderContent = (
    content: ChatMessage['content'] | SerializableChatMessage['content'],
  ) => {
    if (typeof content === 'string') {
      return <p>{content}</p>
    }

    if (!Array.isArray(content)) {
      return content
    }

    return (content as ChatContentBlock[]).map((block, index) => {
      if (block.type === 'heading') {
        return (
          <h3 key={index}>
            {renderSegments(block.segments)}
          </h3>
        )
      }

      return (
        <p key={index}>
          {renderSegments(block.segments)}
        </p>
      )
    })
  }

  return (
    <article className={`chat-message chat-message--${message.role}`}>
      {message.role === 'user' ? (
        <div className="chat-message__user-content">
          {renderContent(message.content)}
        </div>
      ) : (
        <>
          <div className="chat-message__assistant-heading">
            <div className="chat-message__avatar">
              <Bot size={17} />
            </div>
            <span>ResearchMate</span>
            <time>{message.timestamp}</time>
          </div>

          <div className="chat-message__content">
            {renderContent(message.content)}
          </div>

          {message.citations && message.citations.length > 0 && (
            <div className="chat-message__citation-list">
              {message.citations.map((citation, index) => {
                const paper = paperForCitation(citation)

                return (
                  <button
                    key={citation.id}
                    className="chat-citation-chip"
                    onClick={() => onCitationClick(citation)}
                  >
                    [{index + 1}] {paper?.authors ?? 'Unknown'} · p. {citation.page}
                  </button>
                )
              })}
            </div>
          )}

          <div className="chat-message__actions">
            <button onClick={copyAnswer} aria-label="Copy answer">
              <Copy size={15} />
            </button>
            <button aria-label="Good response">
              <ThumbsUp size={15} />
            </button>
            <button aria-label="Poor response">
              <ThumbsDown size={15} />
            </button>
          </div>
        </>
      )}
    </article>
  )
}
