// App Component - Root component with Router
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { ToastContainer } from './common/Toast'
import { ErrorBoundary } from './components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <ToastContainer />
    </ErrorBoundary>
  )
}

export default App
