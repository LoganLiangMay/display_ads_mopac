// AppLayout - Main layout for protected routes
// Includes top bar, nav sidebar, main content area, and agent sidebar

import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { TopBar } from './TopBar'
import { Nav } from '@/common/Nav'
import { ChatSidebar } from '@/chat/ChatSidebar'
import { useReportsStore } from '@/stores/useReportsStore'
import { useAgentStore } from '@/stores/useAgentStore'

export const AppLayout = () => {
  const location = useLocation()
  const [isAnimating, setIsAnimating] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [currentAccount, setCurrentAccount] = useState('1')
  
  // Mock user data
  const user = {
    name: 'John Doe',
    email: 'john.doe@example.com'
  }
  
  // Track when component mounts
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Trigger animation on route change (but not on initial mount)
  useEffect(() => {
    if (!mounted) return
    
    setIsAnimating(true)
    const timer = setTimeout(() => {
      setIsAnimating(false)
    }, 200)
    
    return () => clearTimeout(timer)
  }, [location.pathname, mounted])
  
  return (
    <div className="flex flex-col h-screen bg-neutral-50">
      {/* Top Bar */}
      <TopBar 
        currentAccount={currentAccount}
        onAccountChange={setCurrentAccount}
        notificationCount={1}
        user={user}
      />
      
      {/* Main Layout: Sidebar + Content + Agent Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col">
          <div className="flex-1 overflow-auto p-4">
            <Nav />
          </div>
        </aside>
        
        {/* Main Content Area with Transition */}
        <main className="flex-1 overflow-auto">
          <div
            key={location.pathname}
            className={`transition-all duration-200 ease-out ${
              isAnimating && mounted
                ? 'opacity-0 translate-y-1'
                : 'opacity-100 translate-y-0'
            }`}
            style={{ 
              transitionDuration: '200ms',
              minHeight: '100%'
            }}
          >
            <Outlet />
          </div>
        </main>
        
        {/* Agent Sidebar (Right) */}
        <aside className="w-80 bg-white border-l border-neutral-200 flex flex-col">
          <ChatSidebar />
        </aside>
      </div>
    </div>
  )
}

