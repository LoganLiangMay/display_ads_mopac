// MSW Browser Setup
// This file initializes MSW worker in the browser

import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// Only setup MSW if VITE_USE_MOCKS is true
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'

if (useMocks) {
  // Setup MSW worker with handlers
  const worker = setupWorker(...handlers)
  
  // Start the worker with proper configuration
  worker.start({
    onUnhandledRequest: 'bypass', // Don't warn about unhandled requests
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  }).then(() => {
    console.log('✅ MSW worker started successfully')
  }).catch((error) => {
    console.error('❌ Failed to start MSW worker:', error)
    console.error('Make sure mockServiceWorker.js exists in the public directory')
  })
} else {
  console.log('ℹ️ MSW mocks disabled (VITE_USE_MOCKS=false)')
}

