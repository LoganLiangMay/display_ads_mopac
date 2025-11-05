import { useState, useEffect } from 'react'
import { useAppContext } from '@/contexts/AppContext'
import ConfigureThresholds from './ConfigureThresholds'
import TabbedPerformanceReport from './TabbedPerformanceReport'
import ReplacementPanel from './ReplacementPanel'
import { BrainstormChat } from './BrainstormChat'
import { CategoryDefinition } from './CategoryDefinition'
import { generateReport, fetchPerformanceReport } from '@/api/client'
import type { ThresholdConfig, PerformanceReport, HeadlineData } from '@/types'

export default function AppRouter() {
  const { state, actions } = useAppContext()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [performanceData, setPerformanceData] = useState<PerformanceReport | null>(null)
  const [brainstormHeadlineId, setBrainstormHeadlineId] = useState<string | null>(null)

  // Load performance data when needed for Step 2
  useEffect(() => {
    const loadPerformanceData = async () => {
      if (state.currentStep === 2 && !performanceData) {
        try {
          const data = await fetchPerformanceReport()
          setPerformanceData(data)
        } catch (err) {
          console.error('Error loading performance data:', err)
        }
      }
    }

    loadPerformanceData()
  }, [state.currentStep, performanceData])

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

  // Get selected headlines data
  const getSelectedHeadlines = (): HeadlineData[] => {
    if (!performanceData) return []

    return state.selectedHeadlines
      .map(id => {
        return (
          performanceData.lowPerformers.assets.find(h => h.id === id) ||
          performanceData.highPerformers.assets.find(h => h.id === id)
        )
      })
      .filter((h): h is HeadlineData => h !== undefined)
  }

  return (
    <>
      {/* TEMPORARY: Testing CategoryDefinition component (Story 3.5.1) */}
      {state.currentStep === -1 && (
        <CategoryDefinition
          onAICategorizationStart={() => console.log('AI Categorization started')}
          onCustomCategorizationSubmit={(cats) => console.log('Custom categories:', cats)}
        />
      )}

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

      {state.currentStep === 2 && (
        <ReplacementPanel
          selectedHeadlines={getSelectedHeadlines()}
          suggestions={state.suggestions}
          loadingSuggestions={state.loadingSuggestions}
          onBack={() => actions.setCurrentStep(1)}
          onApply={(headlineId) => {
            actions.openConfirmationModal('apply', headlineId)
          }}
          onCreateTest={(headlineId) => {
            actions.openConfirmationModal('test', headlineId)
          }}
          onGenerateVariants={(headlineId) => {
            console.log('Generate variants for:', headlineId)
            // Future: Story 1.5
          }}
          onBrainstorm={(headlineId) => {
            setBrainstormHeadlineId(headlineId)
          }}
          onDone={() => actions.setCurrentStep(1)}
          setSuggestion={actions.setSuggestion}
          setLoadingSuggestion={actions.setLoadingSuggestion}
        />
      )}

      {/* Brainstorm Chat Modal */}
      {brainstormHeadlineId && performanceData && (
        <BrainstormChat
          originalHeadline={
            getSelectedHeadlines().find(h => h.id === brainstormHeadlineId)!
          }
          onClose={() => setBrainstormHeadlineId(null)}
          onApply={(suggestion) => {
            actions.setSuggestion(brainstormHeadlineId, suggestion)
            setBrainstormHeadlineId(null)
            actions.openConfirmationModal('apply', brainstormHeadlineId)
          }}
          onCreateTest={(suggestion) => {
            actions.setSuggestion(brainstormHeadlineId, suggestion)
            setBrainstormHeadlineId(null)
            actions.openConfirmationModal('test', brainstormHeadlineId)
          }}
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
