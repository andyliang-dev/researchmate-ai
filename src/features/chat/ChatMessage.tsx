
import {
  Bot,
  Copy,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import type {
  ChatMessage,
  Citation,
  ResearchPaper,
} from './chat.types'

interface ChatMessageProps {
  message: ChatMessage
  papers: ResearchPaper[]
  onCitationClick: (citation: Citation) => void
}

export function ChatMessageView({
  message,
  papers,
  onCitationClick,
}: ChatMessageProps) {
  const copyAnswer = async () => {
    const text = typeof message.content === 'string'
      ? message.content
      : 'ResearchMate AI response'

    await navigator.clipboard.writeText(text)
  }

  const paperForCitation = (citation: Citation) =>
    papers.find((paper) => paper.id === citation.paperId)

  return (
    <article className={`chat-message chat-message--${message.role}`}>
      {message.role === 'user' ? (
        <div className="chat-message__user-content">
          {message.content}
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
            {message.content}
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
