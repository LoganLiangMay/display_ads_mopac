import { useState } from 'react'
import { useAppContext } from './contexts/AppContext'
import ConfigureThresholds from './components/ConfigureThresholds'
import TabbedPerformanceReport from './components/TabbedPerformanceReport'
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
        <TabbedPerformanceReport
          currentTab={state.currentTab}
          currentView={state.currentView}
          selectedCategory={state.selectedCategory}
          selectedHeadlines={state.selectedHeadlines}
          onTabChange={actions.setCurrentTab}
          onViewChange={actions.setCurrentView}
          onCategoryClick={actions.setSelectedCategory}
          onSelectionChange={actions.setSelectedHeadlines}
          onNext={() => actions.setCurrentStep(2)}
        />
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
