import { useMemo } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { filterAssets } from "@/utils/filterAssets";
import { BalanceSheetTable } from "./BalanceSheetTable";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/shared/DateRangePicker";

export function BalanceSheetView() {
  const { state, actions } = useAppContext();

  // Filter assets based on active filters
  const filteredAssets = useMemo(() => {
    return filterAssets(state.assets, state.activeFilters);
  }, [state.assets, state.activeFilters]);

  const handleNext = () => {
    actions.nextStep();
  };

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Balance Sheet</h1>
            <p className="text-sm text-gray-600 mt-1">
              View and filter asset performance data
            </p>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Table Container with integrated filters */}
      <div className="flex-1 px-6 py-4 min-h-0 overflow-hidden">
        <BalanceSheetTable
          assets={filteredAssets}
          activeFilters={state.activeFilters}
          onAddFilter={actions.addFilter}
          onRemoveFilter={actions.removeFilter}
          onClearAllFilters={actions.clearAllFilters}
          filteredCount={filteredAssets.length}
          totalCount={state.assets.length}
        />
      </div>

      {/* Action Bar */}
      <div className="bg-white border-t border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={filteredAssets.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Next: Replacement Panel
          </Button>
        </div>
      </div>
    </div>
  );
}
