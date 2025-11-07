import { useState, useEffect, useMemo, useRef } from "react";
import SelectedHeadlinesPanel from "./SelectedHeadlinesPanel";
import SuggestionsPanel from "./SuggestionsPanel";
import ActionButtons from "./ActionButtons";
import type { HeadlineData, OptimizationMetric } from "@/types";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppContext } from "@/contexts/AppContext";
import { AdVariationModal } from "@/components/approval/AdVariationModal";

interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[];
  onBack: () => void;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
}

export default function ReplacementPanel({
  selectedHeadlines,
  onBack,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onDone,
}: ReplacementPanelProps) {
  const { state, actions } = useAppContext();

  // Story 9.3: Use suggestions from context so metric changes update UI
  const suggestions = state.suggestions;
  const loadingSuggestions = state.loadingSuggestions;

  // Track selection state from SelectedHeadlinesPanel
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [isLoadingMetricChange, setIsLoadingMetricChange] = useState(false);
  const [isMetricDropdownOpen, setIsMetricDropdownOpen] = useState(false);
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

  // Story 9.3: Handle optimization metric change - re-fetch suggestions
  const handleMetricChange = async (newMetric: OptimizationMetric) => {
    if (newMetric === state.selectedMetric) return;

    console.log(
      `🔄 Metric changed from ${state.selectedMetric} to ${newMetric}`
    );

    // Close the dropdown
    setIsMetricDropdownOpen(false);

    // Reset pagination to first page when metric changes
    setCurrentPage(1);

    // Update selected metric in context
    actions.setSelectedMetric(newMetric);

    // Re-fetch suggestions with new metric
    setIsLoadingMetricChange(true);
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetIds: state.selectedAssetIds.map((id) => id.toString()),
          optimizationMetric: newMetric,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Transform API response array to Record<number, SuggestionData>
      // API returns array of { assetId, suggestion, metrics } - convert to Record<number, SuggestionData>
      const suggestionsMap: Record<number, import("@/types").SuggestionData> =
        {};
      if (Array.isArray(data)) {
        data.forEach(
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

      console.log(
        `✅ Fetched ${
          Object.keys(suggestionsMap).length
        } new suggestions for ${newMetric}`
      );

      // Update suggestions in context
      actions.setBulkSuggestions(suggestionsMap);
    } catch (error) {
      console.error("❌ Failed to fetch suggestions for metric change:", error);
    } finally {
      setIsLoadingMetricChange(false);
    }
  };

  // Story 9.3: Bulk suggestions are now fetched via Story 9.1 flow (metric modal → API call)
  // Removed redundant individual suggestion fetching useEffect

  // Available optimization metrics (from Story 5.1 / types/index.ts)
  const optimizationMetrics: OptimizationMetric[] = [
    "CTR",
    "CVR",
    "ROAS",
    "Conversions",
    "Revenue",
  ];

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
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Loading Overlay */}
      {isLoadingMetricChange && (
        <LoadingSpinner fullScreen message="loading" size="lg" />
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <Button variant="ghost" size="sm" onClick={onBack} className="mt-1">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Replace with Top Performing Headlines
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Review and apply high-performing headlines as replacements
              </p>
            </div>
          </div>

          {/* Story 9.3: Optimization Metric Dropdown + Date Range */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-700">
                Optimize For
              </label>
              <Select
                value={state.selectedMetric || undefined}
                onValueChange={(value: string) =>
                  handleMetricChange(value as OptimizationMetric)
                }
                disabled={isLoadingMetricChange}
                open={isMetricDropdownOpen}
                onOpenChange={setIsMetricDropdownOpen}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {optimizationMetrics.map((metric) => (
                    <SelectItem key={metric} value={metric}>
                      {metric}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isLoadingMetricChange && (
                <span className="text-xs text-gray-500">
                  Updating suggestions...
                </span>
              )}
            </div>
            <DateRangePicker />
          </div>
        </div>
      </div>

      {/* Split Panel Container with Unified Scrolling */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Panel Headers - Fixed */}
        <div className="flex shrink-0 bg-white border-b border-gray-200">
          <div className="w-[50vw] border-r border-gray-200 px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900">
              Current Headlines ({selectedHeadlines.length} total)
            </h2>
          </div>
          <div className="w-[50vw] px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900">
              Suggested Replacements
            </h2>
          </div>
        </div>

        {/* Split Panel Container - Each panel scrolls independently */}
        <div className="flex-1 flex min-h-0">
          {/* Left Panel - Independent horizontal scroll, synced vertical scroll */}
          <div
            ref={leftPanelRef}
            className="w-[50vw] border-r border-gray-200 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
          >
            <SelectedHeadlinesPanel
              headlines={paginatedHeadlines}
              onBack={onBack}
              selectedRows={selectedRows}
              onSelectRow={setSelectedRows}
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
            className="w-[50vw] overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
          >
            <SuggestionsPanel
              headlines={paginatedHeadlines}
              suggestions={suggestions}
              loadingSuggestions={loadingSuggestions}
              onApply={onApply}
              onCreateTest={onCreateTest}
              onGenerateVariants={onGenerateVariants}
              onDone={onDone}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
            />
          </div>
        </div>
      </div>

      {/* Action Button Bar */}
      <ActionButtons
        selectedCount={selectedRows.size}
        onApplyReplacements={handleApplyReplacements}
        onStartABTest={handleStartABTest}
        currentPage={currentPage}
        totalPages={totalPages}
        onPreviousPage={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
        onNextPage={() =>
          setCurrentPage((prev) => Math.min(totalPages, prev + 1))
        }
      />

      {/* Ad Variation Modal (Story 9.6) */}
      <AdVariationModal
        isOpen={showAdVariationModal}
        onClose={() => setShowAdVariationModal(false)}
        onSuccess={() => {
          console.log("Ad variation created successfully");
        }}
      />
    </div>
  );
}
