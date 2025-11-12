// useServiceData Hook
// Service-specific data fetching with error handling, caching, and stale data support

import { useState, useEffect, useRef, useCallback } from 'react'
import { apiClient } from '@/api/client'

/**
 * Hook for fetching data from a specific service with built-in error handling,
 * caching, and stale data support.
 * 
 * @param {string} service - Service name (for logging/monitoring)
 * @param {string} endpoint - API endpoint to call
 * @param {Object} options - Options
 * @param {boolean} options.enabled - Whether to fetch immediately
 * @param {number} options.refetchInterval - Interval to refetch (ms)
 * @param {number} options.staleTime - Time before data is considered stale (ms)
 * @returns {Object} Query result with service metadata
 */
export const useServiceData = (service, endpoint, options = {}) => {
  const {
    enabled = true,
    refetchInterval,
    staleTime = 5 * 60 * 1000 // Default 5 min
  } = options
  
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isRefetching, setIsRefetching] = useState(false)
  
  // Cache for stale data
  const cachedDataRef = useRef(null)
  const cachedTimestampRef = useRef(null)
  
  const fetchData = useCallback(async (isRefetch = false) => {
    if (isRefetch) {
      setIsRefetching(true)
    } else {
      setIsLoading(true)
    }
    setError(null)
    
    try {
      const response = await apiClient(endpoint)
      setData(response)
      setLastUpdated(new Date())
      cachedDataRef.current = response
      cachedTimestampRef.current = Date.now()
      
      if (isRefetch) {
        setIsRefetching(false)
      } else {
        setIsLoading(false)
      }
    } catch (err) {
      console.error(`[${service}] Error fetching ${endpoint}:`, err)
      setError(err)
      
      if (isRefetch) {
        setIsRefetching(false)
      } else {
        setIsLoading(false)
      }
      
      // Keep cached data if available
      if (!cachedDataRef.current) {
        setData(null)
      }
    }
  }, [service, endpoint])
  
  // Initial fetch
  useEffect(() => {
    if (enabled) {
      fetchData(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]) // Only depend on enabled, fetchData is stable
  
  // Refetch interval
  useEffect(() => {
    if (!refetchInterval || !enabled) return
    
    const interval = setInterval(() => {
      fetchData(true)
    }, refetchInterval)
    
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetchInterval, enabled]) // Only depend on refetchInterval and enabled
  
  // Refetch function
  const refetch = useCallback(() => {
    fetchData(true)
  }, [fetchData])
  
  // Check if data is stale
  const isStale = cachedTimestampRef.current 
    ? Date.now() - cachedTimestampRef.current > staleTime
    : false
  
  return {
    data: data || cachedDataRef.current,
    isLoading,
    error,
    refetch,
    service,
    cachedData: cachedDataRef.current,
    lastUpdated,
    isRefetching,
    isStale
  }
}

