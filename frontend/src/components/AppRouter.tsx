import { useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import ConfigureThresholds from "./ConfigureThresholds";
import TabbedPerformanceReport from "./TabbedPerformanceReport";
import ReplacementPanel from "./ReplacementPanel";
import { BrainstormChat } from "./BrainstormChat";
import { CategoryDefinition } from "./CategoryDefinition";
import type { ThresholdConfig, HeadlineData } from "@/types";

export default function AppRouter() {
  const { state, actions } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brainstormHeadlineId, setBrainstormHeadlineId] = useState<
    string | null
  >(null);

  // According to Epic 3.6: No API calls - use mock data from AppContext
  const handleGenerateReport = async (thresholds: ThresholdConfig) => {
    setIsLoading(true);
    setError(null);

    try {
      // Store thresholds and move to Step 1 (no API call per Epic 3.6)
      actions.setThresholds(thresholds);
      actions.setCurrentStep(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate report"
      );
      console.error("Error generating report:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Get selected headlines data from AppContext performanceData
  const getSelectedHeadlines = (): HeadlineData[] => {
    if (!state.performanceData) return [];

    return state.selectedHeadlines
      .map((id) => {
        return (
          state.performanceData!.lowPerformers.assets.find(
            (h) => h.id === id
          ) ||
          state.performanceData!.highPerformers.assets.find((h) => h.id === id)
        );
      })
      .filter((h): h is HeadlineData => h !== undefined);
  };

  return (
    <>
      {/* TEMPORARY: Testing CategoryDefinition component (Story 3.5.1) */}
      {state.currentStep === -1 && (
        <CategoryDefinition
          onAICategorizationStart={() =>
            console.log("AI Categorization started")
          }
          onCustomCategorizationSubmit={(cats) =>
            console.log("Custom categories:", cats)
          }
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
            actions.openConfirmationModal("apply", headlineId);
          }}
          onCreateTest={(headlineId) => {
            actions.openConfirmationModal("test", headlineId);
          }}
          onGenerateVariants={(headlineId) => {
            console.log("Generate variants for:", headlineId);
            // Future: Story 1.5
          }}
          onBrainstorm={(headlineId) => {
            setBrainstormHeadlineId(headlineId);
          }}
          onDone={() => actions.setCurrentStep(1)}
          setSuggestion={actions.setSuggestion}
          setLoadingSuggestion={actions.setLoadingSuggestion}
        />
      )}

      {/* Brainstorm Chat Modal */}
      {brainstormHeadlineId && state.performanceData && (
        <BrainstormChat
          originalHeadline={
            getSelectedHeadlines().find((h) => h.id === brainstormHeadlineId)!
          }
          onClose={() => setBrainstormHeadlineId(null)}
          onApply={(suggestion) => {
            actions.setSuggestion(brainstormHeadlineId, suggestion);
            setBrainstormHeadlineId(null);
            actions.openConfirmationModal("apply", brainstormHeadlineId);
          }}
          onCreateTest={(suggestion) => {
            actions.setSuggestion(brainstormHeadlineId, suggestion);
            setBrainstormHeadlineId(null);
            actions.openConfirmationModal("test", brainstormHeadlineId);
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
  );
}
