// Campaign Creation Status Component
// Shows progress stages for campaign creation

import { CheckCircle, Clock, Loader2, XCircle } from 'lucide-react'

const STATUS_CONFIG = {
  creating: {
    icon: Clock,
    text: 'Creating campaign...',
    color: 'bg-primary-50 text-primary-900 border-primary-200',
    progress: 33,
    animate: false
  },
  verifying: {
    icon: Loader2,
    text: 'Verifying with Google Ads...',
    color: 'bg-warning-50 text-warning-900 border-warning-200',
    progress: 66,
    animate: true
  },
  complete: {
    icon: CheckCircle,
    text: 'Campaign created successfully',
    color: 'bg-success-50 text-success-900 border-success-200',
    progress: 100,
    animate: false
  },
  failed: {
    icon: XCircle,
    text: 'Campaign creation failed',
    color: 'bg-error-50 text-error-900 border-error-200',
    progress: 0,
    animate: false
  }
}

/**
 * CampaignCreationStatus Component
 * Shows progress stages for campaign creation
 * 
 * @param {Object} props
 * @param {string} props.status - Status: 'creating' | 'verifying' | 'complete' | 'failed'
 * @param {string} props.campaignName - Name of campaign being created
 */
export const CampaignCreationStatus = ({ status, campaignName }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.creating
  const Icon = config.icon
  
  return (
    <div className={`p-4 rounded-lg border ${config.color} transition-all duration-300`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon 
          className={`w-5 h-5 ${config.animate ? 'animate-spin' : ''}`}
        />
        <span className="font-medium text-sm">{config.text}</span>
      </div>
      {campaignName && (
        <div className="text-xs opacity-75 mb-2">{campaignName}</div>
      )}
      {status !== 'failed' && (
        <div className="w-full bg-white/50 rounded-full h-2 overflow-hidden">
          <div 
            className={`h-2 rounded-full transition-all duration-500 ${
              status === 'complete' ? 'bg-success-500' : 
              status === 'verifying' ? 'bg-warning-500' : 
              'bg-primary-500'
            }`}
            style={{ width: `${config.progress}%` }}
          />
        </div>
      )}
    </div>
  )
}

