
import { BookOpen } from 'lucide-react'

import { ChatComposer } from './ChatComposer'
import { RecentConversations } from './RecentConversations'
import { ResearchActions } from './ResearchActions'
import { SuggestedPrompts } from './SuggestedPrompts'

import { researchActions } from './chat.data'

import type {
  Conversation,
  ResearchPaper,
} from './chat.types'

interface ChatWelcomeProps {
  input: string
  onInputChange: (value: string) => void
  onSend: (message: string) => void
  papers: ResearchPaper[]
  selectedPapers: string[]
  onSelectedPapersChange: (ids: string[]) => void
  conversations: Conversation[]
  onStartConversation: (message: string) => void
  onSelectConversation: (conversationId: string) => void
  onNewChat: () => void
}

const suggestedPrompts = [
  'What are the main findings in my research papers?',
  'Explain the methodology used in these studies.',
  'What research gaps can you identify?',
]

export function ChatWelcome({
  input,
  onInputChange,
  onSend,
  papers,
  selectedPapers,
  onSelectedPapersChange,
  conversations,
  onStartConversation,
  onSelectConversation,
  onNewChat,
}: ChatWelcomeProps) {
  return (
    <div className="chat-welcome">
      <div className="chat-welcome__content">

        {/* Welcome heading */}
        <div className="chat-welcome__heading">
          <div className="chat-welcome__icon">
            <BookOpen size={22} />
          </div>

          <h1>What are you researching?</h1>

          <p>
            Explore your papers, understand complex ideas and discover
            connections across your research.
          </p>
        </div>

        {/* Main message composer */}
        <ChatComposer
          value={input}
          onChange={onInputChange}
          onSend={onSend}
          papers={papers}
          selectedPapers={selectedPapers}
          onSelectedPapersChange={onSelectedPapersChange}
        />

        {/* Suggested prompts */}
        <SuggestedPrompts
          prompts={suggestedPrompts}
          onSelect={onStartConversation}
        />

        {/* Research shortcuts */}
        <ResearchActions
          actions={researchActions}
          onSelect={onStartConversation}
        />

        {/* Recent conversations */}
        <RecentConversations
          conversations={conversations}
          onSelect={(conversation) =>
            onSelectConversation(conversation.id)
          }
          onNewChat={onNewChat}
        />

      </div>
    </div>
  )
}
