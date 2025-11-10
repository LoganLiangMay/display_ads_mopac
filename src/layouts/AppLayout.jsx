// AppLayout - Main layout for protected routes
// Includes nav sidebar, main content area, and agent sidebar

import { Outlet } from 'react-router-dom'
import { Nav } from '@/common/Nav'
import { ChatSidebar } from '@/chat/ChatSidebar'

export const AppLayout = () => {
  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Navigation Sidebar */}
      <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col">
        <div className="p-4 border-b border-neutral-200">
          <h1 className="text-xl font-bold text-neutral-900">Marketing Co-Pilot</h1>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <Nav />
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
      
      {/* Agent Sidebar (Right) */}
      <aside className="w-80 bg-white border-l border-neutral-200 flex flex-col">
        <ChatSidebar />
      </aside>
    </div>
  )
}

