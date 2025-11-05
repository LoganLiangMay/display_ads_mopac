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
  // According to Epic 3.6: Use mock data from AppContext, no API calls
  const performanceData = state.performanceData;
  const [activeFilters, setActiveFilters] = useState<Filter[]>([]);
  const loading = state.loadingPerformanceReport;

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

  if (loading) {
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

  if (!performanceData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-600">
            No performance data available. Please configure thresholds first.
          </p>
        </div>
      </div>
    );
  }

  const currentData =
    currentTab === "lowPerformers"
      ? performanceData.lowPerformers
      : performanceData.highPerformers;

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
              Low Performers ({performanceData.lowPerformers.count})
            </TabsTrigger>
            <TabsTrigger value="highPerformers">
              High Performers ({performanceData.highPerformers.count})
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
                filteredCount={currentData.categories.length}
                totalCount={currentData.categories.length}
              />

              <TabsContent value="category">
                <CategoryViewTable
                  data={currentData.categories}
                  onCategoryClick={handleCategoryClick}
                />
              </TabsContent>

              <TabsContent value="asset">
                <AssetViewTable
                  data={currentData.assets}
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
                filteredCount={currentData.categories.length}
                totalCount={currentData.categories.length}
              />

              <TabsContent value="category">
                <CategoryViewTable
                  data={currentData.categories}
                  onCategoryClick={handleCategoryClick}
                />
              </TabsContent>

              <TabsContent value="asset">
                <AssetViewTable
                  data={currentData.assets}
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
