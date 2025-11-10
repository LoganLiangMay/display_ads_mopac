import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Initialize MSW mocks (if enabled) and wait for it to be ready
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'

async function initApp() {
  if (useMocks) {
    // Wait for MSW to be ready before rendering the app
    const { mswReady } = await import('./mocks/browser.js')
    await mswReady
  }

  // Import App component
  const App = (await import('./App.jsx')).default

  // Render the app
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

// Start the app initialization
initApp().catch((error) => {
  console.error('Failed to initialize app:', error)
  // Fallback: render app anyway if MSW fails
  import('./App.jsx').then(({ default: App }) => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
})
