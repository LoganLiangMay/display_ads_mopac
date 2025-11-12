// MSW Browser Setup
// This file initializes MSW worker in the browser

import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// Only setup MSW if VITE_USE_MOCKS is true
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'

// Export a promise that resolves when MSW is ready
export const mswReady = useMocks
  ? (async () => {
      try {
        // Setup MSW worker with handlers
        const worker = setupWorker(...handlers)
        
        // Start the worker with proper configuration
        await worker.start({
          onUnhandledRequest: 'bypass', // Don't warn about unhandled requests
          serviceWorker: {
            url: '/mockServiceWorker.js',
          },
        })
        console.log('✅ MSW worker started successfully')
        return true
      } catch (error) {
        console.error('❌ Failed to start MSW worker:', error)
        console.error('Make sure mockServiceWorker.js exists in the public directory')
        // Don't block app startup if MSW fails
        return false
      }
    })()
  : Promise.resolve(false)

if (!useMocks) {
  console.log('ℹ️ MSW mocks disabled (VITE_USE_MOCKS=false)')
}

