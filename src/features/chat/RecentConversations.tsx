import { Clock3, MessageSquare, Plus } from 'lucide-react'
import type { Conversation } from './chat.types'

interface RecentConversationsProps {
  conversations: Conversation[]
  onSelect: (conversation: Conversation) => void
  onNewChat?: () => void
}

export function RecentConversations({
  conversations,
  onSelect,
  onNewChat,
}: RecentConversationsProps) {
  return (
    <section className="chat-recent">
      <div className="chat-section-heading">
        <div className="chat-recent__heading">
          <Clock3 size={14} />
          <span>Recent conversations</span>
        </div>

        {onNewChat && (
          <button
            className="chat-recent__new"
            onClick={onNewChat}
          >
            <Plus size={13} />
            New chat
          </button>
        )}
      </div>

      {conversations.length > 0 ? (
        <div className="chat-recent__list">
          {conversations.map((conversation) => (
            <button
              className="chat-recent__item"
              key={conversation.id}
              onClick={() => onSelect(conversation)}
            >
              <MessageSquare size={15} />

              <span>{conversation.title}</span>

              <small>{conversation.updatedAt}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="chat-recent__empty">
          Your recent conversations will appear here.
        </div>
      )}
    </section>
  )
}