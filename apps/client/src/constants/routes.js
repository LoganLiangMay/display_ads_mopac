// Route Constants
// Centralized route path definitions to avoid circular dependencies

export const ROUTES = {
  // Public
  LOGIN: '/login',
  SIGNUP: '/signup',
  
  // Protected (require auth)
  DASHBOARD: '/dashboard',
  CAMPAIGNS: '/campaigns',
  CAMPAIGN_DETAIL: '/campaigns/:id',
  COPY_REFRESH: '/copy-refresh',
  AD_FRAUD: '/ad-fraud',
  DISPLAY_AD: '/display-ad',
  REPORTS: '/reports',
  RECOMMENDATIONS: '/recommendations',
  WORKFLOWS: '/workflows',
  SETTINGS: '/settings',
  CUSTOM_PROMPT: '/settings/custom-prompt',
  LINK_WIZARD: '/link-wizard',
  LOGS: '/logs',
  CAMPAIGN_BUILDER: '/campaign-builder',
  
  // Default redirects
  HOME: '/',
  NOT_FOUND: '/404'
}

