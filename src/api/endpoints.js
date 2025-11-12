// API Endpoints - URL constants

export const ENDPOINTS = {
  // Campaigns
  CAMPAIGNS: '/campaigns',
  CAMPAIGN_BY_ID: (id) => `/campaigns/${id}`,
  CAMPAIGNS_BULK: '/campaigns/bulk',
  
  // Agent
  AGENT_EXECUTE: '/agent/execute',
  AGENT_LOGS: '/agent/logs',
  AGENT_ALERTS: '/agent/alerts',
  AGENT_EXECUTE_ACTION: '/agent/execute-action',
  AGENT_ALERT_DISMISS: (id) => `/agent/alerts/${id}`,
  AGENT_GENERATE_KEYWORDS: '/agent/generate-keywords',
  AGENT_GENERATE_AD_COPY: '/agent/generate-ad-copy',
  
  // Reports
  REPORTS_GENERATE: '/reports/generate',
  
  // Copy Refresh
  COPY_REFRESH_LIST: '/copy-refresh/list',
  COPY_REFRESH_OPTIMIZE: '/copy-refresh/optimize',
  
  // Ad Fraud
  AD_FRAUD_LIST: '/ad-fraud/list',
  
  // Logs
  LOGS: '/logs',
  LOGS_UNDO: (id) => `/logs/${id}/undo`,
  LOGS_EXPORT: '/logs/export',
  
  // Customization
  CUSTOM_METRICS: '/customization/metrics',
  TEMPLATES: '/customization/templates',
  WORKFLOWS: '/customization/workflows',
  PREFERENCES: '/customization/preferences',
  PREFERENCES_SYNC: '/customization/preferences/sync'
}

