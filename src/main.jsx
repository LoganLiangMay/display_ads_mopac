import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Initialize MSW mocks (if enabled)
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
if (useMocks) {
  // Import MSW browser setup (it handles async initialization internally)
  import('./mocks/browser.js')
}

// Import App component
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
