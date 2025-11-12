// Campaigns Router Adapter
// Adapts campaigns' absolute routes to work within unified client's nested routing

import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

// Import campaigns components
import CampaignDashboard from '@campaigns/components/CampaignDashboard'
import CampaignCreation from '@campaigns/components/CampaignCreation'
import CampaignPreview from '@campaigns/components/CampaignPreview'
import CampaignDetail from '@campaigns/components/CampaignDetail'
import PerformanceDashboard from '@campaigns/components/PerformanceDashboard'
import CSVUploadScreen from '@campaigns/components/csv-upload/CSVUploadScreen'
import PatternLearningScreen from '@campaigns/components/pattern-learning/PatternLearningScreen'
import CampaignGenerationScreen from '@campaigns/components/campaign-generation/CampaignGenerationScreen'
import CampaignPreviewScreen from '@campaigns/components/campaign-preview/CampaignPreviewScreen'

/**
 * CampaignsRouterAdapter Component
 * 
 * Adapts campaigns' absolute routes to work within unified client's nested routing.
 * Maps unified client paths to campaigns' expected routes.
 * 
 * Also intercepts navigation to translate absolute paths to nested paths.
 */
export const CampaignsRouterAdapter = () => {
  const location = useLocation()
  const navigate = useNavigate()

  // Intercept navigation calls from campaigns components
  // Campaigns uses absolute paths like /create, /campaign/:id
  // We need to translate them to /campaigns/create, /campaigns/campaign/:id
  useEffect(() => {
    // Store original navigate function
    const originalNavigate = window.__unifiedClientNavigate || navigate
    
    // Create a wrapper that translates campaigns' absolute paths
    const campaignsNavigate = (to, options) => {
      if (typeof to === 'string') {
        // If it's an absolute path starting with /, prepend /campaigns
        if (to.startsWith('/') && !to.startsWith('/campaigns')) {
          // Translate campaigns' routes to nested paths
          if (to === '/' || to === '/campaigns') {
            to = '/campaigns'
          } else if (to.startsWith('/campaign/')) {
            // Keep /campaign/:id as-is but ensure it's under /campaigns
            to = `/campaigns${to}`
          } else {
            // Other paths like /create, /preview -> /campaigns/create, /campaigns/preview
            to = `/campaigns${to}`
          }
        }
      }
      return originalNavigate(to, options)
    }
    
    // Make navigate available globally for campaigns to use
    // This is a workaround - ideally campaigns would use relative paths
    window.__campaignsNavigate = campaignsNavigate
    
    return () => {
      delete window.__campaignsNavigate
    }
  }, [navigate])

  // Extract the relative path from location
  // When at /campaigns/create, we want to match "create"
  const relativePath = location.pathname.replace(/^\/campaigns\/?/, '') || '/'
  
  return (
    <Routes>
      {/* Map unified client nested routes to campaigns components */}
      {/* Use relative paths that match what campaigns expects */}
      <Route index element={<CampaignDashboard />} />
      <Route path="create" element={<CampaignCreation />} />
      <Route path="preview" element={<CampaignPreview />} />
      <Route path="csv-upload" element={<CSVUploadScreen />} />
      <Route path="pattern-learning" element={<PatternLearningScreen />} />
      <Route path="generate" element={<CampaignGenerationScreen />} />
      <Route path="preview-screen" element={<CampaignPreviewScreen />} />
      <Route path="campaign/:id" element={<CampaignDetail />} />
      <Route path="campaign/:id/performance" element={<PerformanceDashboard />} />
    </Routes>
  )
}

