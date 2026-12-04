
import { useState } from 'react'

import AppLayout from './components/layout/AppLayout'
import type { SidebarSection } from './components/layout/Sidebar'

import Chat from './features/chat/Chat'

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
    </AppLayout>
  )
}
