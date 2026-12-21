import {
  MessageSquare,
  Clock3,
  ArrowUpRight,
  Plus,
} from 'lucide-react'

import type { ProjectConversation } from './projects.types'

interface ProjectChatsProps {
  projectId: string
  conversations: ProjectConversation[]
  onCreateChat: (projectId: string) => void
  onSelectChat: (chatId: string) => void
}

export default function ProjectChats({
  projectId,
  conversations,
  onCreateChat,
  onSelectChat,
}: ProjectChatsProps) {
  // Most recently updated conversations appear first.
  const sortedConversations = [...conversations].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime(),
  )

  return (
    <div className="project-chats">
      <div className="project-content-heading">
        <div>
          <h2>Research conversations</h2>
          <p>
            Conversations associated with this research project.
          </p>
        </div>

        <button
          type="button"
          className="project-button project-button--primary"
          onClick={() => onCreateChat(projectId)}
        >
          <Plus size={16} />
          New chat
        </button>
      </div>

      {sortedConversations.length > 0 ? (
        <div className="project-chat-list">
          {sortedConversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              className="project-chat-row"
              onClick={() => onSelectChat(conversation.id)}
            >
              <div className="project-chat-row__icon">
                <MessageSquare size={19} />
              </div>

              <div className="project-chat-row__info">
                <h3>{conversation.title}</h3>

                <span>
                  <Clock3 size={13} />
                  {new Date(
                    conversation.updatedAt,
                  ).toLocaleDateString('en-AU', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <ArrowUpRight
                size={17}
                className="project-chat-row__arrow"
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="project-empty-state">
          <MessageSquare size={25} />

          <strong>No conversations yet</strong>

          <span>
            Start a conversation to begin researching this topic.
          </span>

          <button
            type="button"
            className="project-button project-button--primary"
            onClick={() => onCreateChat(projectId)}
          >
            <Plus size={16} />
            Start your first chat
          </button>
        </div>
      )}
    </div>
  )
}