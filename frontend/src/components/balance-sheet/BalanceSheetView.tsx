import { useMemo, useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { filterAssets } from "@/utils/filterAssets";
import { BalanceSheetTable } from "./BalanceSheetTable";
import { Button } from "@/components/ui/button";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { OptimizationMetricModal } from "@/components/approval/OptimizationMetricModal";
import { DeleteConfirmationModal } from "@/components/approval/DeleteConfirmationModal";
import { deleteAssets } from "@/api/client";
import type { OptimizationMetric, Asset } from "@/types";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";

export function BalanceSheetView() {
  const { state, actions } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [removeModalOpen, setRemoveModalOpen] = useState(false);
  const [removedAssetIds, setRemovedAssetIds] = useState<Set<number>>(new Set());
  const [assetsToRemove, setAssetsToRemove] = useState<number[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Filter assets based on active filters and removed assets
  const filteredAssets = useMemo(() => {
    const filtered = filterAssets(state.assets, state.activeFilters);
    return filtered.filter(asset => !removedAssetIds.has(asset.id));
  }, [state.assets, state.activeFilters, removedAssetIds]);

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
    } catch (error) {
      clearTimeout(timeoutId);
      console.error("Error fetching suggestions:", error);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Get selected assets for deletion
  const getSelectedAssets = (): Asset[] => {
    return state.assets.filter((asset) => selectedAssetIds.includes(asset.id));
  };

  // Confirm deletion - call API and handle response
  const handleDeleteConfirm = async () => {
    try {
      await deleteAssets(selectedAssetIds);

      // Close modal
      setDeleteModalOpen(false);

      // Clear selection
      setSelectedAssetIds([]);

      // TODO: Refresh assets data (for now, just clear selection since it's mock)
    } catch (error) {
      console.error("Failed to delete assets:", error);
      // Keep modal open on error
    }
  };

  // Cancel deletion
  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
  };

  // Handle remove headlines request
  const handleRemoveHeadlines = (assetIds: number[]) => {
    setAssetsToRemove(assetIds);
    setRemoveModalOpen(true);
  };

  // Confirm removal - frontend only
  const handleRemoveConfirm = () => {
    // Add to removed set
    setRemovedAssetIds(prev => new Set([...prev, ...assetsToRemove]));

    // Clear selections
    setSelectedAssetIds([]);

    // Close modal
    setRemoveModalOpen(false);

    // Show success toast
    toast.success("Headlines removed", {
      description: `Removed ${assetsToRemove.length} headline${assetsToRemove.length === 1 ? '' : 's'} from view`,
    });
  };

  // Cancel removal
  const handleRemoveCancel = () => {
    setRemoveModalOpen(false);
    setAssetsToRemove([]);
  };

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Loading Overlay */}
      {isLoadingSuggestions && (
        <LoadingSpinner
          fullScreen
          message={`Processing ${selectedAssetIds.length} asset${
            selectedAssetIds.length !== 1 ? "s" : ""
          }...`}
          size="lg"
        />
      )}

      {/* Header */}
      <div className="px-6 py-4 flex-shrink-0 border-b bg-brand-50 border-brand-200">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-display font-semibold text-neutral-dark">
              Copy Refresh
            </h1>
            <p className="text-sm text-neutral-medium mt-1">
              Replace losing headlines and iterate on winning ones
            </p>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Table Container with integrated filters */}
      <div className="flex-1 px-6 py-4 min-h-0 overflow-hidden">
        <BalanceSheetTable
          assets={paginatedAssets}
          allFilteredAssets={filteredAssets}
          activeFilters={state.activeFilters}
          onAddFilter={actions.addFilter}
          onRemoveFilter={actions.removeFilter}
          onClearAllFilters={actions.clearAllFilters}
          filteredCount={filteredAssets.length}
          totalCount={state.assets.length}
          onMarkAsUnderPerformers={handleMarkAsUnderPerformers}
          onIterateOverperformers={handleIterateOverperformers}
          onRemoveHeadlines={handleRemoveHeadlines}
          onSelectionChange={handleSelectionChange}
        />
      </div>

      {/* Pagination Bar */}
      <div className="px-6 py-2 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-sm text-neutral-medium">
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

      {/* Remove Headlines Confirmation Modal */}
      {removeModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-display font-semibold text-neutral-dark">
                  Remove Headlines
                </h3>
                <p className="text-sm text-neutral-medium mt-1">
                  Are you sure you want to remove {assetsToRemove.length} headline{assetsToRemove.length === 1 ? '' : 's'} from this view?
                </p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-4">
              <p className="text-xs text-amber-800">
                This will only remove them from your current view. Refreshing the page will restore them.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={handleRemoveCancel}
                className="px-4 py-2 text-sm font-medium text-neutral-dark hover:bg-gray-100 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRemoveConfirm}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
