import {
  ArrowUpRight,
  Lightbulb,
} from 'lucide-react'

interface SuggestedPromptsProps {
  prompts: string[]
  onSelect: (prompt: string) => void
}

export function SuggestedPrompts({
  prompts,
  onSelect,
}: SuggestedPromptsProps) {
  return (
    <section className="chat-suggested-prompts">
      <div className="chat-section-heading">
        <div className="chat-suggested-prompts__heading">
          <Lightbulb size={14} />
          <span>Get started</span>
        </div>
      </div>

      <div className="chat-suggested-prompts__grid">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            className="chat-suggestion"
            onClick={() => onSelect(prompt)}
          >
            <span>{prompt}</span>
            <ArrowUpRight
              size={15}
              className="chat-suggestion__arrow"
            />
          </button>
        ))}
      </div>
    </section>
  )
}