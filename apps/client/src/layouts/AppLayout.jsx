// AppLayout - Main layout for protected routes
// Includes top bar, nav sidebar, main content area, and agent sidebar

import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { TopBar } from './TopBar'
import { Nav } from '@/common/Nav'
import { ChatSidebar } from '@/chat/ChatSidebar'
import { useReportsStore } from '@/stores/useReportsStore'
import { useAgentStore } from '@/stores/useAgentStore'
import { useAccountStore } from '@/stores/useAccountStore'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useAlertStore } from '@/stores/useAlertStore'
import { campaignAPI } from '@/api/campaigns'
import { agentAPI } from '@/api/agent'
import { updateAccountIdCache } from '@/api/client'

export const AppLayout = () => {
  const location = useLocation()
  const [isAnimating, setIsAnimating] = useState(false)
  const { currentAccountId, setCurrentAccount } = useAccountStore()
  const { setCampaigns } = useCampaignStore()
  const { setAlerts: setAlertStoreAlerts } = useAlertStore()
  
  // Mock user data
  const user = {
    name: 'John Doe',
    email: 'john.doe@example.com'
  }

  // Fetch data on mount and when account changes
  useEffect(() => {
    const refetchData = async () => {
      try {
        // Update account ID cache
        updateAccountIdCache(currentAccountId)
        
        // Clear current data
        setCampaigns([])
        setAlertStoreAlerts([])
        
        // Batch API calls - fetch in parallel for better performance
        const [campaignsResponse, alertsResponse] = await Promise.all([
          campaignAPI.getAll({ page: 1, limit: 50 }),
          agentAPI.getAlerts()
        ])
        
        setCampaigns(campaignsResponse.campaigns || [], campaignsResponse.pagination)
        setAlertStoreAlerts(alertsResponse.alerts || [])
      } catch (err) {
        // Only log errors if MSW is enabled (during development/testing)
        // During integration, APIs may not be set up yet, so these errors are expected
        const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
        if (useMocks) {
          console.error('Failed to refetch data on account change:', err)
        } else {
          // Quietly fail during integration - APIs are still being set up
          console.debug('API endpoints not available yet (integration in progress):', err.message)
        }
      }
    }
    
    // Fetch on mount and when account changes
    refetchData()
  }, [currentAccountId])
  
  // Trigger animation on route change
  useEffect(() => {
    setIsAnimating(true)
    const timer = setTimeout(() => {
      setIsAnimating(false)
    }, 200)
    
    return () => clearTimeout(timer)
  }, [location.pathname])
  
  return (
    <div className="flex flex-col h-screen bg-neutral-50">
      {/* Top Bar */}
      <TopBar 
        currentAccount={currentAccountId}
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
        <main className="flex-1 overflow-hidden">
          <div
            key={location.pathname}
            className={`transition-all duration-200 ease-out h-full ${
              isAnimating
                ? 'opacity-0 translate-y-1'
                : 'opacity-100 translate-y-0'
            }`}
            style={{ 
              transitionDuration: '200ms',
              height: '100%',
              minHeight: 0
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

