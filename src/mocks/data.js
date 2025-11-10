// Mock Data Fixtures
// Contains 13+ campaigns with edge cases for testing
// Each campaign has an accountId field to support multi-account filtering

// Account 1 (Acme Corp) - Full dataset
const ACME_CAMPAIGNS = [
  // Standard active campaign
  {
    id: 'campaign_1',
    name: 'Summer Sale 2025',
    budget: { daily: 100, total: 3000 },
    status: 'active',
    spend: 2450.50,
    spendLastWeek: 2100.00, // +16.7% increase
    impressions: 125000,
    clicks: 3125,
    conversions: 45,
    ctr: 0.025,
    cpc: 0.78,
    roas: 2.8,
    createdAt: '2025-11-01T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Campaign with optimistic status
  {
    id: 'campaign_2',
    name: 'Black Friday Sale',
    budget: { daily: 200 },
    status: 'active',
    spend: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
    createdAt: new Date().toISOString(),
    _syncStatus: 'optimistic',
    _lastSync: null
  },
  // Campaign syncing
  {
    id: 'campaign_3',
    name: 'Cyber Monday',
    budget: { daily: 150 },
    status: 'active',
    spend: 125.75,
    spendLastWeek: 150.00, // -16.2% decrease
    impressions: 8500,
    clicks: 212,
    conversions: 8,
    ctr: 0.025,
    cpc: 0.59,
    roas: 3.2,
    createdAt: '2025-11-05T08:00:00Z',
    _syncStatus: 'syncing',
    _lastSync: new Date(Date.now() - 60000).toISOString()
  },
  // Campaign with sync failed
  {
    id: 'campaign_4',
    name: 'Year End Sale',
    budget: { daily: 300 },
    status: 'active',
    spend: 890.25,
    spendLastWeek: 850.00, // +4.7% increase
    impressions: 45000,
    clicks: 1125,
    conversions: 22,
    ctr: 0.025,
    cpc: 0.79,
    roas: 2.1,
    createdAt: '2025-11-08T10:00:00Z',
    _syncStatus: 'sync_failed',
    _lastSync: new Date(Date.now() - 3600000).toISOString()
  },
  // Stale data campaign
  {
    id: 'campaign_5',
    name: 'Old Campaign',
    budget: { daily: 50 },
    status: 'active',
    spend: 1250.00,
    impressions: 75000,
    clicks: 1875,
    conversions: 35,
    ctr: 0.025,
    cpc: 0.67,
    roas: 2.5,
    createdAt: '2025-10-15T10:00:00Z',
    _syncStatus: 'stale',
    _lastSync: new Date(Date.now() - 3600000 * 6).toISOString() // 6 hours ago
  },
  // Zero spend campaign
  {
    id: 'campaign_6',
    name: 'New Campaign',
    budget: { daily: 75 },
    status: 'active',
    spend: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
    createdAt: '2025-11-09T14:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // High spend campaign
  {
    id: 'campaign_7',
    name: 'Enterprise Campaign',
    budget: { daily: 5000 },
    status: 'active',
    spend: 123456.78,
    spendLastWeek: 115000.00, // +7.4% increase
    impressions: 9876543,
    clicks: 234567,
    conversions: 4567,
    ctr: 0.024,
    cpc: 0.53,
    roas: 3.7,
    createdAt: '2025-09-01T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Long name campaign (truncation test)
  {
    id: 'campaign_8',
    name: 'This is an extremely long campaign name that should probably be truncated in the UI to avoid layout issues',
    budget: { daily: 100 },
    status: 'active',
    spend: 567.89,
    impressions: 28000,
    clicks: 700,
    conversions: 12,
    ctr: 0.025,
    cpc: 0.81,
    roas: 2.3,
    createdAt: '2025-11-07T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Paused campaign
  {
    id: 'campaign_9',
    name: 'Paused Campaign',
    budget: { daily: 50 },
    status: 'paused',
    spend: 234.56,
    impressions: 12000,
    clicks: 300,
    conversions: 5,
    ctr: 0.025,
    cpc: 0.78,
    roas: 1.8,
    createdAt: '2025-10-20T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Ended campaign
  {
    id: 'campaign_10',
    name: 'Ended Campaign',
    budget: { daily: 75, total: 1500 },
    status: 'ended',
    spend: 1500.00,
    impressions: 90000,
    clicks: 2250,
    conversions: 42,
    ctr: 0.025,
    cpc: 0.67,
    roas: 2.6,
    createdAt: '2025-10-01T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date(Date.now() - 86400000).toISOString()
  },
  // Minimum budget campaign
  {
    id: 'campaign_11',
    name: 'Min Budget Campaign',
    budget: { daily: 10 },
    status: 'active',
    spend: 45.67,
    impressions: 2500,
    clicks: 62,
    conversions: 1,
    ctr: 0.025,
    cpc: 0.74,
    roas: 1.5,
    createdAt: '2025-11-06T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Maximum budget campaign
  {
    id: 'campaign_12',
    name: 'Max Budget Campaign',
    budget: { daily: 10000 },
    status: 'active',
    spend: 98765.43,
    impressions: 5000000,
    clicks: 125000,
    conversions: 2500,
    ctr: 0.025,
    cpc: 0.79,
    roas: 3.2,
    createdAt: '2025-08-15T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  // Campaign with only total budget
  {
    id: 'campaign_13',
    name: 'Total Budget Only',
    budget: { total: 5000 },
    status: 'active',
    spend: 2345.67,
    spendLastWeek: 2400.00, // -2.3% decrease
    impressions: 150000,
    clicks: 3750,
    conversions: 67,
    ctr: 0.025,
    cpc: 0.63,
    roas: 2.9,
    createdAt: '2025-11-03T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  }
]

// Account 2 (Tech Startup Inc) - Smaller dataset focused on tech products
const TECH_STARTUP_CAMPAIGNS = [
  {
    id: 'tech_campaign_1',
    name: 'Product Launch Q4',
    accountId: '2',
    budget: { daily: 500 },
    status: 'active',
    spend: 12500.00,
    spendLastWeek: 11000.00,
    impressions: 500000,
    clicks: 12500,
    conversions: 250,
    ctr: 0.025,
    cpc: 1.00,
    roas: 4.2,
    createdAt: '2025-10-15T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  {
    id: 'tech_campaign_2',
    name: 'SaaS Trial Campaign',
    accountId: '2',
    budget: { daily: 300 },
    status: 'active',
    spend: 8500.00,
    spendLastWeek: 8000.00,
    impressions: 300000,
    clicks: 7500,
    conversions: 150,
    ctr: 0.025,
    cpc: 1.13,
    roas: 3.8,
    createdAt: '2025-10-20T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  {
    id: 'tech_campaign_3',
    name: 'Developer Tools',
    accountId: '2',
    budget: { daily: 200 },
    status: 'paused',
    spend: 4500.00,
    impressions: 200000,
    clicks: 5000,
    conversions: 100,
    ctr: 0.025,
    cpc: 0.90,
    roas: 3.5,
    createdAt: '2025-09-10T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  }
]

// Account 3 (Global Marketing Co) - Enterprise-level campaigns
const GLOBAL_MARKETING_CAMPAIGNS = [
  {
    id: 'global_campaign_1',
    name: 'International Expansion',
    accountId: '3',
    budget: { daily: 5000 },
    status: 'active',
    spend: 125000.00,
    spendLastWeek: 120000.00,
    impressions: 5000000,
    clicks: 125000,
    conversions: 2500,
    ctr: 0.025,
    cpc: 1.00,
    roas: 4.5,
    createdAt: '2025-09-01T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  {
    id: 'global_campaign_2',
    name: 'Brand Awareness Campaign',
    accountId: '3',
    budget: { daily: 3000 },
    status: 'active',
    spend: 75000.00,
    spendLastWeek: 70000.00,
    impressions: 3000000,
    clicks: 75000,
    conversions: 1500,
    ctr: 0.025,
    cpc: 1.00,
    roas: 3.9,
    createdAt: '2025-09-15T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  {
    id: 'global_campaign_3',
    name: 'Multi-Region Campaign',
    accountId: '3',
    budget: { daily: 2000 },
    status: 'active',
    spend: 50000.00,
    spendLastWeek: 48000.00,
    impressions: 2000000,
    clicks: 50000,
    conversions: 1000,
    ctr: 0.025,
    cpc: 1.00,
    roas: 4.1,
    createdAt: '2025-10-01T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  },
  {
    id: 'global_campaign_4',
    name: 'Enterprise B2B Campaign',
    accountId: '3',
    budget: { daily: 1500 },
    status: 'active',
    spend: 37500.00,
    spendLastWeek: 36000.00,
    impressions: 1500000,
    clicks: 37500,
    conversions: 750,
    ctr: 0.025,
    cpc: 1.00,
    roas: 4.3,
    createdAt: '2025-10-10T10:00:00Z',
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString()
  }
]

// Combine all campaigns with accountId
export const MOCK_CAMPAIGNS = [
  ...ACME_CAMPAIGNS.map(c => ({ ...c, accountId: '1' })),
  ...TECH_STARTUP_CAMPAIGNS,
  ...GLOBAL_MARKETING_CAMPAIGNS
]

// Mock Alerts Data - Account-specific alerts
const ACME_ALERTS = [
  {
    id: 'alert_1',
    severity: 'warning',
    message: 'Campaign "Summer Sale 2025" has low ROAS (2.8x). Consider optimizing targeting or pausing.',
    action: {
      type: 'pause_campaign',
      params: { campaignId: 'campaign_1' },
      label: 'Pause Campaign'
    },
    createdAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
  },
  {
    id: 'alert_2',
    severity: 'error',
    message: 'Budget threshold exceeded for campaign "Black Friday Sale". Daily spend limit reached.',
    action: {
      type: 'update_budget',
      params: { campaignId: 'campaign_2', budget: { daily: 250 } },
      label: 'Increase Budget'
    },
    createdAt: new Date(Date.now() - 1800000).toISOString() // 30 minutes ago
  },
  {
    id: 'alert_3',
    severity: 'error',
    message: 'Sync failed for campaign "Year End Sale". Click to retry synchronization.',
    action: {
      type: 'retry_sync',
      params: { campaignId: 'campaign_4' },
      label: 'Retry Sync'
    },
    createdAt: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
  },
  {
    id: 'alert_4',
    severity: 'info',
    message: 'Optimization opportunity: Campaign "Cyber Monday" could benefit from copy refresh. CTR below average.',
    action: {
      type: 'optimize_copy',
      params: { campaignId: 'campaign_3' },
      label: 'Optimize Copy'
    },
    createdAt: new Date(Date.now() - 5400000).toISOString() // 1.5 hours ago
  },
  {
    id: 'alert_5',
    severity: 'warning',
    message: 'Campaign "Old Campaign" has stale data (last synced 6 hours ago). Refresh to get latest metrics.',
    action: {
      type: 'refresh_campaign',
      params: { campaignId: 'campaign_5' },
      label: 'Refresh Data'
    },
    createdAt: new Date(Date.now() - 900000).toISOString() // 15 minutes ago
  }
].map(a => ({ ...a, accountId: '1' }))

const TECH_STARTUP_ALERTS = [
  {
    id: 'tech_alert_1',
    accountId: '2',
    severity: 'info',
    message: 'Campaign "Product Launch Q4" performing well. Consider increasing budget.',
    action: {
      type: 'update_budget',
      params: { campaignId: 'tech_campaign_1', budget: { daily: 600 } },
      label: 'Increase Budget'
    },
    createdAt: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: 'tech_alert_2',
    accountId: '2',
    severity: 'warning',
    message: 'Campaign "Developer Tools" is paused. Consider reactivating.',
    action: {
      type: 'resume_campaign',
      params: { campaignId: 'tech_campaign_3' },
      label: 'Resume Campaign'
    },
    createdAt: new Date(Date.now() - 3600000).toISOString()
  }
]

const GLOBAL_MARKETING_ALERTS = [
  {
    id: 'global_alert_1',
    accountId: '3',
    severity: 'info',
    message: 'Campaign "International Expansion" has high ROAS (4.5x). Great performance!',
    action: {
      type: 'optimize_copy',
      params: { campaignId: 'global_campaign_1' },
      label: 'Optimize Copy'
    },
    createdAt: new Date(Date.now() - 900000).toISOString()
  },
  {
    id: 'global_alert_2',
    accountId: '3',
    severity: 'warning',
    message: 'Campaign "Brand Awareness Campaign" could benefit from audience expansion.',
    action: {
      type: 'optimize_copy',
      params: { campaignId: 'global_campaign_2' },
      label: 'Optimize Targeting'
    },
    createdAt: new Date(Date.now() - 5400000).toISOString()
  }
]

export const MOCK_ALERTS = [
  ...ACME_ALERTS,
  ...TECH_STARTUP_ALERTS,
  ...GLOBAL_MARKETING_ALERTS
]

// Mock Logs Data - Activity log entries for transparency and trust
export const MOCK_LOGS = [
  // AI Agent Action - Campaign Paused (with reasoning)
  {
    id: 'log_1',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'campaign_paused',
    subject: {
      type: 'campaign',
      id: 'campaign_1',
      name: 'Summer Sale 2025'
    },
    changes: [
      {
        field: 'status',
        before: 'active',
        after: 'paused'
      }
    ],
    reasoning: {
      why: 'Daily spend exceeded 150% of target ($175 vs $100) while ROAS fell below 2.5x threshold (2.1x vs 2.5x target)',
      context: {
        metrics: {
          spend: 175,
          spendTarget: 100,
          roas: 2.1,
          roasTarget: 2.5
        },
        thresholds: {
          spendThreshold: 150,
          roasThreshold: 2.5
        },
        trends: ['ROAS declining 15% per day over last 3 days', 'Spend accelerating beyond target']
      },
      expectedImpact: 'Save ~$75/day, prevent $2,250/month waste',
      confidence: 85
    },
    undoable: true,
    undoData: {
      snapshot: { status: 'active' },
      warning: 'This will resume the campaign and may result in continued budget overrun'
    },
    tags: ['budget', 'critical', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  },
  // User Action - Budget Increased
  {
    id: 'log_2',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    actor: 'user',
    actorName: 'You',
    action: 'budget_changed',
    subject: {
      type: 'campaign',
      id: 'campaign_2',
      name: 'Black Friday Sale'
    },
    changes: [
      {
        field: 'budget.daily',
        before: 50,
        after: 200
      }
    ],
    undoable: true,
    undoData: {
      snapshot: { budget: { daily: 50 } },
      warning: 'This will reduce daily budget back to $50'
    },
    tags: ['budget', 'manual'],
    relatedLogIds: [],
    accountId: '1'
  },
  // AI Agent Action - Copy Optimized (with outcome)
  {
    id: 'log_3',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'copy_optimized',
    subject: {
      type: 'ad',
      id: 'ad_1',
      name: 'Holiday Promo'
    },
    changes: [
      {
        field: 'headline',
        before: 'Holiday Sale 🎄',
        after: 'Save 40% on Holiday Gifts 🎁'
      },
      {
        field: 'description',
        before: 'Shop our holiday collection',
        after: 'Limited time: Save 40% on all holiday gifts. Free shipping!'
      }
    ],
    reasoning: {
      why: 'Original headline CTR (1.8%) below account average (2.4%). New variant predicted to improve CTR by 25%',
      context: {
        metrics: {
          ctr: 1.8,
          accountAverageCtr: 2.4
        },
        thresholds: {},
        trends: ['CTR declining over past week']
      },
      expectedImpact: '+25% CTR, +$150/day revenue',
      confidence: 78
    },
    outcome: {
      measuredAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      metrics: {
        ctr: 2.3,
        ctrChange: 28
      },
      summary: 'CTR improved to 2.3% (+28% ✓)',
      status: 'improved'
    },
    undoable: true,
    undoData: {
      snapshot: {
        headline: 'Holiday Sale 🎄',
        description: 'Shop our holiday collection'
      },
      warning: 'This will revert to the original lower-performing copy'
    },
    tags: ['copy', 'optimization', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  },
  // AI Agent Action - Campaign Created
  {
    id: 'log_4',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'campaign_created',
    subject: {
      type: 'campaign',
      id: 'campaign_new_1',
      name: 'apple'
    },
    changes: [
      {
        field: 'status',
        before: null,
        after: 'active'
      },
      {
        field: 'budget.daily',
        before: null,
        after: 2000
      }
    ],
    reasoning: {
      why: 'Created campaign based on user request: "Create campaign for Apple $2000 a day focus on runners"',
      context: {
        metrics: {},
        thresholds: {},
        trends: []
      },
      expectedImpact: 'New campaign targeting runners with $2,000/day budget',
      confidence: 95
    },
    undoable: false,
    tags: ['creation', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  },
  // User Action - Campaign Deleted
  {
    id: 'log_5',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    actor: 'user',
    actorName: 'You',
    action: 'campaign_deleted',
    subject: {
      type: 'campaign',
      id: 'campaign_old',
      name: 'Old Test Campaign'
    },
    changes: [
      {
        field: 'status',
        before: 'active',
        after: 'deleted'
      }
    ],
    undoable: false,
    tags: ['deletion', 'manual'],
    relatedLogIds: [],
    accountId: '1'
  },
  // AI Agent Action - Budget Updated (with reasoning)
  {
    id: 'log_6',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'budget_changed',
    subject: {
      type: 'campaign',
      id: 'campaign_3',
      name: 'Cyber Monday'
    },
    changes: [
      {
        field: 'budget.daily',
        before: 150,
        after: 200
      }
    ],
    reasoning: {
      why: 'Campaign performing well (ROAS 3.2x, above 2.5x target). Increasing budget to scale successful campaign',
      context: {
        metrics: {
          roas: 3.2,
          roasTarget: 2.5,
          conversions: 8
        },
        thresholds: {
          roasThreshold: 2.5
        },
        trends: ['ROAS stable and above target', 'Conversions increasing']
      },
      expectedImpact: '+33% daily spend, +$160/day revenue',
      confidence: 82
    },
    undoable: true,
    undoData: {
      snapshot: { budget: { daily: 150 } },
      warning: 'This will reduce budget back to $150/day'
    },
    tags: ['budget', 'optimization', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  },
  // System Action - Sync Failed
  {
    id: 'log_7',
    timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(), // 7 hours ago
    actor: 'system',
    actorName: 'Google Ads API',
    action: 'sync_failed',
    subject: {
      type: 'campaign',
      id: 'campaign_4',
      name: 'Year End Sale'
    },
    changes: [],
    undoable: false,
    tags: ['sync', 'error'],
    relatedLogIds: [],
    accountId: '1'
  },
  // AI Agent Action - Campaign Resumed
  {
    id: 'log_8',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'campaign_resumed',
    subject: {
      type: 'campaign',
      id: 'campaign_9',
      name: 'Paused Campaign'
    },
    changes: [
      {
        field: 'status',
        before: 'paused',
        after: 'active'
      }
    ],
    reasoning: {
      why: 'Campaign conditions improved. ROAS now above threshold (2.8x vs 2.5x target)',
      context: {
        metrics: {
          roas: 2.8,
          roasTarget: 2.5
        },
        thresholds: {
          roasThreshold: 2.5
        },
        trends: ['ROAS improved after pause period']
      },
      expectedImpact: 'Resume campaign with improved performance',
      confidence: 75
    },
    undoable: true,
    undoData: {
      snapshot: { status: 'paused' },
      warning: 'This will pause the campaign again'
    },
    tags: ['status', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  },
  // User Action - Campaign Updated
  {
    id: 'log_9',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    actor: 'user',
    actorName: 'You',
    action: 'campaign_updated',
    subject: {
      type: 'campaign',
      id: 'campaign_5',
      name: 'Old Campaign'
    },
    changes: [
      {
        field: 'name',
        before: 'Old Campaign',
        after: 'Updated Campaign Name'
      }
    ],
    undoable: true,
    undoData: {
      snapshot: { name: 'Old Campaign' },
      warning: 'This will revert the campaign name'
    },
    tags: ['update', 'manual'],
    relatedLogIds: [],
    accountId: '1'
  },
  // AI Agent Action - Targeting Updated
  {
    id: 'log_10',
    timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(), // 18 hours ago
    actor: 'agent',
    actorName: 'AI Agent',
    action: 'targeting_updated',
    subject: {
      type: 'campaign',
      id: 'campaign_7',
      name: 'Enterprise Campaign'
    },
    changes: [
      {
        field: 'targeting.ageRange',
        before: '18-65',
        after: '25-45'
      },
      {
        field: 'targeting.interests',
        before: ['general'],
        after: ['technology', 'business']
      }
    ],
    reasoning: {
      why: 'Narrowing targeting to 25-45 age range with tech/business interests to improve conversion rate',
      context: {
        metrics: {
          conversionRate: 2.5,
          targetConversionRate: 3.0
        },
        thresholds: {
          conversionRateThreshold: 3.0
        },
        trends: ['Conversion rate below target', 'Older demographics underperforming']
      },
      expectedImpact: '+20% conversion rate, +$500/day revenue',
      confidence: 70
    },
    undoable: true,
    undoData: {
      snapshot: {
        targeting: {
          ageRange: '18-65',
          interests: ['general']
        }
      },
      warning: 'This will revert to broader targeting'
    },
    tags: ['targeting', 'optimization', 'automation'],
    relatedLogIds: [],
    accountId: '1'
  }
]

