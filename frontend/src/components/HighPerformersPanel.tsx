import { useState, useEffect, useMemo } from "react";
import HighPerformersHeadlinesPanel from "./HighPerformersHeadlinesPanel";
import VariantsPanel from "./VariantsPanel";
import type { HeadlineData } from "@/types";
import { DateRangePicker, LoadingSpinner } from "@/components/shared";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";
import { generateVariants } from "@/api/client";
import { toast } from "sonner";

interface HighPerformersPanelProps {
  selectedHeadlines: HeadlineData[];
  onBack: () => void;
  onGenerateVariants: (headlineId: number) => void;
  onCreateABTest: () => void;
}

export default function HighPerformersPanel({
  selectedHeadlines,
  onBack,
  onGenerateVariants: _onGenerateVariants,
  onCreateABTest,
}: HighPerformersPanelProps) {
  const { state, actions } = useAppContext();

  // Track selection state for variants (variantId -> selected)
  const [selectedVariants, setSelectedVariants] = useState<Set<number>>(new Set());
  const [isLoadingVariants, setIsLoadingVariants] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Pagination calculation
  const totalPages = Math.ceil(selectedHeadlines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHeadlines = useMemo(
    () => selectedHeadlines.slice(startIndex, endIndex),
    [selectedHeadlines, startIndex, endIndex]
  );

  // Handle Create A/B Tests action
  const handleCreateABTests = () => {
    console.log("Create A/B Tests clicked", {
      selectedCount: selectedVariants.size,
      selectedVariantIds: Array.from(selectedVariants),
    });
    onCreateABTest();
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

      setIsLoadingVariants(true);
      try {
        const assetIds = selectedHeadlines.map(h => h.id);
        const variants = await generateVariants(assetIds);

        console.log(`✅ Generated ${variants.length} initial variants`);
        actions.setGeneratedVariants(variants);

        toast.success("Variants generated", {
          description: `Generated ${variants.length} variants for testing`,
        });
      } catch (error) {
        console.error("❌ Failed to generate initial variants:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to generate variants";
        toast.error("Error", {
          description: errorMessage,
        });
      } finally {
        setIsLoadingVariants(false);
      }
    };

    fetchInitialVariants();
  }, []); // Only run on mount

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Loading Overlay */}
      {isLoadingVariants && (
        <LoadingSpinner
          fullScreen
          message="Generating variants..."
          size="lg"
        />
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
                Generate & Test Variations
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {selectedHeadlines.length} high-performing asset{selectedHeadlines.length !== 1 ? 's' : ''} selected
              </p>
            </div>
          </div>

          {/* Date Range Picker Only */}
          <DateRangePicker />
        </div>
      </div>

      {/* Split Panel Container with Unified Scrolling */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Panel Headers - Fixed */}
        <div className="flex shrink-0 bg-white border-b border-gray-200">
          <div className="w-[50vw] border-r border-gray-200 px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
              Current Asset Text
            </h2>
          </div>
          <div className="w-[50vw] px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
              Generated Variants
            </h2>
          </div>
        </div>

        {/* Single Unified Scroll Container - Only vertical scroll */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400">
          <div className="flex">
            <div className="w-[50vw] border-r border-gray-200">
              <HighPerformersHeadlinesPanel
                headlines={paginatedHeadlines}
                onBack={onBack}
              />
            </div>

            <div className="w-[50vw]">
              <VariantsPanel
                headlines={paginatedHeadlines}
                variants={state.generatedVariants}
                selectedVariants={selectedVariants}
                onSelectVariant={setSelectedVariants}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Button Bar - Only Create A/B Tests */}
      <div className="flex justify-between items-center w-full px-8 py-4 bg-white border-t border-gray-300">
        {/* Left: Pagination controls (if applicable) */}
        {totalPages > 1 ? (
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
                ←
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="h-10 w-10 p-0"
              >
                →
              </Button>
            </div>
          </div>
        ) : (
          <div />
        )}

        {/* Right: Create A/B Tests button */}
        <div className="flex gap-4">
          <Button
            variant="default"
            onClick={handleCreateABTests}
            disabled={selectedVariants.size === 0}
            className="h-11 px-6 py-2.5 bg-blue-600 hover:bg-blue-700"
          >
            Create A/B Tests
          </Button>
        </div>
      </div>
    </div>
  );
}
