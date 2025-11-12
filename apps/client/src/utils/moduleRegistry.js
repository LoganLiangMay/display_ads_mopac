import AdFraudModule from '../components/modules/AdFraudModule.jsx'
import CampaignManagementModule from '../components/modules/CampaignManagementModule.jsx'
import BulkCreateModule from '../components/modules/BulkCreateModule.jsx'
import GoogleDisplayModule from '../components/modules/GoogleDisplayModule.jsx'
import CopyRefreshModule from '../components/modules/CopyRefreshModule.jsx'

/**
 * Registry of all available service modules
 */
export const moduleRegistry = {
  'ad-fraud': {
    id: 'ad-fraud',
    name: 'Ad Fraud Detection',
    description: 'Detect and prevent fraudulent activity in your advertising campaigns',
    icon: '🛡️',
    component: AdFraudModule,
  },
  'campaign-mgmt': {
    id: 'campaign-mgmt',
    name: 'Campaign Management',
    description: 'Create, update, and manage your advertising campaigns',
    icon: '📊',
    component: CampaignManagementModule,
  },
  'bulk-create': {
    id: 'bulk-create',
    name: 'Bulk Create',
    description: 'Create multiple resources (ads, keywords, campaigns) in bulk',
    icon: '📦',
    component: BulkCreateModule,
  },
  'google-display': {
    id: 'google-display',
    name: 'Google Display Network',
    description: 'Manage Google Display Network campaigns and placements',
    icon: '🎯',
    component: GoogleDisplayModule,
  },
  'copy-refresh': {
    id: 'copy-refresh',
    name: 'Copy Refresh',
    description: 'Refresh and optimize ad copy for better performance',
    icon: '✍️',
    component: CopyRefreshModule,
  },
}

/**
 * Get all modules as an array
 */
export const getAllModules = () => {
  return Object.values(moduleRegistry)
}

/**
 * Get a module by ID
 */
export const getModuleById = (id) => {
  return moduleRegistry[id]
}

