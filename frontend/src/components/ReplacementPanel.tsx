import { useState, useEffect, useRef } from "react";
import SelectedHeadlinesPanel from "./SelectedHeadlinesPanel";
import SuggestionsPanel from "./SuggestionsPanel";
import ActionButtons from "./ActionButtons";
import type { HeadlineData, OptimizationMetric } from "@/types";
import { DateRangePicker } from "@/components/shared/DateRangePicker";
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

  // Scroll synchronization refs
  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingScroll = useRef(false);

  // Scroll event handlers for synchronization
  const handleLeftScroll = () => {
    if (isSyncingScroll.current) return;
    if (!leftScrollRef.current || !rightScrollRef.current) return;

    isSyncingScroll.current = true;
    rightScrollRef.current.scrollTop = leftScrollRef.current.scrollTop;
    requestAnimationFrame(() => {
      isSyncingScroll.current = false;
    });
  };

  const handleRightScroll = () => {
    if (isSyncingScroll.current) return;
    if (!leftScrollRef.current || !rightScrollRef.current) return;

    isSyncingScroll.current = true;
    leftScrollRef.current.scrollTop = rightScrollRef.current.scrollTop;
    requestAnimationFrame(() => {
      isSyncingScroll.current = false;
    });
  };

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
    // Future: Open ApprovalModal with "ab_test" action
  };

  // Story 9.3: Handle optimization metric change - re-fetch suggestions
  const handleMetricChange = async (newMetric: OptimizationMetric) => {
    if (newMetric === state.selectedMetric) return;

    console.log(
      `🔄 Metric changed from ${state.selectedMetric} to ${newMetric}`
    );

    // Update selected metric in context
    actions.setSelectedMetric(newMetric);

    // Re-fetch suggestions with new metric
    setIsLoadingMetricChange(true);
    try {
      const response = await fetch("http://localhost:3001/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetIds: state.selectedAssetIds.map(id => id.toString()),
          optimizationMetric: newMetric,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Transform API response array to Record<number, string>
      // API returns array of { assetId, suggestion } - convert to Record<number, string>
      const suggestionsMap: Record<number, string> = {};
      if (Array.isArray(data)) {
        data.forEach((item: { assetId: string; suggestion: string }) => {
          const assetId = parseInt(item.assetId, 10);
          suggestionsMap[assetId] = item.suggestion;
        });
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

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <Button variant="ghost" size="sm" onClick={onBack} className="mt-1">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Replace Underperformers
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Review and apply AI-generated replacements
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
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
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

      {/* Split Panel Container */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="w-[50vw] border-r border-gray-200 overflow-hidden">
          <SelectedHeadlinesPanel
            headlines={selectedHeadlines}
            onBack={onBack}
            selectedRows={selectedRows}
            onSelectRow={setSelectedRows}
            scrollRef={leftScrollRef}
            onScroll={handleLeftScroll}
          />
        </div>

        <div className="w-[50vw] overflow-hidden">
          <SuggestionsPanel
            headlines={selectedHeadlines}
            suggestions={suggestions}
            loadingSuggestions={loadingSuggestions}
            onApply={onApply}
            onCreateTest={onCreateTest}
            onGenerateVariants={onGenerateVariants}
            onDone={onDone}
            scrollRef={rightScrollRef}
            onScroll={handleRightScroll}
          />
        </div>
      </div>

      {/* Action Button Bar */}
      <ActionButtons
        selectedCount={selectedRows.size}
        onApplyReplacements={handleApplyReplacements}
        onStartABTest={handleStartABTest}
      />
    </div>
  );
}
