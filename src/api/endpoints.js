// API Endpoints - URL constants

export const ENDPOINTS = {
  // Campaigns
  CAMPAIGNS: '/campaigns',
  CAMPAIGN_BY_ID: (id) => `/campaigns/${id}`,
  
  // Agent
  AGENT_EXECUTE: '/agent/execute',
  AGENT_LOGS: '/agent/logs',
  
  // Reports
  REPORTS_GENERATE: '/reports/generate',
  
  // Copy Refresh
  COPY_REFRESH_LIST: '/copy-refresh/list',
  COPY_REFRESH_OPTIMIZE: '/copy-refresh/optimize',
  
  // Ad Fraud
  AD_FRAUD_LIST: '/ad-fraud/list'
}

