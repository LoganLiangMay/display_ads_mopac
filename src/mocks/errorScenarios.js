// Error Scenario Handlers
// Allows toggling error scenarios via localStorage for testing

export const ERROR_SCENARIOS = {
  NONE: 'none',
  NETWORK_ERROR: 'network_error',
  UNAUTHORIZED: 'unauthorized',
  RATE_LIMIT: 'rate_limit',
  VALIDATION_ERROR: 'validation_error',
  DUPLICATE_NAME: 'duplicate_name',
  VERSION_CONFLICT: 'version_conflict',
  AGENT_ERROR: 'agent_error',
  SLOW_RESPONSE: 'slow_response'
}

/**
 * Set active error scenario
 * @param {string} scenario - Error scenario name (from ERROR_SCENARIOS)
 * 
 * @example
 * // In browser console:
 * import { setErrorScenario } from '@/mocks/errorScenarios'
 * setErrorScenario('unauthorized')
 * // Refresh page -> all API calls return 401
 */
export const setErrorScenario = (scenario) => {
  if (scenario === ERROR_SCENARIOS.NONE || !scenario) {
    localStorage.removeItem('MSW_ERROR_SCENARIO')
    console.log('✅ Error scenario cleared')
  } else {
    localStorage.setItem('MSW_ERROR_SCENARIO', scenario)
    console.log(`✅ Error scenario set to: ${scenario}`)
    console.log('Refresh the page to apply the error scenario')
  }
}

/**
 * Get active error scenario
 * @returns {string|null} Active error scenario or null
 */
export const getActiveErrorScenario = () => {
  return localStorage.getItem('MSW_ERROR_SCENARIO') || null
}

// Make setErrorScenario available globally for easy console access
if (typeof window !== 'undefined') {
  window.setErrorScenario = setErrorScenario
  window.getErrorScenario = getActiveErrorScenario
  window.ERROR_SCENARIOS = ERROR_SCENARIOS
}

