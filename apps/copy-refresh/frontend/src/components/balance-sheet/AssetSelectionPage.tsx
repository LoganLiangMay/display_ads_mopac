import { useMemo, useState, useEffect } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { filterAssets } from "@/utils/filterAssets";
import { BalanceSheetTable } from "./BalanceSheetTable";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { OptimizationMetricModal } from "@/components/approval/OptimizationMetricModal";
import { DeleteConfirmationModal } from "@/components/approval/DeleteConfirmationModal";
import { deleteAssets } from "@/api/client";
import type { OptimizationMetric, Asset } from "@/types";
import { Trash2, Loader2, Info } from "lucide-react";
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
  // IMPORTANT: Must call this hook before any conditional returns (React rules of hooks)
  const filteredAssets = useMemo(() => {
    const filtered = filterAssets(state.assets, state.activeFilters);
    return filtered.filter((asset) => !removedAssetIds.has(asset.id));
  }, [state.assets, state.activeFilters, removedAssetIds]);

  // Handle ESC key to close remove modal (unless loading)
  // IMPORTANT: Must call ALL hooks before any conditional returns (React rules of hooks)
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

  // Confirm removal - call actual API
  const handleRemoveConfirm = async (label?: string) => {
    setIsRemovingHeadlines(true);

    try {
      // Get asset texts from selected asset IDs
      const selectedAssets = state.assets.filter((asset) =>
        assetsToRemove.includes(asset.id)
      );
      const assetTexts = selectedAssets.map((asset) => asset.assetText);

      console.log("Removing headlines:", assetTexts, "with label:", label);

      // Call actual API
      const result = await deleteAssets(assetTexts, label);

      console.log("Delete result:", result);

      // Only hide from UI if actually deleted (don't hide on "not found" errors)
      if (result.deletedCount > 0) {
        setRemovedAssetIds((prev) => new Set([...prev, ...assetsToRemove]));
      }

      // Clear selections
      setSelectedAssetIds([]);

      // Reset loading state and close modal
      setIsRemovingHeadlines(false);
      setRemoveModalOpen(false);

      // Categorize errors
      const minHeadlineErrors =
        result.errors?.filter(
          (e) =>
            e.error.includes("minimum 3 required") ||
            e.error.includes("would leave")
        ) || [];

      const notFoundErrors =
        result.errors?.filter((e) => e.error.includes("Ad not found")) || [];

      const otherErrors =
        result.errors?.filter(
          (e) =>
            !e.error.includes("minimum 3 required") &&
            !e.error.includes("would leave") &&
            !e.error.includes("Ad not found")
        ) || [];

      const totalAttempted = assetTexts.length;
      const totalSucceeded = result.deletedCount;
      const totalFailed = result.errors?.length || 0;

      // Determine overall outcome
      const isFullSuccess = totalSucceeded > 0 && totalFailed === 0;
      const isPartialSuccess = totalSucceeded > 0 && totalFailed > 0;
      const isFullFailure = totalSucceeded === 0 && totalFailed > 0;
      const isNoOp = totalSucceeded === 0 && totalFailed === 0;

      // Show appropriate success/warning message
      if (isFullSuccess) {
        toast.success("Headlines removed", {
          description: result.appliedLabel
            ? `Removed ${totalSucceeded} headline${
                totalSucceeded !== 1 ? "s" : ""
              } and applied label "${result.appliedLabel}"`
            : `Removed ${totalSucceeded} headline${
                totalSucceeded !== 1 ? "s" : ""
              }`,
        });
      } else if (isPartialSuccess) {
        toast.success("Partial success", {
          description: result.appliedLabel
            ? `Removed ${totalSucceeded} of ${totalAttempted} headline${
                totalAttempted !== 1 ? "s" : ""
              } and applied label "${result.appliedLabel}"`
            : `Removed ${totalSucceeded} of ${totalAttempted} headline${
                totalAttempted !== 1 ? "s" : ""
              }`,
        });
      } else if (isNoOp) {
        toast.warning("No headlines removed", {
          description:
            "Some selected assets were not associated with any active ads",
        });
      }

      // Show specific error messages (these appear alongside success messages)
      if (minHeadlineErrors.length > 0) {
        toast.error("Minimum headline requirement", {
          description: `Unable to remove ${minHeadlineErrors.length} headline${
            minHeadlineErrors.length !== 1 ? "s" : ""
          } that would bring ad${
            minHeadlineErrors.length !== 1 ? "s" : ""
          } below the 3 headline minimum`,
          duration: 6000,
        });
      }

      if (
        notFoundErrors.length > 0 ||
        (isFullFailure && result.errors?.length === 0)
      ) {
        toast.warning("Assets not found", {
          description:
            "Some selected assets were not associated with any active ads",
        });
      }

      if (otherErrors.length > 0) {
        console.error("Other errors removing headlines:", otherErrors);
        toast.error(
          `${otherErrors.length} headline${
            otherErrors.length !== 1 ? "s" : ""
          } could not be removed`,
          {
            description: otherErrors
              .map((e) => `Ad ${e.adId}: ${e.error}`)
              .join(", "),
          }
        );
      }
    } catch (error) {
      console.error("Error removing headlines:", error);
      setIsRemovingHeadlines(false);
      setRemoveModalOpen(false);
      toast.error("Failed to remove headlines", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Cancel removal
  const handleRemoveCancel = () => {
    setRemoveModalOpen(false);
    setAssetsToRemove([]);
  };

  return (
    <div className="flex flex-col h-full w-full min-h-0 min-w-0 max-h-full max-w-full overflow-hidden">
      {/* Loading Overlay - Assets */}
      {state.loadingAssets && (
        <LoadingSpinner fullScreen message="Loading assets..." size="lg" />
      )}

      {/* Loading Overlay - Suggestions */}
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
      <div className="px-6 py-4 shrink-0 border-b bg-brand-50 border-brand-200 min-w-0">
        <div className="flex justify-between items-start gap-4 min-w-0">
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

      {/* Data Availability Note */}
      <div className="px-6 pt-4 shrink-0 min-w-0 overflow-hidden">
        <div className="flex items-start gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-md min-w-0">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-900">
            <span className="font-medium">Note:</span> Per Google Ads,
            Performance metrics (clicks, conversions, CTR, etc.) are only
            available for dates on or after June 5, 2025.
          </p>
        </div>
      </div>

      {/* Table Container with integrated filters */}
      <div className="flex-1 py-4 min-h-0 min-w-0 overflow-hidden">
        <div className="h-full px-6 min-w-0 overflow-hidden">
          <BalanceSheetTable
          assets={filteredAssets}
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
      <DeleteConfirmationModal
        open={removeModalOpen}
        onOpenChange={setRemoveModalOpen}
        selectedAssets={state.assets
          .filter((asset) => assetsToRemove.includes(asset.id))
          .map((asset) => ({
            id: asset.id,
            adId: asset.adId.toString(),
            adGroup: asset.adGroup,
            campaign: asset.campaign,
            text: asset.assetText,
            impressions: asset.impressions,
            opportunities: 0,
            efficiency: 0,
            hasRichMetrics: true,
          }))}
        onConfirm={async (label?: string) => {
          await handleRemoveConfirm(label);
        }}
        onCancel={handleRemoveCancel}
      />
    </div>
  );
}
