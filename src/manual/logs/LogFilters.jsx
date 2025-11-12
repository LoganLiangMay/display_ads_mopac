// LogFilters Component
// Filter controls for logs: actor, action type, date range, search

import { useState, useEffect } from 'react'
import React from 'react'
import { FilterPills } from '@/common/FilterPills'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { Search, X, Calendar } from 'lucide-react'
import { useDebounce } from '@/utils/useDebounce'

const ACTOR_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'agent', label: 'Agent Actions' },
  { id: 'user', label: 'Your Actions' },
  { id: 'system', label: 'System' }
]

const ACTION_OPTIONS = [
  { id: 'all', label: 'All Actions' },
  { id: 'campaign_paused', label: 'Campaign Paused' },
  { id: 'campaign_resumed', label: 'Campaign Resumed' },
  { id: 'campaign_created', label: 'Campaign Created' },
  { id: 'campaign_deleted', label: 'Campaign Deleted' },
  { id: 'budget_changed', label: 'Budget Changed' },
  { id: 'copy_optimized', label: 'Copy Optimized' },
  { id: 'targeting_updated', label: 'Targeting Updated' },
  { id: 'sync_failed', label: 'Sync Failed' }
]

/**
 * LogFilters Component
 */
export const LogFilters = ({ filters, onFiltersChange, onClear }) => {
  const [searchTerm, setSearchTerm] = useState(filters.searchTerm || '')
  const debouncedSearchTerm = useDebounce(searchTerm, 300)
  
  // Update filters when debounced search term changes
  React.useEffect(() => {
    if (debouncedSearchTerm !== filters.searchTerm) {
      onFiltersChange({ ...filters, searchTerm: debouncedSearchTerm })
    }
  }, [debouncedSearchTerm]) // eslint-disable-line react-hooks/exhaustive-deps
  
  const handleActorChange = (actor) => {
    onFiltersChange({ ...filters, actor })
  }
  
  const handleActionChange = (action) => {
    onFiltersChange({ ...filters, action })
  }
  
  const handleStartDateChange = (e) => {
    onFiltersChange({
      ...filters,
      startDate: e.target.value ? new Date(e.target.value).toISOString() : null
    })
  }
  
  const handleEndDateChange = (e) => {
    onFiltersChange({
      ...filters,
      endDate: e.target.value ? new Date(e.target.value + 'T23:59:59').toISOString() : null
    })
  }
  
  const handleSearchChange = (value) => {
    setSearchTerm(value)
    onFiltersChange({ ...filters, searchTerm: value })
  }
  
  const handleClear = () => {
    setSearchTerm('')
    onClear()
  }
  
  const hasActiveFilters = filters.actor !== 'all' || 
                          filters.action !== 'all' || 
                          filters.startDate || 
                          filters.endDate || 
                          filters.searchTerm
  
  return (
    <div className="space-y-4 mb-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <Input
          type="text"
          placeholder="Search logs..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchTerm && (
          <button
            onClick={() => handleSearchChange('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Actor Filter */}
      <div>
        <FilterPills
          options={ACTOR_OPTIONS}
          active={filters.actor || 'all'}
          onChange={handleActorChange}
        />
      </div>
      
      {/* Action Type Filter */}
      <div>
        <FilterPills
          options={ACTION_OPTIONS}
          active={filters.action || 'all'}
          onChange={handleActionChange}
        />
      </div>
      
      {/* Date Range & Clear */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-neutral-500" />
          <Input
            type="date"
            value={filters.startDate ? new Date(filters.startDate).toISOString().split('T')[0] : ''}
            onChange={handleStartDateChange}
            placeholder="Start date"
            className="w-40"
          />
          <span className="text-neutral-500">to</span>
          <Input
            type="date"
            value={filters.endDate ? new Date(filters.endDate).toISOString().split('T')[0] : ''}
            onChange={handleEndDateChange}
            placeholder="End date"
            className="w-40"
          />
        </div>
        
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Clear Filters
          </Button>
        )}
      </div>
    </div>
  )
}

