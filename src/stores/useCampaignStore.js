// Campaign Store - Zustand store for campaign state management
import { create } from 'zustand'

/**
 * Campaign Store
 * Manages campaign data, loading states, errors, and sync status
 */
export const useCampaignStore = create((set, get) => ({
  // State
  campaigns: [],
  loading: false,
  error: null,
  lastSync: null,
  selectedCampaignIds: [],
  pagination: {
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
    hasMore: false
  },

  // Actions
  setCampaigns: (campaigns, pagination = null) => set({ 
    campaigns,
    ...(pagination && { pagination })
  }),
  
  setLoading: (loading) => set({ loading }),
  
  setError: (error) => set({ error }),
  
  /**
   * Add campaign with optimistic status
   * Used when creating a new campaign - adds immediately with 'optimistic' status
   */
  addCampaign: (campaign) => {
    const optimisticCampaign = {
      ...campaign,
      _syncStatus: campaign._syncStatus || 'optimistic',
      _lastSync: campaign._lastSync || null
    }
    const campaigns = [...get().campaigns, optimisticCampaign]
    set({ campaigns })
  },
  
  updateCampaign: (id, updates) => {
    const campaigns = get().campaigns.map(campaign =>
      campaign.id === id ? { ...campaign, ...updates } : campaign
    )
    set({ campaigns })
  },
  
  removeCampaign: (id) => {
    const campaigns = get().campaigns.filter(campaign => campaign.id !== id)
    set({ campaigns })
  },
  
  // Sync status management
  updateSyncStatus: (id, status) => {
    const campaigns = get().campaigns.map(campaign =>
      campaign.id === id ? { ...campaign, _syncStatus: status } : campaign
    )
    set({ campaigns })
  },
  
  /**
   * Verify campaign after optimistic update
   * Called after API verification (10s delay)
   */
  verifyCampaign: (id, verifiedCampaign) => {
    const campaigns = get().campaigns.map(campaign =>
      campaign.id === id
        ? {
            ...verifiedCampaign,
            _syncStatus: 'synced',
            _lastSync: new Date().toISOString()
          }
        : campaign
    )
    set({ campaigns })
  },
  
  setLastSync: (timestamp) => set({ lastSync: timestamp }),
  
  // Selection management
  selectCampaign: (id) => {
    const selectedIds = get().selectedCampaignIds
    if (!selectedIds.includes(id)) {
      set({ selectedCampaignIds: [...selectedIds, id] })
    }
  },
  
  deselectCampaign: (id) => {
    const selectedIds = get().selectedCampaignIds.filter(selectedId => selectedId !== id)
    set({ selectedCampaignIds: selectedIds })
  },
  
  selectAll: (ids) => {
    set({ selectedCampaignIds: ids })
  },
  
  deselectAll: () => {
    set({ selectedCampaignIds: [] })
  },
  
  // Reset store
  reset: () => set({
    campaigns: [],
    loading: false,
    error: null,
    lastSync: null,
    selectedCampaignIds: [],
    pagination: {
      page: 1,
      limit: 50,
      total: 0,
      totalPages: 0,
      hasMore: false
    }
  })
}))
