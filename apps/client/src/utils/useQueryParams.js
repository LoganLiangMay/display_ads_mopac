// useQueryParams Hook
// Provides utilities for reading and writing query parameters

import { useSearchParams } from 'react-router-dom'

/**
 * Hook for managing URL query parameters
 * 
 * @returns {Object} Object with getParam, setParam, removeParam functions
 * 
 * @example
 * const { getParam, setParam, removeParam } = useQueryParams()
 * const status = getParam('status') // Get 'status' query param
 * setParam('status', 'active') // Set 'status' to 'active'
 * removeParam('status') // Remove 'status' query param
 */
export const useQueryParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const getParam = (key) => {
    return searchParams.get(key)
  }

  const setParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams)
    if (value === null || value === undefined || value === '') {
      newParams.delete(key)
    } else {
      newParams.set(key, value)
    }
    setSearchParams(newParams, { replace: true })
  }

  const removeParam = (key) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.delete(key)
    setSearchParams(newParams, { replace: true })
  }

  const getAllParams = () => {
    return Object.fromEntries(searchParams.entries())
  }

  return {
    getParam,
    setParam,
    removeParam,
    getAllParams
  }
}

