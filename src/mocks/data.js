// Mock Data Fixtures
// Contains 13+ campaigns with edge cases for testing

export const MOCK_CAMPAIGNS = [
  // Standard active campaign
  {
    id: 'campaign_1',
    name: 'Summer Sale 2025',
    budget: { daily: 100, total: 3000 },
    status: 'active',
    spend: 2450.50,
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

