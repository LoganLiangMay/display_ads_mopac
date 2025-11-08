import { useState, useEffect, useMemo, useRef } from "react";
import SelectedHeadlinesPanel from "./SelectedHeadlinesPanel";
import SuggestionsPanel from "./SuggestionsPanel";
import ActionButtons from "./ActionButtons";
import type { HeadlineData } from "@/types";
import { DateRangePicker } from "@/components/shared";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";
import { AdVariationModal } from "@/components/approval/AdVariationModal";

interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[]; // Individual asset data for left panel
  aggregatedSuggestions: HeadlineData[]; // Aggregated data for right panel
  onBack: () => void;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
}

export default function ReplacementPanel({
  selectedHeadlines,
  aggregatedSuggestions,
  onBack,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onDone,
}: ReplacementPanelProps) {
  const { state } = useAppContext();

  // Story 9.3: Use suggestions from context so metric changes update UI
  const suggestions = state.suggestions;
  const loadingSuggestions = state.loadingSuggestions;

  // Track selection state from SelectedHeadlinesPanel
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [showAdVariationModal, setShowAdVariationModal] = useState(false);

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

  const handleApplyReplacements = () => {
    console.log("Apply Direct clicked", {
      selectedCount: selectedRows.size,
      selectedIds: Array.from(selectedRows),
    });
    // Future: Open ApprovalModal with "apply" action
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
        <div
          className="px-6 py-4 flex-shrink-0 border-b"
          style={{ backgroundColor: "#c1e0f3", borderColor: "#a3d1ed" }}
        >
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
          {/* Selection count display with action buttons */}
          <div className="mb-2 flex justify-between items-center flex-shrink-0">
            <div className="text-sm text-neutral-medium">
              {selectedRows.size}/{selectedHeadlines.length} headlines selected
            </div>
            <div className="flex items-center gap-4">
              <button
                disabled={selectedRows.size === 0}
                onClick={handleStartABTest}
                className={
                  selectedRows.size === 0
                    ? "font-display bg-[#63b2e0] text-white cursor-not-allowed text-base px-8 py-3 rounded-md"
                    : "font-display bg-[#63b2e0] hover:bg-[#5497be] text-white text-base px-8 py-3 rounded-md transition-colors"
                }
              >
                A/B Test
              </button>
              <button
                disabled={selectedRows.size === 0}
                onClick={handleApplyReplacements}
                className={
                  selectedRows.size === 0
                    ? "font-display bg-[#63b2e0] text-white cursor-not-allowed text-base px-8 py-3 rounded-md"
                    : "font-display bg-[#63b2e0] hover:bg-[#5497be] text-white text-base px-8 py-3 rounded-md transition-colors"
                }
              >
                Apply
              </button>
            </div>
          </div>

          {/* Border wrapper around entire table */}
          <div className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg overflow-hidden">
            {/* Panel Headers - Fixed */}
            <div className="flex shrink-0 bg-white border-b border-gray-200">
              <div
                className="w-1/2 px-4 py-3"
                style={{ borderRight: "2px solid #4a8bb5" }}
              >
                <h2 className="text-sm font-medium text-gray-900 text-left">
                  Current Headlines
                </h2>
              </div>
              <div className="w-1/2 px-4 py-3">
                <h2 className="text-sm font-medium text-gray-900 text-left">
                  Suggested Replacements
                </h2>
              </div>
            </div>

            {/* Split Panel Container - Each panel scrolls independently */}
            <div className="flex-1 flex min-h-0">
              {/* Left Panel - Independent horizontal scroll, synced vertical scroll */}
              <div
                ref={leftPanelRef}
                className="w-1/2 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
                style={{ borderRight: "2px solid #4a8bb5" }}
              >
                <SelectedHeadlinesPanel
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

              {/* Right Panel - Independent horizontal scroll, synced vertical scroll */}
              <div
                ref={rightPanelRef}
                className="w-1/2 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
              >
                <SuggestionsPanel
                  headlines={aggregatedSuggestions}
                  suggestions={suggestions}
                  loadingSuggestions={loadingSuggestions}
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
          onSuccess={() => {
            console.log("Ad variation created successfully");
          }}
        />
      </div>
    </div>
  );
}
