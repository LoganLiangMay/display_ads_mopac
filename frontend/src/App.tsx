import { useState } from 'react'
import { useAppContext } from './contexts/AppContext'
import ConfigureThresholds from './components/ConfigureThresholds'
import { generateReport } from './api/client'
import type { ThresholdConfig } from './types'

function App() {
  const { state, actions } = useAppContext()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateReport = async (thresholds: ThresholdConfig) => {
    setIsLoading(true)
    setError(null)

    try {
      await generateReport(thresholds)
      actions.setThresholds(thresholds)
      actions.setCurrentStep(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate report')
      console.error('Error generating report:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {state.currentStep === 0 && (
        <ConfigureThresholds
          onGenerateReport={handleGenerateReport}
          loading={isLoading}
        />
      )}

      {state.currentStep === 1 && (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-blue-600 mb-4">
              Step 1: Tabbed Performance Report
            </h1>
            <p className="text-gray-600 mb-2">
              This view will be implemented in the next story
            </p>
            <p className="text-sm text-gray-500">
              Current step: {state.currentStep} | Tab: {state.currentTab}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}
    </>
  )
}

export default App
