import { useAppContext } from "@/contexts/AppContext";
import { BalanceSheetView } from "./balance-sheet/BalanceSheetView";
import ReplacementPanel from "./ReplacementPanel";
import { VariantGenerationPanel } from "./variants/VariantGenerationPanel";
import type { HeadlineData } from "@/types";

export default function AppRouter() {
  const { state, actions } = useAppContext();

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
      {/* Step 1: Balance Sheet */}
      {state.currentStep === 1 && <BalanceSheetView />}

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
          }}
          onDone={() => actions.prevStep()}
          setSuggestion={actions.setSuggestion}
          setLoadingSuggestion={actions.setLoadingSuggestion}
        />
      )}

      {/* Step 3: Variant Generation Panel (Epic 6) */}
      {state.currentStep === 3 && <VariantGenerationPanel />}
    </>
  );
}
