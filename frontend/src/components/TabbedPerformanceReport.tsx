import { useMemo } from "react";
import { useAppContext } from "../contexts/AppContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import CategoryViewTable from "./CategoryViewTable";
import AssetViewTable from "./AssetViewTable";
import FilterBar from "./FilterBar";
import { filterAssets } from "../utils/filterAssets";

interface TabbedPerformanceReportProps {
  currentView: "category" | "asset";
  selectedCategory: string | null;
  selectedHeadlines: string[];
  onViewChange: (view: "category" | "asset") => void;
  onCategoryClick: (category: string) => void;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
}

export default function TabbedPerformanceReport({
  currentView,
  selectedCategory,
  selectedHeadlines,
  onViewChange,
  onCategoryClick,
  onSelectionChange,
  onNext,
}: TabbedPerformanceReportProps) {
  const { state, actions } = useAppContext();
  // Epic 3.6: Use assets from AppContext
  const assets = state.assets;
  const activeFilters = state.activeFilters; // Story 3.6.3: Use filters from context
  const performanceData = state.performanceData; // Keep for backward compatibility
  const loading = state.loadingPerformanceReport;

  const handleCategoryClick = (category: string) => {
    onCategoryClick(category);
    onViewChange("asset");
  };

  // Story 3.6.3: Apply filters to assets using filterAssets utility
  // Use useMemo to recompute only when filters or assets change (AC: 2)
  const filteredAssets = useMemo(
    () => filterAssets(assets, activeFilters),
    [assets, activeFilters]
  );

  if (loading && assets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-sm text-gray-600">
            Loading performance report...
          </p>
        </div>
      </div>
    );
  }

  if (assets.length === 0 && !performanceData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-600">
            No assets available. Please complete category definition first.
          </p>
        </div>
      </div>
    );
  }

  // For backward compatibility with old structure - always use lowPerformers data
  const currentData = performanceData
    ? performanceData.lowPerformers
    : null;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-normal text-[#202124]">
              Asset Performance Report
            </h1>
            <p className="text-sm text-[#5f6368] mt-1">
              Your assets have been organized by AI into 8 categories
            </p>
          </div>
          <button className="text-sm text-[#1a73e8] hover:underline font-medium">
            Edit Categories
          </button>
        </div>

        {/* Secondary Tabs (Category/Asset View) */}
        <Tabs
          value={currentView}
          onValueChange={(value) =>
            onViewChange(value as "category" | "asset")
          }
        >
          <TabsList className="mb-4 border-b border-[#dadce0]">
            <TabsTrigger value="category">Category View</TabsTrigger>
            <TabsTrigger value="asset">Asset View</TabsTrigger>
          </TabsList>

          {/* Filter Bar - Story 3.6.3: Use context actions */}
          <FilterBar
            activeFilters={activeFilters}
            onAddFilter={actions.addFilter}
            onRemoveFilter={actions.removeFilter}
            onClearAllFilters={actions.clearAllFilters}
            filteredCount={filteredAssets.length}
            totalCount={assets.length}
          />

          <TabsContent value="category">
            <CategoryViewTable
              assets={filteredAssets}
              onCategoryClick={handleCategoryClick}
            />
          </TabsContent>

          <TabsContent value="asset">
            <AssetViewTable
              data={currentData?.assets || filteredAssets}
              selectedIds={selectedHeadlines}
              filteredCategory={selectedCategory}
              onSelectionChange={onSelectionChange}
              onNext={onNext}
              performerType="low"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
