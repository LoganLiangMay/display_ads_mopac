// Campaigns Navigation Provider
// Provides a navigation context that translates campaigns' absolute paths to nested paths

import { createContext, useContext, useEffect } from 'react'
import { useNavigate as useRouterNavigate, useLocation } from 'react-router-dom'

const CampaignsNavigationContext = createContext(null)

/**
 * Custom navigate hook for campaigns that translates absolute paths
 */
export const useCampaignsNavigate = () => {
  const navigate = useRouterNavigate()
  const location = useLocation()
  
  return (to, options) => {
    if (typeof to === 'string') {
      // If it's an absolute path starting with /, prepend /campaigns
      if (to.startsWith('/') && !to.startsWith('/campaigns')) {
        // Translate campaigns' routes to nested paths
        if (to === '/' || to === '/campaigns') {
          to = '/campaigns'
        } else if (to.startsWith('/campaign/')) {
          // Keep /campaign/:id but ensure it's under /campaigns
          to = `/campaigns${to}`
        } else {
          // Other paths like /create, /preview -> /campaigns/create, /campaigns/preview
          to = `/campaigns${to}`
        }
      }
    }
    return navigate(to, options)
  }
}

/**
 * CampaignsNavigationProvider
 * Wraps campaigns components and provides navigation context
 */
export const CampaignsNavigationProvider = ({ children }) => {
  const navigate = useCampaignsNavigate()
  
  return (
    <CampaignsNavigationContext.Provider value={navigate}>
      {children}
    </CampaignsNavigationContext.Provider>
  )
}

