import { useState, useMemo, useEffect, useRef } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, ChevronLeft, ChevronRight, X, Download } from "lucide-react";
import FilterChip from "../FilterChip";
import FilterConfigModal from "../FilterConfigModal";
import type { Asset, Filter } from "@/types";
import { ALL_FILTERABLE_FIELDS, AVAILABLE_DIMENSIONS } from "@/lib/constants";
import { formatMetricValue } from "@/utils/formatMetrics";
import { generateCSV, downloadCSV, generateFilename } from "@/utils/csvExport";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { useScrollDetection } from "@/hooks/useScrollDetection";

type SortDirection = "asc" | "desc";

interface BalanceSheetTableProps {
  assets: Asset[];
  onSort?: (column: keyof Asset, direction: SortDirection) => void;
  currentSortColumn?: keyof Asset;
  currentSortDirection?: SortDirection;
  // Filter props
  activeFilters?: Filter[];
  onAddFilter?: (filter: Filter) => void;
  onRemoveFilter?: (filterId: number) => void;
  onClearAllFilters?: () => void;
  filteredCount?: number;
  totalCount?: number;
  // Selection callbacks
  onMarkAsUnderPerformers?: (assetIds: number[]) => void;
  onIterateOverperformers?: (assetIds: number[]) => void;
  onRemoveHeadlines?: (assetIds: number[]) => void;
  onSelectionChange?: (assetIds: number[]) => void;
}

