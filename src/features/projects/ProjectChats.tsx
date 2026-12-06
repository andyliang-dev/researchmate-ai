import {
  MessageSquare,
  Clock3,
  ArrowUpRight,
} from 'lucide-react'

import type { ProjectConversation } from './projects.types'

interface ProjectChatsProps {
  conversations: ProjectConversation[]
}

export default function ProjectChats({
  conversations,
}: ProjectChatsProps) {
  return (
    <div className="project-chats">
      <div className="project-content-heading">
        <div>
          <h2>Research conversations</h2>
          <p>
            Conversations associated with this research project.
          </p>
        </div>
      </div>

      {conversations.length > 0 ? (
        <div className="project-chat-list">
          {conversations.map((conversation) => (
            <article
              key={conversation.id}
              className="project-chat-row"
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
            </article>
          ))}
        </div>
      ) : (
        <div className="project-empty-state">
          <MessageSquare size={25} />
          <strong>No conversations yet</strong>
          <span>
            Conversations associated with this project will appear here.
          </span>
        </div>
      )}

      <p className="project-inline-hint">
        Conversation navigation will be connected when project-aware
        Chat integration is implemented.
      </p>
    </div>
  )
}