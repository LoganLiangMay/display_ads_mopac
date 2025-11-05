import { useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import TabbedPerformanceReport from "./TabbedPerformanceReport";
import ReplacementPanel from "./ReplacementPanel";
import { BrainstormChat } from "./BrainstormChat";
import { CategoryDefinition } from "./CategoryDefinition";
import type { HeadlineData } from "@/types";

export default function AppRouter() {
  const { state, actions } = useAppContext();
  const [brainstormHeadlineId, setBrainstormHeadlineId] = useState<
    string | null
  >(null);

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
      {/* Step 0: Category Definition */}
      {state.currentStep === 0 && (
        <CategoryDefinition
          onAICategorizationStart={() => {
            actions.loadAICategories();
            actions.nextStep();
          }}
          onCustomCategorizationSubmit={(cats) => {
            actions.setCustomCategories(cats);
            actions.nextStep();
          }}
        />
      )}

      {/* Step 1: Performance Report (with filters, not thresholds) */}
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
          onNext={() => actions.nextStep()}
        />
      )}

      {/* Step 2: Replacement Panel */}
      {state.currentStep === 2 && (
        <ReplacementPanel
          selectedHeadlines={getSelectedHeadlines()}
          suggestions={state.suggestions}
          loadingSuggestions={state.loadingSuggestions}
          onBack={() => actions.prevStep()}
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
          onDone={() => actions.prevStep()}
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
    </>
  );
}
