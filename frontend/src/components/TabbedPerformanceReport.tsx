import { useState } from "react";
import { useAppContext } from "../contexts/AppContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import CategoryViewTable from "./CategoryViewTable";
import AssetViewTable from "./AssetViewTable";
import FilterBar from "./FilterBar";
import type { Filter } from "../types";

interface TabbedPerformanceReportProps {
  currentTab: "lowPerformers" | "highPerformers";
  currentView: "category" | "asset";
  selectedCategory: string | null;
  selectedHeadlines: string[];
  onTabChange: (tab: "lowPerformers" | "highPerformers") => void;
  onViewChange: (view: "category" | "asset") => void;
  onCategoryClick: (category: string) => void;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
}

export default function TabbedPerformanceReport({
  currentTab,
  currentView,
  selectedCategory,
  selectedHeadlines,
  onTabChange,
  onViewChange,
  onCategoryClick,
  onSelectionChange,
  onNext,
}: TabbedPerformanceReportProps) {
  const { state } = useAppContext();
  // Epic 3.6: Use assets from AppContext
  const assets = state.assets;
  const performanceData = state.performanceData; // Keep for backward compatibility
  const [activeFilters, setActiveFilters] = useState<Filter[]>([]);
  const loading = state.loadingPerformanceReport || assets.length === 0;

  const handleCategoryClick = (category: string) => {
    onCategoryClick(category);
    onViewChange("asset");
  };

  const handleAddFilter = (filter: Filter) => {
    setActiveFilters([...activeFilters, filter]);
  };

  const handleRemoveFilter = (filterId: string) => {
    setActiveFilters(activeFilters.filter((f) => f.id !== filterId));
  };

  const handleClearAllFilters = () => {
    setActiveFilters([]);
  };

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

  // Apply filters to assets (Story 3.5.5 integration)
  // For now, pass all assets to CategoryViewTable which will aggregate them
  // TODO: Implement actual filtering logic based on activeFilters
  const filteredAssets = assets;

  // For backward compatibility with old structure
  const currentData = performanceData
    ? currentTab === "lowPerformers"
      ? performanceData.lowPerformers
      : performanceData.highPerformers
    : null;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Asset Performance Report
        </h1>

        {/* Primary Tabs */}
        <Tabs
          value={currentTab}
          onValueChange={(value) =>
            onTabChange(value as "lowPerformers" | "highPerformers")
          }
        >
          <TabsList className="mb-6 border-b border-gray-200">
            <TabsTrigger value="lowPerformers">
              Low Performers ({performanceData?.lowPerformers.count || assets.length})
            </TabsTrigger>
            <TabsTrigger value="highPerformers">
              High Performers ({performanceData?.highPerformers.count || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lowPerformers">
            {/* Secondary Tabs */}
            <Tabs
              value={currentView}
              onValueChange={(value) =>
                onViewChange(value as "category" | "asset")
              }
            >
              <TabsList className="mb-6 border-b border-gray-200">
                <TabsTrigger value="category">Category View</TabsTrigger>
                <TabsTrigger value="asset">Asset View</TabsTrigger>
              </TabsList>

              {/* Filter Bar */}
              <FilterBar
                activeFilters={activeFilters}
                onAddFilter={handleAddFilter}
                onRemoveFilter={handleRemoveFilter}
                onClearAllFilters={handleClearAllFilters}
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
          </TabsContent>

          <TabsContent value="highPerformers">
            {/* Secondary Tabs */}
            <Tabs
              value={currentView}
              onValueChange={(value) =>
                onViewChange(value as "category" | "asset")
              }
            >
              <TabsList className="mb-6 border-b border-gray-200">
                <TabsTrigger value="category">Category View</TabsTrigger>
                <TabsTrigger value="asset">Asset View</TabsTrigger>
              </TabsList>

              {/* Filter Bar */}
              <FilterBar
                activeFilters={activeFilters}
                onAddFilter={handleAddFilter}
                onRemoveFilter={handleRemoveFilter}
                onClearAllFilters={handleClearAllFilters}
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
                  performerType="high"
                />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
