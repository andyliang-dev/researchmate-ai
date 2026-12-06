import { useState } from 'react'

import AppLayout from './components/layout/AppLayout'
import type { SidebarSection } from './components/layout/Sidebar'

import Chat from './features/chat/Chat'
import Documents from './features/documents/Documents'
import Projects from './features/projects/Projects'

export default function App() {
  const [activeSection, setActiveSection] =
    useState<SidebarSection>('chat')

  return (
    <AppLayout
      activeSection={activeSection}
      onNavigate={setActiveSection}
      contentWidth="wide"
      backgroundVariant="welcome"
    >
      {activeSection === 'chat' && <Chat />}

      {activeSection === 'documents' && <Documents />}

      {activeSection === 'projects' && <Projects />}
    </AppLayout>
  )
}