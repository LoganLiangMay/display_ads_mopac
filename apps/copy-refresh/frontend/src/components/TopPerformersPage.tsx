import { useState, useEffect, useMemo, useRef } from "react";
import TopPerformersOldHeadlinesPanel from "./TopPerformersOldHeadlinesPanel";
import TopPerformersNewHeadlinesPanel from "./TopPerformersNewHeadlinesPanel";
import type { HeadlineData } from "@/types";
import { DateRangePicker } from "@/components/shared";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";
import { AdVariationModal } from "@/components/approval/AdVariationModal";
import { ApplyChangesModal } from "@/components/approval/ApplyChangesModal";
import { toast } from "sonner";
import { applyChanges } from "@/api/client";

interface TopPerformersPageProps {
  selectedHeadlines: HeadlineData[]; // Individual asset data for left panel
  aggregatedSuggestions: HeadlineData[]; // Aggregated data for right panel
  onBack: () => void;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
}

export default function TopPerformersPage({
  selectedHeadlines,
  aggregatedSuggestions,
  onBack,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onDone,
}: TopPerformersPageProps) {
  const { state } = useAppContext();

  // Story 9.3: Use suggestions from context so metric changes update UI
  const suggestions = state.suggestions;

  // Track selection state from SelectedHeadlinesPanel
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [showAdVariationModal, setShowAdVariationModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Shared sort state for both panels
  const [sortColumn, setSortColumn] =
    useState<keyof import("@/types").HeadlineData>("impressions");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Refs for scroll synchronization
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  // Pagination calculation
  const totalPages = Math.ceil(selectedHeadlines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHeadlines = useMemo(
    () => selectedHeadlines.slice(startIndex, endIndex),
    [selectedHeadlines, startIndex, endIndex]
  );

  // Create mapping: assetTextId -> suggestion text
  // This bridges individual asset IDs (from backend) to aggregated headline IDs (right panel)
  const suggestionTextMap = useMemo(() => {
    const map = new Map<number, string>();

    // For each individual asset that has a suggestion
    Object.entries(suggestions).forEach(([assetIdStr, suggestionData]) => {
      const assetId = parseInt(assetIdStr, 10);

      // Find the asset in state.assets (more stable than selectedHeadlines)
      const asset = state.assets.find(a => a.id === assetId);
      if (!asset) return;

      // Use assetTextId directly as the key for aggregated data
      const assetTextId = asset.assetTextId;

      // Map assetTextId -> suggestion text
      // If multiple individual assets map to the same assetTextId, first one wins
      if (!map.has(assetTextId)) {
        map.set(assetTextId, suggestionData.text);
      }
    });

    return map;
  }, [state.assets, suggestions]);

  // Create mapping: assetTextId -> suggestion metrics
  // Shows aggregated metrics for the suggested headline
  const suggestionMetricsMap = useMemo(() => {
    const map = new Map<number, typeof suggestions[number]['metrics']>();

    Object.entries(suggestions).forEach(([assetIdStr, suggestionData]) => {
      const assetId = parseInt(assetIdStr, 10);
      const asset = state.assets.find(a => a.id === assetId);
      if (!asset) return;

      // Use assetTextId directly as the key
      const assetTextId = asset.assetTextId;

      if (!map.has(assetTextId)) {
        map.set(assetTextId, suggestionData.metrics);
      }
    });

    return map;
  }, [state.assets, suggestions]);

  const handleApplyReplacements = () => {
    console.log("Apply Direct clicked", {
      selectedCount: selectedRows.size,
      selectedIds: Array.from(selectedRows),
    });
    setShowApplyModal(true);
  };

  const handleApplyChanges = async (label?: string) => {
    const count = selectedRows.size;

    console.log("Applying changes with label:", label, {
      selectedCount: count,
      selectedIds: Array.from(selectedRows),
    });

    try {
      // Build updates array from selected rows
      const updates = Array.from(selectedRows).map((assetId) => {
        const asset = selectedHeadlines.find((h) => h.id === assetId);
        const suggestion = suggestions[assetId];

        if (!asset || !suggestion) {
          throw new Error(`Missing data for asset ${assetId}`);
        }

        // Extract adGroupId from adGroup field (format varies)
        // For now, we'll need to get this from the asset data
        // This might need adjustment based on your data structure
        const adGroupId = asset.adGroup; // May need parsing if format is different

        return {
          adId: asset.adId.toString(),
          adGroupId: adGroupId.toString(),
          oldText: asset.text,
          newText: suggestion.text,
        };
      });

      console.log("Calling applyChanges API with updates:", updates);

      // Call API to apply changes
      const result = await applyChanges(updates, label);

      console.log("Apply changes result:", result);

      // Clear selections after successful apply
      setSelectedRows(new Set());

      // Close modal
      setShowApplyModal(false);

      // Navigate back to home page
      onBack();

      // Show success toast on home page after a brief delay
      setTimeout(() => {
        if (result.errors && result.errors.length > 0) {
          // Partial success
          toast.success("Partial success", {
            description: `Updated ${result.updatedCount} of ${count} ad${count !== 1 ? "s" : ""}${label ? ` with label "${label}"` : ""}`,
          });

          // Show errors
          toast.error("Some updates failed", {
            description: `${result.errors.length} ad${result.errors.length !== 1 ? "s" : ""} could not be updated`,
            duration: 6000,
          });
        } else {
          // Full success
          toast.success("Changes applied", {
            description: `Updated ${result.updatedCount} ad${result.updatedCount !== 1 ? "s" : ""}${label ? ` with label "${label}"` : ""}`,
          });
        }
      }, 100);
    } catch (error) {
      console.error("Error applying changes:", error);

      // Keep modal open on error
      setShowApplyModal(false);

      toast.error("Failed to apply changes", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const handleStartABTest = () => {
    console.log("Create A/B Tests clicked", {
      selectedCount: selectedRows.size,
      selectedIds: Array.from(selectedRows),
    });
    // Story 9.6: Open Ad Variation Modal
    setShowAdVariationModal(true);
  };

  // Story 9.3: Edge case handling - redirect if no assets selected
  useEffect(() => {
    if (selectedHeadlines.length === 0) {
      console.warn("⚠️ No assets selected - redirecting back to BalanceSheet");
      // TODO: Add toast notification when toast component is available
      // toast.error("No assets selected. Please select assets to replace.");
      onBack();
    }
  }, [selectedHeadlines.length, onBack]);

  // Synchronize vertical scroll between panels
  useEffect(() => {
    const leftPanel = leftPanelRef.current;
    const rightPanel = rightPanelRef.current;

    if (!leftPanel || !rightPanel) return;

    let isSyncing = false;

    const syncScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
      if (isSyncing) return;
      isSyncing = true;
      target.scrollTop = source.scrollTop;
      requestAnimationFrame(() => {
        isSyncing = false;
      });
    };

    const handleLeftScroll = () => syncScroll(leftPanel, rightPanel);
    const handleRightScroll = () => syncScroll(rightPanel, leftPanel);

    leftPanel.addEventListener("scroll", handleLeftScroll);
    rightPanel.addEventListener("scroll", handleRightScroll);

    return () => {
      leftPanel.removeEventListener("scroll", handleLeftScroll);
      rightPanel.removeEventListener("scroll", handleRightScroll);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden mx-auto">
        {/* Header */}
        <div className="px-6 py-4 shrink-0 border-b bg-brand-50 border-brand-200">
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="mt-1"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-display font-semibold text-neutral-dark">
                  Replace with Top Performing Headlines
                </h1>
                <p className="text-sm text-neutral-medium mt-1">
                  Review and apply high-performing headlines as replacements
                </p>
              </div>
            </div>

            {/* Date Range Picker */}
            <DateRangePicker />
          </div>
        </div>

        {/* Split Panel Container with Unified Scrolling */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden px-6 py-4">
          {/* Selection count display with action buttons - positioned above right panel */}
          <div className="mb-2 flex justify-end items-center shrink-0">
            <div className="flex items-center gap-4" style={{ width: 'calc(50% - 28px)' }}>
              <div className="text-sm text-neutral-medium">
                {selectedRows.size}/{selectedHeadlines.length} headlines selected
              </div>
              <div className="flex items-center gap-4 ml-auto">
                {/* DISABLED: A/B Test flow removed */}
                {/* <button
                  disabled={selectedRows.size === 0}
                  onClick={handleStartABTest}
                  className="font-display bg-brand hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white text-base px-8 py-3 rounded-md transition-colors"
                >
                  A/B Test
                </button> */}
                <button
                  disabled={selectedRows.size === 0}
                  onClick={handleApplyReplacements}
                  className="font-display bg-brand hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white text-base px-8 py-3 rounded-md transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Split Panel Container with gap and distinct borders */}
          <div className="flex-1 flex gap-2 min-h-0">
            {/* Left Panel - Current Headlines */}
            <div
              className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg overflow-hidden shadow-sm"
              style={{ borderTop: "3px solid #3a5cf3" }}
            >
              {/* Header */}
              <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-4">
                <h2 className="text-lg font-display font-semibold text-neutral-dark text-left">
                  Old Headlines
                </h2>
                <p className="text-xs text-neutral-medium mt-1">
                  Currently in your ads
                </p>
              </div>

              {/* Scrollable content */}
              <div
                ref={leftPanelRef}
                className="flex-1 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
              >
                <TopPerformersOldHeadlinesPanel
                  headlines={paginatedHeadlines}
                  onBack={onBack}
                  sortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSortChange={(column, direction) => {
                    setSortColumn(column);
                    setSortDirection(direction);
                  }}
                />
              </div>
            </div>

            {/* Arrow Separator */}
            <div
              className="flex items-center justify-center shrink-0"
              title="Select suggestions to replace current headlines"
            >
              <div className="text-4xl text-brand opacity-60">→</div>
            </div>

            {/* Right Panel - Suggested Replacements */}
            <div
              className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg overflow-hidden shadow-sm"
              style={{ borderTop: "3px solid #3a5cf3" }}
            >
              {/* Header */}
              <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-4">
                <h2 className="text-lg font-display font-semibold text-neutral-dark text-left">
                  New Headlines
                </h2>
                <p className="text-xs text-neutral-medium mt-1">
                  Top performing relevant headlines
                </p>
              </div>

              {/* Scrollable content */}
              <div
                ref={rightPanelRef}
                className="flex-1 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
              >
                <TopPerformersNewHeadlinesPanel
                  headlines={aggregatedSuggestions}
                  suggestionTextMap={suggestionTextMap}
                  suggestionMetricsMap={suggestionMetricsMap}
                  onApply={onApply}
                  onCreateTest={onCreateTest}
                  onGenerateVariants={onGenerateVariants}
                  onDone={onDone}
                  sortColumn={sortColumn}
                  sortDirection={sortDirection}
                  selectedRows={selectedRows}
                  onSelectRow={setSelectedRows}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pagination Bar */}
        <div className="w-full px-8 py-2 bg-white shrink-0">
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

        {/* Ad Variation Modal (Story 9.6) */}
        <AdVariationModal
          isOpen={showAdVariationModal}
          onClose={() => setShowAdVariationModal(false)}
          onSuccess={async () => {
            console.log("Ad variation created successfully");

            // Simulate API delay to show loading screen
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Close modal
            setShowAdVariationModal(false);

            // Navigate back to home page
            onBack();

            // Show success toast on home page after a brief delay
            setTimeout(() => {
              toast.success("A/B test created", {
                description: "Your test variation has been successfully created",
              });
            }, 100);
          }}
        />

        {/* Apply Changes Modal */}
        <ApplyChangesModal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          onApply={handleApplyChanges}
          selectedCount={selectedRows.size}
          itemType="headlines"
        />
      </div>
    </div>
  );
}
