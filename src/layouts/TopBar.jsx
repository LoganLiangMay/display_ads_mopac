// TopBar Component
// Header with logo, account selector, tabs, date range, search, notifications, user menu

import { Logo } from '@/common/Logo'
import { AccountSelector } from '@/common/AccountSelector'
import { TabNavigation } from '@/common/TabNavigation'
import { DateRangeSelector } from '@/common/DateRangeSelector'
import { NotificationsBell } from '@/common/NotificationsBell'
import { UserMenu } from '@/common/UserMenu'
import { Search } from 'lucide-react'
import { useState } from 'react'

export const TopBar = ({ 
  currentAccount,
  onAccountChange,
  notificationCount = 1,
  user
}) => {
  const [showSearchModal, setShowSearchModal] = useState(false)
  
  return (
    <header className="h-16 bg-white border-b border-neutral-200 flex items-center px-6 shadow-sm">
      {/* Left Section: Logo + Account Selector */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <Logo size="md" />
        <AccountSelector 
          currentAccount={currentAccount}
          onChange={onAccountChange}
        />
      </div>
      
      {/* Center Section: Tab Navigation */}
      <div className="flex-1 flex justify-center px-8">
        <TabNavigation />
      </div>
      
      {/* Right Section: Date Range + Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <DateRangeSelector />
        
        <button
          onClick={() => setShowSearchModal(true)}
          className="p-2 rounded-md hover:bg-neutral-100 transition-colors"
          aria-label="Search"
        >
          <Search className="h-5 w-5 text-neutral-700" />
        </button>
        
        <NotificationsBell count={notificationCount} />
        
        <UserMenu user={user} />
      </div>
      
      {/* Search Modal (placeholder) */}
      {showSearchModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20"
          onClick={() => setShowSearchModal(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <Search className="h-5 w-5 text-neutral-500" />
              <input
                type="text"
                placeholder="Search campaigns, reports, settings..."
                className="flex-1 text-lg border-none outline-none"
                autoFocus
              />
              <button
                onClick={() => setShowSearchModal(false)}
                className="text-neutral-500 hover:text-neutral-700"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-neutral-500">Search functionality coming soon...</p>
          </div>
        </div>
      )}
    </header>
  )
}