export function BalanceSheetTable({
  assets,
  onSort,
  currentSortColumn = "impressions",
  currentSortDirection = "desc",
  // Filter props with defaults
  activeFilters = [],
  onAddFilter,
  onRemoveFilter,
  onClearAllFilters,
  onSelectionChange,
  onMarkAsUnderPerformers,
  onIterateOverperformers,
  onRemoveHeadlines,
}: BalanceSheetTableProps) {
  const [sortColumn, setSortColumn] = useState<keyof Asset>(currentSortColumn);
  const [sortDirection, setSortDirection] =
    useState<SortDirection>(currentSortDirection);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Filter state (for inline column filters)
  const [filters, setFilters] = useState<Record<string, string>>({});

  // Metric filter state (for FilterBar-style filters)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFilter, setEditingFilter] = useState<Filter | null>(null);

  // Selection state
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<number>>(
    new Set()
  );

  // Track previous selection to avoid infinite loops
  const prevSelectionRef = useRef<string>("");

  // Responsive behavior
  const viewportWidth = useViewportWidth();
  const { scrollState, handleScroll } = useScrollDetection();

  // Determine if we should use compact mode based on viewport
  const isCompactMode = viewportWidth < 1280;
  const cellPadding = isCompactMode ? "px-2 py-2" : "px-4 py-3";
  const textSize = isCompactMode ? "text-xs" : "text-sm";

  // Handle ESC key to close dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Notify parent of selection changes only when selection actually changes
  useEffect(() => {
    const currentSelection = Array.from(selectedAssetIds).sort().join(",");

    if (currentSelection !== prevSelectionRef.current) {
      prevSelectionRef.current = currentSelection;
      if (onSelectionChange) {
        onSelectionChange(Array.from(selectedAssetIds));
      }
    }
  }, [selectedAssetIds, onSelectionChange]);

  // Apply filters
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;

        const assetValue = asset[key as keyof Asset];
        if (assetValue === null || assetValue === undefined) return false;

        // Case-insensitive partial match for strings
        if (typeof assetValue === "string") {
          return assetValue.toLowerCase().includes(value.toLowerCase());
        }

        // Exact match for numbers (or could implement range filters)
        if (typeof assetValue === "number") {
          return assetValue.toString().includes(value);
        }

        return true;
      });
    });
  }, [assets, filters]);

  // Sort assets based on current sort column and direction
  const sortedAssets = useMemo(() => {
    const sorted = [...filteredAssets].sort((a, b) => {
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

    return sorted;
  }, [filteredAssets, sortColumn, sortDirection]);

  // Pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssets = sortedAssets.slice(startIndex, endIndex);

  const handleSort = (column: keyof Asset) => {
    const newDirection: SortDirection =
      sortColumn === column && sortDirection === "asc" ? "desc" : "asc";

    setSortColumn(column);
    setSortDirection(newDirection);

    if (onSort) {
      onSort(column, newDirection);
    }
  };

  const handleFilterChange = (column: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [column]: value,
    }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleSelectAsset = (assetId: number) => {
    setSelectedAssetIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(assetId)) {
        newSet.delete(assetId);
      } else {
        newSet.add(assetId);
      }
      return newSet;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Select ALL sorted/filtered assets (after inline filters) across all pages, not just current page
      const allAssetIds = new Set(sortedAssets.map((asset) => asset.id));
      setSelectedAssetIds(allAssetIds);
    } else {
      setSelectedAssetIds(new Set());
    }
  };

  const getSelectedCount = (): number => {
    return selectedAssetIds.size;
  };

  const handleMetricSelect = (metric: string) => {
    setSelectedMetric(metric);
    setIsDropdownOpen(false);
    setEditingFilter(null); // Clear editing state for new filter
    setIsModalOpen(true);
  };

  const handleEditFilter = (filterId: number) => {
    const filterToEdit = activeFilters.find((f) => f.id === filterId);
    if (filterToEdit) {
      setEditingFilter(filterToEdit);
      setSelectedMetric(filterToEdit.metric);
      setIsModalOpen(true);
    }
  };

  const handleApplyFilter = (operator: string, value: string) => {
    if (!selectedMetric) return;

    // Check if this is a dimension (text-based) or metric (numeric)
    const isDimension = AVAILABLE_DIMENSIONS.includes(selectedMetric as any);

    const unit = ["Efficiency", "CTR", "CVR", "ROAS"].includes(selectedMetric)
      ? "%"
      : ["CPC", "CPA", "Revenue", "Cost"].includes(selectedMetric)
      ? "$"
      : undefined;

    // Parse the filter value
    let filterValue: string | number;

    if (isDimension) {
      // For dimensions (Campaign, Ad Group, Ad ID): keep as string
      // Strip commas from numeric dimensions like Ad ID
      filterValue = selectedMetric === 'Ad ID' ? value.replace(/,/g, '') : value;
    } else {
      // For metrics: parse as number
      // For ROAS: users input as percentage (e.g., "300%"), but data is stored as decimal (e.g., 3.0)
      // So we need to convert: 300% -> 3.0
      const parsedValue = parseFloat(value.replace('%', '')) || 0;
      filterValue = selectedMetric === "ROAS" ? parsedValue / 100 : parsedValue;
    }

    if (editingFilter) {
      // Update existing filter
      if (onRemoveFilter && onAddFilter) {
        onRemoveFilter(editingFilter.id);
        const updatedFilter: Filter = {
          id: Date.now(),
          metric: selectedMetric,
          operator,
          value: filterValue,
          unit,
        };
        onAddFilter(updatedFilter);
      }
    } else {
      // Add new filter
      if (onAddFilter) {
        const newFilter: Filter = {
          id: Date.now(),
          metric: selectedMetric,
          operator,
          value: filterValue,
          unit,
        };
        onAddFilter(newFilter);
      }
    }

    setIsModalOpen(false);
    setSelectedMetric(null);
    setEditingFilter(null);
  };

  const handleExportCSV = () => {
    // Get selected assets from sortedAssets array
    const selectedAssets = sortedAssets.filter((asset) =>
      selectedAssetIds.has(asset.id)
    );

    // Generate CSV content with metadata
    const csvContent = generateCSV(
      selectedAssets,
      selectedAssets.length,
      sortedAssets.length,
      activeFilters
    );

    // Generate filename and trigger download
    const filename = generateFilename();
    downloadCSV(csvContent, filename);
  };

  const formatValue = (
    value: Asset[keyof Asset],
    column: keyof Asset
  ): string => {
    // Use unified formatting utility
    if (value === null || value === undefined) return "--";

    // String values (text fields) - return as-is
    if (typeof value === "string") {
      return value;
    }

    // Numeric values - format using utility
    if (typeof value === "number") {
      return formatMetricValue(value, column);
    }

    return String(value);
  };

  const SortIcon = ({
    active,
    direction,
  }: {
    active: boolean;
    direction: SortDirection;
  }) => {
    if (!active) {
      return null;
    }
    return (
      <span className="ml-1 text-xs">{direction === "asc" ? "▲" : "▼"}</span>
    );
  };

  const columns: Array<{
    key: keyof Asset;
    label: string;
    labelCompact?: string;
    width: string;
    widthCompact?: string;
    align?: "left" | "right" | "center";
  }> = [
    {
      key: "assetText",
      label: "Asset Text",
      width: "300px",
      widthCompact: "200px",
      align: "left"
    },
    {
      key: "pinPosition",
      label: "Pin",
      width: "120px",
      widthCompact: "60px",
      align: "center"
    },
    {
      key: "campaign",
      label: "Campaign",
      labelCompact: "Camp.",
      width: "120px",
      widthCompact: "80px",
      align: "left"
    },
    {
      key: "adGroup",
      label: "Ad Group",
      labelCompact: "Ad Grp",
      width: "120px",
      widthCompact: "80px",
      align: "left"
    },
    {
      key: "adId",
      label: "Ad ID",
      width: "120px",
      widthCompact: "80px",
      align: "left"
    },
    {
      key: "impressions",
      label: "Impressions",
      labelCompact: "Impr.",
      width: "120px",
      widthCompact: "65px",
      align: "right"
    },
    {
      key: "clicks",
      label: "Clicks",
      labelCompact: "Clk",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "conversions",
      label: "Conversions",
      labelCompact: "Conv.",
      width: "120px",
      widthCompact: "65px",
      align: "right"
    },
    {
      key: "ctr",
      label: "CTR",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "cvr",
      label: "CVR",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "cpc",
      label: "CPC",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "cpa",
      label: "CPA",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "revenuePerConversion",
      label: "Rev/Conv",
      labelCompact: "R/C",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "revenue",
      label: "Revenue",
      labelCompact: "Rev",
      width: "120px",
      widthCompact: "65px",
      align: "right"
    },
    {
      key: "cost",
      label: "Cost",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
    {
      key: "roas",
      label: "ROAS",
      width: "120px",
      widthCompact: "60px",
      align: "right"
    },
  ];

  const totalPages = Math.ceil(sortedAssets.length / itemsPerPage);

  return (
    <div className="h-full flex flex-col min-w-0 overflow-hidden">
      {/* Selected count display with action buttons - always visible */}
      <div className="mb-2 flex justify-between items-center gap-4 shrink-0 min-w-0">
        <div className="text-sm text-neutral-medium shrink-0 whitespace-nowrap">
          {getSelectedCount()}/{sortedAssets.length}{" "}
          headlines selected
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap justify-end min-w-0">
          <button
            disabled={getSelectedCount() === 0}
            onClick={() => onRemoveHeadlines?.(Array.from(selectedAssetIds))}
            className={`font-display border-2 border-red-500 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent ${isCompactMode ? 'text-sm px-3 py-2' : 'text-base px-6 py-3'} rounded-md transition-colors flex items-center gap-2 whitespace-nowrap`}
          >
            <Trash2 className="h-4 w-4" />
            {isCompactMode ? 'Remove' : 'Remove Headlines'}
          </button>
          <button
            disabled={getSelectedCount() === 0}
            onClick={handleExportCSV}
            className={`font-display border-2 border-green-500 text-green-600 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent ${isCompactMode ? 'text-sm px-3 py-2' : 'text-base px-6 py-3'} rounded-md transition-colors flex items-center gap-2 whitespace-nowrap`}
          >
            <Download className="h-4 w-4" />
            {isCompactMode ? 'Export' : 'Export CSV'}
          </button>
          <button
            disabled={getSelectedCount() === 0}
            onClick={() =>
              onMarkAsUnderPerformers?.(Array.from(selectedAssetIds))
            }
            className={`font-display bg-brand hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white ${isCompactMode ? 'text-sm px-3 py-2' : 'text-base px-6 py-3'} rounded-md transition-colors whitespace-nowrap`}
          >
            {isCompactMode ? 'Replace' : 'Replace with Top Performers'}
          </button>
          <button
            disabled={getSelectedCount() === 0}
            onClick={() =>
              onIterateOverperformers?.(Array.from(selectedAssetIds))
            }
            className={`font-display bg-brand hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 text-white ${isCompactMode ? 'text-sm px-3 py-2' : 'text-base px-6 py-3'} rounded-md transition-colors whitespace-nowrap`}
          >
            {isCompactMode ? 'AI Variants' : 'Create AI Variants'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Filter Bar - Integrated into table */}
        <div className="bg-white px-4 py-3 border-b border-[#dadce0] shrink-0 min-w-0">
          <div className="flex items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="h-8 bg-white border-[#dadce0] text-[#5f6368] hover:bg-[#f8f9fa] rounded-full px-3"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add filter
                </Button>

                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />
                    <div className="absolute top-full left-0 mt-1 w-[180px] bg-white border border-[#dadce0] rounded-md shadow-lg py-1 z-50 max-h-[400px] overflow-y-auto">
                      {ALL_FILTERABLE_FIELDS.map((field) => (
                        <button
                          key={field}
                          onClick={() => handleMetricSelect(field)}
                          className="w-full text-left px-4 py-2 text-sm text-[#202124] hover:bg-[#f8f9fa] transition-colors"
                        >
                          {field}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {activeFilters.map((filter) => (
                <FilterChip
                  key={filter.id}
                  filter={filter}
                  onRemove={onRemoveFilter || (() => {})}
                  onEdit={handleEditFilter}
                />
              ))}
            </div>

            {activeFilters.length > 0 && onClearAllFilters && (
              <button
                onClick={onClearAllFilters}
                className="text-sm text-[#1a73e8] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        <div
          className="flex-1 overflow-auto relative min-w-0 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
          onScroll={handleScroll}
        >
          {/* Left scroll shadow */}
          <div
            className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white/90 to-transparent pointer-events-none z-20 transition-opacity duration-200 ${
              scrollState.isScrolledLeft ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {/* Right scroll shadow */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white/90 to-transparent pointer-events-none z-20 transition-opacity duration-200 ${
              scrollState.isScrolledRight ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <Table className="border-collapse min-w-max">
            <TableHeader>
              {/* Header row with column names */}
              <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
                {/* Checkbox column */}
                <TableHead
                  className={`whitespace-nowrap ${cellPadding} ${textSize} font-semibold text-neutral-dark text-center sticky left-0 top-0 bg-white z-50 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10`}
                  style={{ minWidth: isCompactMode ? "50px" : "60px", width: isCompactMode ? "50px" : "60px" }}
                >
                  <div className="flex items-center justify-center">
                    <Checkbox
                      checked={
                        sortedAssets.length > 0 &&
                        selectedAssetIds.size === sortedAssets.length
                      }
                      indeterminate={
                        selectedAssetIds.size > 0 &&
                        selectedAssetIds.size < sortedAssets.length
                      }
                      onCheckedChange={(checked) => handleSelectAll(checked)}
                      aria-label="Select all assets"
                    />
                  </div>
                </TableHead>
                {columns.map((column, index) => {
                  const columnWidth = isCompactMode ? (column.widthCompact || column.width) : column.width;
                  const columnLabel = isCompactMode ? (column.labelCompact || column.label) : column.label;
                  const checkboxWidth = isCompactMode ? "50px" : "60px";

                  return (
                    <TableHead
                      key={String(column.key)}
                      className={`whitespace-nowrap ${cellPadding} ${textSize} font-semibold text-neutral-dark ${
                        column.align === "right"
                          ? "text-right"
                          : column.align === "center"
                          ? "text-center"
                          : "text-left"
                      } ${
                        index === 0
                          ? `sticky top-0 bg-white z-50 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10`
                          : "bg-white border-r border-gray-300"
                      } ${index !== 0 ? "cursor-pointer hover:bg-gray-50" : ""}`}
                      style={{
                        minWidth: columnWidth,
                        width: columnWidth,
                        left: index === 0 ? checkboxWidth : undefined
                      }}
                      onClick={
                        index !== 0 ? () => handleSort(column.key) : undefined
                      }
                    >
                      {index === 0 ? (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{columnLabel}</span>
                          <div className="relative flex-1">
                            <Input
                              placeholder="Search"
                              value={filters[column.key] || ""}
                              onChange={(e) =>
                                handleFilterChange(column.key, e.target.value)
                              }
                              className={`h-7 bg-white pr-7 border-gray-300 ${isCompactMode ? 'text-xs' : 'text-xs'}`}
                              onClick={(e) => e.stopPropagation()}
                            />
                            {filters[column.key] && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFilterChange(column.key, "");
                                }}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                aria-label="Clear search"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div
                          className="flex items-center justify-between"
                          onClick={() => handleSort(column.key)}
                        >
                          <span>{columnLabel}</span>
                          <SortIcon
                            active={sortColumn === column.key}
                            direction={sortDirection}
                          />
                        </div>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedAssets.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + 1}
                    className="text-center py-8 text-gray-500"
                  >
                    No assets found
                  </TableCell>
                </TableRow>
              ) : (
                paginatedAssets.map((asset, index) => (
                  <TableRow
                    key={asset.id}
                    className={`hover:bg-brand-100 group ${
                      index % 2 === 0 ? "bg-brand-50" : "bg-white"
                    } border-b border-gray-100 transition-colors cursor-pointer ${
                      index === 0 ? "sticky z-40" : ""
                    }`}
                    style={{
                      top: index === 0 ? "57px" : undefined
                    }}
                    onClick={() => handleSelectAsset(asset.id)}
                  >
                    {/* Checkbox cell */}
                    <TableCell
                      className={`whitespace-nowrap ${cellPadding} ${textSize} text-neutral-dark text-center sticky left-0 z-30 ${
                        index % 2 === 0 ? "bg-brand-50" : "bg-white"
                      } group-hover:bg-brand-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10`}
                      style={{ minWidth: isCompactMode ? "50px" : "60px", width: isCompactMode ? "50px" : "60px" }}
                    >
                      <div
                        className="flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={selectedAssetIds.has(asset.id)}
                          onCheckedChange={() => handleSelectAsset(asset.id)}
                          aria-label={`Select asset ${asset.id}`}
                        />
                      </div>
                    </TableCell>
                    {columns.map((column, colIndex) => {
                      const columnWidth = isCompactMode ? (column.widthCompact || column.width) : column.width;
                      const checkboxWidth = isCompactMode ? "50px" : "60px";

                      return (
                        <TableCell
                          key={`${asset.id}-${String(column.key)}`}
                          className={`whitespace-nowrap ${cellPadding} ${textSize} ${
                            colIndex === 0
                              ? "text-brand font-medium"
                              : "text-neutral-dark"
                          } ${
                            column.align === "right"
                              ? "text-right"
                              : column.align === "center"
                              ? "text-center"
                              : "text-left"
                          } ${
                            colIndex === 0
                              ? `sticky z-30 ${
                                  index % 2 === 0 ? "bg-brand-50" : "bg-white"
                                } group-hover:bg-brand-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10`
                              : `${
                                  index % 2 === 0 ? "bg-brand-50" : "bg-white"
                                } group-hover:bg-brand-100 border-r border-gray-300`
                          }`}
                          style={{
                            minWidth: columnWidth,
                            width: columnWidth,
                            left: colIndex === 0 ? checkboxWidth : undefined
                          }}
                        >
                          {formatValue(asset[column.key], column.key)}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="py-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-sm text-neutral-medium">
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

      {/* Filter Configuration Modal */}
      {selectedMetric && (
        <FilterConfigModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedMetric(null);
            setEditingFilter(null);
          }}
          metric={selectedMetric}
          onApply={handleApplyFilter}
          initialOperator={editingFilter?.operator}
          initialValue={
            editingFilter
              ? selectedMetric === "ROAS" &&
                typeof editingFilter.value === "number"
                ? (editingFilter.value * 100).toString()
                : editingFilter.value?.toString() || ''
              : ''
          }
        />
      )}
    </div>
  );
}
