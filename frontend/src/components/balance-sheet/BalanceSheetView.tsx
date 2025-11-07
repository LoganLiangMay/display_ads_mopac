import { useMemo, useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { filterAssets } from "@/utils/filterAssets";
import { BalanceSheetTable } from "./BalanceSheetTable";
import { Button } from "@/components/ui/button";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { OptimizationMetricModal } from "@/components/approval/OptimizationMetricModal";
import { DeleteConfirmationModal } from "@/components/approval/DeleteConfirmationModal";
import { deleteAssets } from "@/api/client";
import { toast } from "sonner";
import type { OptimizationMetric, Asset } from "@/types";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export function BalanceSheetView() {
  const { state, actions } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Filter assets based on active filters
  const filteredAssets = useMemo(() => {
    return filterAssets(state.assets, state.activeFilters);
  }, [state.assets, state.activeFilters]);

  // Paginated assets
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssets = useMemo(
    () => filteredAssets.slice(startIndex, endIndex),
    [filteredAssets, startIndex, endIndex]
  );

  // Removed unused handleNext function (Story 9.3 cleanup)

  const handleMarkAsUnderPerformers = (assetIds: number[]) => {
    setSelectedAssetIds(assetIds);
    // Store in AppContext for replacement flow
    actions.setSelectedAssetIds(assetIds);
    setIsModalOpen(true);
  };

  const handleIterateOverperformers = (assetIds: number[]) => {
    // Store selected asset IDs in AppContext
    actions.setSelectedHeadlines(assetIds);
    // Clear selectedAssetIds to prevent AppRouter from using stale replacement flow IDs
    actions.setSelectedAssetIds([]);
    // Clear previous variants to allow fresh generation
    actions.setGeneratedVariants([]);
    // Navigate to Variant Generation Panel (step 3)
    actions.setCurrentStep(3);
  };

  const handleSelectionChange = (assetIds: number[]) => {
    setSelectedAssetIds(assetIds);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleModalContinue = async (metric: OptimizationMetric) => {
    // Close modal immediately so user sees the loading screen
    setIsModalOpen(false);
    setIsLoadingSuggestions(true);

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetIds: selectedAssetIds.map((id) => id.toString()),
          optimizationMetric: metric,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch suggestions: ${response.status} ${errorText}`
        );
      }

      const suggestions = await response.json();
      console.log("Suggestions received:", suggestions);

      // Store selected metric in AppContext
      actions.setSelectedMetric(metric);

      // Store suggestions in AppContext
      // API returns array of { assetId, suggestion, metrics } - convert to Record<number, SuggestionData>
      const suggestionsMap: Record<number, import("@/types").SuggestionData> =
        {};
      if (Array.isArray(suggestions)) {
        suggestions.forEach(
          (item: {
            assetId: string;
            suggestion: string;
            metrics: {
              impressions: number;
              clicks: number;
              ctr: number;
              conversions: number;
              cvr: number;
              revenue: number;
              roas: number;
            } | null;
          }) => {
            const assetId = parseInt(item.assetId, 10);
            suggestionsMap[assetId] = {
              text: item.suggestion,
              metrics: item.metrics,
            };
          }
        );
      }
      actions.setBulkSuggestions(suggestionsMap);

      // Navigate to replacement panel
      actions.nextStep();

      toast.success("Suggestions generated", {
        description: `Generated ${
          Object.keys(suggestionsMap).length
        } replacement suggestions`,
      });
    } catch (error) {
      clearTimeout(timeoutId);
      console.error("Error fetching suggestions:", error);

      let errorMessage = "Failed to fetch suggestions";
      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage =
            "Request timed out. Processing may take longer for many assets. Please try with fewer selections or try again.";
        } else {
          errorMessage = error.message;
        }
      }

      toast.error("Error", {
        description: errorMessage,
      });
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Get selected assets for deletion
  const getSelectedAssets = (): Asset[] => {
    return state.assets.filter((asset) => selectedAssetIds.includes(asset.id));
  };

  // Open delete confirmation modal
  const handleDelete = () => {
    setDeleteModalOpen(true);
  };

  // Confirm deletion - call API and handle response
  const handleDeleteConfirm = async () => {
    try {
      const result = await deleteAssets(selectedAssetIds);

      // Show success toast
      toast.success("Assets deleted", {
        description: result.message,
      });

      // Close modal
      setDeleteModalOpen(false);

      // Clear selection
      setSelectedAssetIds([]);

      // TODO: Refresh assets data (for now, just clear selection since it's mock)
    } catch (error) {
      // Show error toast
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete assets";
      toast.error("Error", {
        description: errorMessage,
      });

      // Keep modal open on error
    }
  };

  // Cancel deletion
  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
  };

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Loading Overlay */}
      {isLoadingSuggestions && (
        <LoadingSpinner
          fullScreen
          message={`Processing ${selectedAssetIds.length} asset${
            selectedAssetIds.length !== 1 ? "s" : ""
          }... This may take up to a minute.`}
          size="lg"
        />
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Copy Refresher
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Replace losing headlines, or iterate on winning ones
            </p>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Table Container with integrated filters */}
      <div className="flex-1 px-6 py-4 min-h-0 overflow-hidden">
        <BalanceSheetTable
          assets={paginatedAssets}
          activeFilters={state.activeFilters}
          onAddFilter={actions.addFilter}
          onRemoveFilter={actions.removeFilter}
          onClearAllFilters={actions.clearAllFilters}
          filteredCount={filteredAssets.length}
          totalCount={state.assets.length}
          onMarkAsUnderPerformers={handleMarkAsUnderPerformers}
          onIterateOverperformers={handleIterateOverperformers}
          onSelectionChange={handleSelectionChange}
        />
      </div>

      {/* Pagination Bar */}
      <div className="px-6 py-2 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="h-10 w-10 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="h-10 w-10 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-6 py-2 flex-shrink-0 flex justify-between items-center">
        {/* Left side: Delete button */}
        <Button
          onClick={handleDelete}
          disabled={selectedAssetIds.length === 0}
          className="bg-red-600 hover:bg-red-700 text-white self-end"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Headlines
        </Button>

        {/* Right side: Replace with buttons */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-sm text-gray-600">Replace with</div>
          <div className="flex items-center gap-4">
            <Button
              size="lg"
              disabled={selectedAssetIds.length === 0}
              onClick={() => handleMarkAsUnderPerformers(selectedAssetIds)}
              className={
                selectedAssetIds.length === 0
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed text-base px-8 py-3"
                  : "bg-blue-600 hover:bg-blue-700 text-white text-base px-8 py-3"
              }
            >
              Top Headlines
            </Button>
            <Button
              size="lg"
              disabled={selectedAssetIds.length === 0}
              onClick={() => handleIterateOverperformers(selectedAssetIds)}
              className={
                selectedAssetIds.length === 0
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed text-base px-8 py-3"
                  : "bg-blue-600 hover:bg-blue-700 text-white text-base px-8 py-3"
              }
            >
              AI Variants
            </Button>
          </div>
        </div>
      </div>

      {/* Optimization Metric Modal */}
      <OptimizationMetricModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onContinue={handleModalContinue}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        selectedAssets={getSelectedAssets().map((asset) => ({
          id: asset.id,
          adId: asset.adId.toString(),
          adGroup: asset.adGroup,
          campaign: asset.campaign, // Story 9.3: Required field
          text: asset.assetText,
          impressions: asset.impressions,
          opportunities: 0, // Not used in delete modal
          efficiency: 0, // Not used in delete modal
          hasRichMetrics: true,
        }))}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}
