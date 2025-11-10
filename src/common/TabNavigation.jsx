// Tab Navigation Component
// Horizontal tabs for main navigation (Main, Campaigns, Ad Fraud, Reports)

import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

const TABS = [
  { id: 'main', label: 'Main', path: ROUTES.DASHBOARD },
  { id: 'campaigns', label: 'Campaigns', path: ROUTES.CAMPAIGNS },
  { id: 'ad-fraud', label: 'Ad Fraud', path: ROUTES.AD_FRAUD },
  { id: 'reports', label: 'Reports', path: ROUTES.REPORTS },
  { id: 'log', label: 'Log', path: ROUTES.LOGS }
]

export const TabNavigation = () => {
  const location = useLocation()
  const navigate = useNavigate()
  
  // Determine active tab based on current route
  const getActiveTab = () => {
    if (location.pathname === ROUTES.DASHBOARD) return 'main'
    if (location.pathname.startsWith(ROUTES.CAMPAIGNS)) return 'campaigns'
    if (location.pathname === ROUTES.AD_FRAUD) return 'ad-fraud'
    if (location.pathname === ROUTES.REPORTS) return 'reports'
    if (location.pathname === ROUTES.LOGS) return 'log'
    return 'main'
  }
  
  const activeTab = getActiveTab()
  
  const handleTabClick = (tab) => {
    navigate(tab.path)
  }
  
  return (
    <nav className="flex items-center gap-1" aria-label="Main navigation tabs">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              isActive
                ? 'bg-brand-blue-600 text-white'
                : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            {tab.label}
          </button>
        )
      })}
    </nav>
  )
}

