// App Component - Root component with Router
import { useState, useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { ToastContainer } from './common/Toast'
import { ErrorBoundary } from './components/ErrorBoundary'
import { CommandPalette } from './common/CommandPalette'

function App() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <ToastContainer />
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onExecute={(command, params) => {
          // Command execution is handled by event listeners
          console.log('Command executed:', command.name, params)
        }}
      />
    </ErrorBoundary>
  )
}

export default App
