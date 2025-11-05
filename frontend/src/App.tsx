import { useAppContext } from './contexts/AppContext'

function App() {
  const { state } = useAppContext()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          React + TypeScript + Tailwind
        </h1>
        <p className="text-gray-600 mb-2">
          Project setup complete
        </p>
        <p className="text-sm text-gray-500">
          Current step: {state.currentStep} | Tab: {state.currentTab}
        </p>
      </div>
    </div>
  )
}

export default App
