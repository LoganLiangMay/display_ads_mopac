import { useMemo, useState, useEffect } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { filterAssets } from "@/utils/filterAssets";
import { BalanceSheetTable } from "./BalanceSheetTable";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { OptimizationMetricModal } from "@/components/approval/OptimizationMetricModal";
import { DeleteConfirmationModal } from "@/components/approval/DeleteConfirmationModal";
import { deleteAssets } from "@/api/client";
import type { OptimizationMetric, Asset } from "@/types";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AssetSelectionPage() {
  const { state, actions } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [removeModalOpen, setRemoveModalOpen] = useState(false);
  const [removedAssetIds, setRemovedAssetIds] = useState<Set<number>>(
    new Set()
  );
  const [assetsToRemove, setAssetsToRemove] = useState<number[]>([]);
  const [isRemovingHeadlines, setIsRemovingHeadlines] = useState(false);

  // Filter assets based on active filters and removed assets
  const filteredAssets = useMemo(() => {
    const filtered = filterAssets(state.assets, state.activeFilters);
    return filtered.filter((asset) => !removedAssetIds.has(asset.id));
  }, [state.assets, state.activeFilters, removedAssetIds]);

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
              cost: number;
              revenue: number;
              roas: number;
              adsAffected: number;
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

  // Confirm removal - frontend only with loading treatment
  const handleRemoveConfirm = async () => {
    setIsRemovingHeadlines(true);

    // Simulate API call with delay to show loading screen (matching Apply flow pattern)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Add to removed set
    setRemovedAssetIds((prev) => new Set([...prev, ...assetsToRemove]));

    // Clear selections
    setSelectedAssetIds([]);

    // Reset loading state and close modal
    setIsRemovingHeadlines(false);
    setRemoveModalOpen(false);

    // Show success toast after a brief delay
    setTimeout(() => {
      toast.success("Headlines removed", {
        description: `Removed ${assetsToRemove.length} headline${
          assetsToRemove.length === 1 ? "" : "s"
        }`,
      });
    }, 100);
  };

  // Cancel removal
  const handleRemoveCancel = () => {
    setRemoveModalOpen(false);
    setAssetsToRemove([]);
  };

  // Handle ESC key to close remove modal (unless loading)
  useEffect(() => {
    if (!removeModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isRemovingHeadlines) {
        handleRemoveCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [removeModalOpen, isRemovingHeadlines]);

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
          assets={filteredAssets}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={isRemovingHeadlines ? undefined : handleRemoveCancel}
          />
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl relative z-50">
            {isRemovingHeadlines ? (
              /* Loading State */
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-12 w-12 text-brand animate-spin mb-4" />
                <h3 className="text-xl font-display font-semibold text-neutral-dark mb-2">
                  Removing Headlines
                </h3>
              </div>
            ) : (
              /* Normal State */
              <>
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold text-neutral-dark">
                      Remove Headlines
                    </h3>
                    <p className="text-sm text-neutral-medium mt-1">
                      Are you sure you want to remove {assetsToRemove.length}{" "}
                      headline{assetsToRemove.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 justify-between w-full">
                  <button
                    onClick={handleRemoveCancel}
                    disabled={isRemovingHeadlines}
                    className="px-4 py-2 text-sm font-medium text-neutral-dark border border-gray-300 hover:bg-gray-50 hover:border-gray-400 rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRemoveConfirm}
                    disabled={isRemovingHeadlines}
                    className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
