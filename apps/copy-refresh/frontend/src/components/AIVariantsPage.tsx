import { useState, useEffect, useMemo, useRef } from "react";
import AIVariantsOldHeadlinesPanel from "./AIVariantsOldHeadlinesPanel";
import AIVariantsNewHeadlinesPanel from "./AIVariantsNewHeadlinesPanel";
import type { HeadlineData } from "@/types";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";
import { generateVariants, applyChanges } from "@/api/client";
import { toast } from "sonner";
import { ApplyChangesModal } from "@/components/approval/ApplyChangesModal";
import { formatDateForAPI } from "@/utils/dateCalculations";

type SortDirection = "asc" | "desc";

interface AIVariantsPageProps {
  selectedHeadlines: HeadlineData[];
  onBack: () => void;
  onGenerateVariants: (headlineId: number) => void;
  onCreateABTest: () => void;
}

export default function AIVariantsPage({
  selectedHeadlines,
  onBack,
  onCreateABTest,
}: AIVariantsPageProps) {
  const { state, actions } = useAppContext();

  // Track selection state for variants (originalAssetId -> variantId UUID string)
  const [selectedVariants, setSelectedVariants] = useState<Map<number, string>>(
    new Map()
  );
  const [isLoadingVariants, setIsLoadingVariants] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Sort state - lifted from child component
  const [sortColumn, setSortColumn] = useState<keyof HeadlineData>("ctr");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Refs for scroll synchronization
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  // Ref to track if initial variant fetch has been initiated (prevents double-fetch in StrictMode)
  const fetchInitiatedRef = useRef(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Sorted headlines - apply sorting before pagination
  const sortedHeadlines = useMemo(() => {
    return [...selectedHeadlines].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });
  }, [selectedHeadlines, sortColumn, sortDirection]);

  // Pagination calculation - apply to sorted headlines
  const totalPages = Math.ceil(sortedHeadlines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHeadlines = useMemo(
    () => sortedHeadlines.slice(startIndex, endIndex),
    [sortedHeadlines, startIndex, endIndex]
  );

  // Handle Create A/B Tests action
  const handleCreateABTests = () => {
    console.log("Create A/B Tests clicked", {
      selectedCount: selectedVariants.size,
      selectedRows: Array.from(selectedVariants.entries()),
    });
    onCreateABTest();
  };

  // Handle Apply action
  const handleApplyClick = () => {
    console.log("Apply clicked", {
      selectedCount: selectedVariants.size,
      selectedRows: Array.from(selectedVariants.entries()),
    });
    setShowApplyModal(true);
  };

  const handleApplyChanges = async (label?: string) => {
    const count = selectedVariants.size;

    console.log("Applying changes with label:", label, {
      selectedCount: count,
      selectedVariants: Array.from(selectedVariants.entries()),
    });

    try {
      // Build updates array from selected variants
      const updates = Array.from(selectedVariants.entries()).map(([assetId, variantId]) => {
        const asset = selectedHeadlines.find((h) => h.id === assetId);
        const variant = state.generatedVariants.find((v) => v.id === variantId);

        if (!asset || !variant) {
          throw new Error(`Missing data for asset ${assetId} or variant ${variantId}`);
        }

        // Extract adGroupId from adGroup field
        const adGroupId = asset.adGroup;

        return {
          adId: asset.adId.toString(),
          adGroupId: adGroupId.toString(),
          oldText: asset.text,
          newText: variant.variantText,
        };
      });

      console.log("Calling applyChanges API with updates:", updates);

      // Call API to apply changes
      const result = await applyChanges(updates, label);

      console.log("Apply changes result:", result);

      // Clear selections after successful apply
      setSelectedVariants(new Map());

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

  // Edge case handling - redirect if no assets selected
  useEffect(() => {
    if (selectedHeadlines.length === 0) {
      console.warn("⚠️ No assets selected - redirecting back to BalanceSheet");
      onBack();
    }
  }, [selectedHeadlines.length, onBack]);

  // Fetch variants on mount if not already loaded
  useEffect(() => {
    const fetchInitialVariants = async () => {
      // Only fetch if we have selected headlines and no variants yet
      if (selectedHeadlines.length === 0) return;
      if (state.generatedVariants.length > 0) return; // Already have variants

      // Prevent concurrent/duplicate fetches (StrictMode guard)
      if (isLoadingVariants || fetchInitiatedRef.current) return;

      fetchInitiatedRef.current = true;
      setIsLoadingVariants(true);

      try {
        const assetIds = selectedHeadlines.map((h) => h.id);
        // Pass date range for real data support
        const startDate = formatDateForAPI(state.dateRange.startDate);
        const endDate = formatDateForAPI(state.dateRange.endDate);
        const variants = await generateVariants(assetIds, startDate, endDate);

        console.log(`✅ Generated ${variants.length} initial variants`);
        actions.setGeneratedVariants(variants);
      } catch (error) {
        console.error("❌ Failed to generate initial variants:", error);
        // Reset ref on error so user can retry
        fetchInitiatedRef.current = false;
      } finally {
        setIsLoadingVariants(false);
      }
    };

    fetchInitialVariants();

    // Cleanup function for StrictMode unmount/remount
    return () => {
      // Note: We intentionally don't reset fetchInitiatedRef here
      // because we want to prevent re-fetch on StrictMode remount
    };
    // Only run on mount - dependencies checked inside the effect function
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
        {/* Loading Overlay */}
        {isLoadingVariants && (
          <LoadingSpinner
            fullScreen
            message="Generating variants..."
            size="lg"
          />
        )}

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
                  Replace with AI-Generated Variants
                </h1>
                <p className="text-sm text-neutral-medium mt-1">
                  Review and apply ai-generated variants as replacements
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
                {selectedVariants.size}/{selectedHeadlines.length} variants selected
              </div>
              <div className="flex items-center gap-4 ml-auto">
                {/* DISABLED: A/B Test flow removed */}
                {/* <button
                  disabled={selectedVariants.size === 0}
                  onClick={handleCreateABTests}
                  className="font-display bg-brand hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white text-base px-8 py-3 rounded-md transition-colors"
                >
                  A/B Test
                </button> */}
                <button
                  disabled={selectedVariants.size === 0}
                  onClick={handleApplyClick}
                  className="font-display bg-brand hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white text-base px-8 py-3 rounded-md transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Split Panel Container with gap and distinct borders */}
          <div className="flex-1 flex gap-2 min-h-0">
            {/* Left Panel - Old Headlines */}
            <div className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg overflow-hidden shadow-sm" style={{ borderTop: "3px solid #3a5cf3" }}>
              {/* Header */}
              <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-4">
                <h2 className="text-lg font-display font-semibold text-neutral-dark text-left">
                  Old Headlines
                </h2>
                <p className="text-xs text-neutral-medium mt-1">Currently in your ads</p>
              </div>

              {/* Scrollable content */}
              <div
                ref={leftPanelRef}
                className="flex-1 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
              >
                <AIVariantsOldHeadlinesPanel
                  headlines={paginatedHeadlines}
                  onBack={onBack}
                  sortColumn={sortColumn}
                  sortDirection={sortDirection}
                  onSort={(column, direction) => {
                    setSortColumn(column);
                    setSortDirection(direction);
                  }}
                />
              </div>
            </div>

            {/* Arrow Separator */}
            <div className="flex items-center justify-center shrink-0" title="Select variants to replace old headlines">
              <div className="text-4xl text-brand opacity-60">→</div>
            </div>

            {/* Right Panel - New Headlines */}
            <div className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg overflow-hidden shadow-sm" style={{ borderTop: "3px solid #3a5cf3" }}>
              {/* Header */}
              <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-4">
                <h2 className="text-lg font-display font-semibold text-neutral-dark text-left">
                  New Headlines
                </h2>
                <p className="text-xs text-neutral-medium mt-1">AI-generated alternatives</p>
              </div>

              {/* Scrollable content */}
              <div
                ref={rightPanelRef}
                className="flex-1 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
              >
                <AIVariantsNewHeadlinesPanel
                  headlines={paginatedHeadlines}
                  allHeadlines={sortedHeadlines}
                  variants={state.generatedVariants}
                  selectedVariants={selectedVariants}
                  onSelectVariant={setSelectedVariants}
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

        {/* Apply Changes Modal */}
        <ApplyChangesModal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          onApply={handleApplyChanges}
          selectedCount={selectedVariants.size}
          itemType="variants"
        />
      </div>
    </div>
  );
}
