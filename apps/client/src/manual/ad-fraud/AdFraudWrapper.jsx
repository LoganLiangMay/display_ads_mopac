// Ad Fraud Wrapper
// Integrates apps/fraudguard Streamlit dashboard via iframe
// Shares auth + global state, embeds Streamlit dashboard

import { useEffect, useState, useRef } from 'react'
import { useAccountStore } from '@/stores/useAccountStore'
import { Alert } from '@/common/Alert'
import { LoadingState } from '@/common/LoadingState'

/**
 * AdFraudWrapper Component
 * 
 * Wraps the FraudGuard Streamlit dashboard within the unified client via iframe.
 * 
 * Features:
 * - Shares auth context (via URL params or postMessage)
 * - Shares account context (via URL params)
 * - Embeds Streamlit dashboard in iframe
 * - Handles loading states and errors
 * - Manages iframe communication
 */
export const AdFraudWrapper = () => {
  const { currentAccountId } = useAccountStore()
  const iframeRef = useRef(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [iframeReady, setIframeReady] = useState(false)

  // Streamlit dashboard URL
  // In development: localhost:8501
  // In production: would be deployed Streamlit service URL
  const streamlitUrl = import.meta.env.VITE_FRAUDGUARD_DASHBOARD_URL || 'http://localhost:8501'

  // Build URL with auth context
  const buildDashboardUrl = () => {
    const url = new URL(streamlitUrl)
    
    // Add auth token if available
    const authToken = localStorage.getItem('auth_token')
    if (authToken) {
      url.searchParams.set('token', authToken)
    }
    
    // Add account ID
    if (currentAccountId) {
      url.searchParams.set('account_id', currentAccountId.toString())
    }
    
    return url.toString()
  }

  // Handle iframe load
  const handleIframeLoad = () => {
    setIsLoading(false)
    setIframeReady(true)
    
    // Send auth context via postMessage (if iframe supports it)
    if (iframeRef.current?.contentWindow) {
      try {
        const authToken = localStorage.getItem('auth_token')
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'AUTH_CONTEXT',
            token: authToken,
            accountId: currentAccountId
          },
          streamlitUrl
        )
      } catch (err) {
        // PostMessage may fail if iframe hasn't loaded or CORS issues
        console.debug('Could not send postMessage to iframe:', err)
      }
    }
  }

  // Handle iframe errors
  const handleIframeError = () => {
    setIsLoading(false)
    setError({
      message: 'Failed to load FraudGuard dashboard. Please ensure the Streamlit dashboard is running.',
      details: `Expected at: ${streamlitUrl}`
    })
  }

  // Listen for messages from iframe
  useEffect(() => {
    const handleMessage = (event) => {
      // Verify origin for security
      if (event.origin !== new URL(streamlitUrl).origin) {
        return
      }

      // Handle messages from Streamlit dashboard
      if (event.data && event.data.type === 'STREAMLIT_READY') {
        setIframeReady(true)
        setIsLoading(false)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [streamlitUrl])

  // Update iframe URL when account changes
  useEffect(() => {
    if (iframeRef.current && iframeReady) {
      // Reload iframe with new account ID
      iframeRef.current.src = buildDashboardUrl()
    }
  }, [currentAccountId, streamlitUrl])

  return (
    <div className="h-full w-full flex flex-col" style={{ minHeight: 0 }}>
      {/* Error State */}
      {error && (
        <div className="p-6 bg-white border-b border-neutral-200">
          <Alert variant="error">
            <div>
              <p className="font-semibold">{error.message}</p>
              {error.details && (
                <p className="text-sm mt-2 text-neutral-600">{error.details}</p>
              )}
              <div className="mt-4 text-sm">
                <p className="font-medium mb-2">To start the dashboard locally:</p>
                <code className="block bg-neutral-100 p-2 rounded mt-2">
                  cd apps/fraudguard/dashboard && streamlit run app.py --server.port=8501
                </code>
              </div>
            </div>
          </Alert>
        </div>
      )}

      {/* Loading State */}
      {isLoading && !error && (
        <div className="flex-1 flex items-center justify-center bg-white">
          <LoadingState message="Loading FraudGuard dashboard..." />
        </div>
      )}

      {/* Iframe Container - Takes full remaining space */}
      {!error && (
        <div 
          className="flex-1 relative w-full" 
          style={{ 
            minHeight: 0,
            height: isLoading ? 0 : '100%',
            overflow: 'hidden'
          }}
        >
          <iframe
            ref={iframeRef}
            src={buildDashboardUrl()}
            className="absolute inset-0 w-full h-full border-0"
            title="FraudGuard Dashboard"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            allow="clipboard-read; clipboard-write"
            style={{
              display: isLoading ? 'none' : 'block',
              width: '100%',
              height: '100%'
            }}
          />
        </div>
      )}
    </div>
  )
}

