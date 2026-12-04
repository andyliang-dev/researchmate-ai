
import { useRef, useState } from 'react'
import {
  ArrowUp,
  ChevronDown,
  FilePlus2,
  Paperclip,
} from 'lucide-react'
import type { ResearchPaper } from './chat.types'

interface ChatComposerProps {
  value: string
  onChange: (value: string) => void
  onSend: (message: string) => void
  papers: ResearchPaper[]
  selectedPapers: string[]
  onSelectedPapersChange: (ids: string[]) => void
  compact?: boolean
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  papers,
  selectedPapers,
  onSelectedPapersChange,
  compact = false,
}: ChatComposerProps) {
  const [paperMenuOpen, setPaperMenuOpen] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const togglePaper = (id: string) => {
    const next = selectedPapers.includes(id)
      ? selectedPapers.filter((paperId) => paperId !== id)
      : [...selectedPapers, id]

    onSelectedPapersChange(next)
  }

  const submit = () => {
    if (!value.trim()) return
    onSend(value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <div className={`chat-composer ${compact ? 'chat-composer--compact' : ''}`}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          event.target.style.height = 'auto'
          event.target.style.height =
            `${Math.min(event.target.scrollHeight, 180)}px`
        }}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything about your research..."
        rows={1}
        aria-label="Message ResearchMate AI"
      />

      <div className="chat-composer__toolbar">
        <div className="chat-composer__left">
          <div className="chat-paper-selector">
            <button
              className="chat-composer__tool"
              onClick={() => setPaperMenuOpen(!paperMenuOpen)}
              aria-expanded={paperMenuOpen}
              aria-haspopup="menu"
            >
              <FilePlus2 size={16} />
              <span>
                {selectedPapers.length} papers selected
              </span>
              <ChevronDown size={14} />
            </button>

            {paperMenuOpen && (
              <div className="chat-paper-menu" role="menu">
                <div className="chat-paper-menu__header">
                  Research context
                </div>

                {papers.map((paper) => (
                  <label key={paper.id} className="chat-paper-menu__item">
                    <input
                      type="checkbox"
                      checked={selectedPapers.includes(paper.id)}
                      onChange={() => togglePaper(paper.id)}
                    />

                    <span>
                      <strong>{paper.title}</strong>
                      <small>{paper.authors} · {paper.year}</small>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            className="chat-composer__tool chat-composer__attachment"
            aria-label="Attach a file"
            title="Attach a file"
            onClick={() => {
              document.getElementById('chat-file-input')?.click()
            }}
          >
            <Paperclip size={16} />
          </button>

          <input
            id="chat-file-input"
            type="file"
            accept=".pdf"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) {
                alert(`Selected ${file.name}. Upload support will be connected later.`)
              }
              event.target.value = ''
            }}
          />
        </div>

        <button
          className="chat-composer__send"
          onClick={submit}
          disabled={!value.trim()}
          aria-label="Send message"
        >
          <ArrowUp size={18} />
        </button>
      </div>
    </div>
  )
}
