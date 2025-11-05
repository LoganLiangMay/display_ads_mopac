import React, { useMemo, useState, useCallback } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { Checkbox } from './ui/checkbox';
import { ColumnHeader } from './ColumnHeader';
import { getVisibleColumns, type ColumnConfig } from '../utils/tableColumns';
import { sortAssets, toggleSortDirection, type SortDirection } from '../utils/sortAssets';
import { formatMetricValue } from '../utils/formatMetrics';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './ui/tooltip';
import { headlinesToAssets } from '../utils/dataTransformations';
import BulkActionsBar from './BulkActionsBar';
import type { HeadlineData, Asset } from '../types';

interface AssetViewTableProps {
  data: HeadlineData[];
  selectedIds: string[];
  filteredCategory: string | null;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
  performerType: 'low' | 'high';
}

/**
 * AssetViewTable Component
 * Displays individual asset instances with multi-select capabilities
 * Story 3.5.9: Asset View with Multi-Select
 */
const AssetViewTable = React.memo(function AssetViewTable({
  data,
  selectedIds,
  filteredCategory,
  onSelectionChange,
  onNext,
  performerType,
}: AssetViewTableProps) {
  // Default sort: Efficiency ascending (show worst performers first)
  const [sortColumn, setSortColumn] = useState<string>('efficiency');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [lastClickedIndex, setLastClickedIndex] = useState<number | null>(null);

  // Filter data by category if specified
  const filteredData = filteredCategory
    ? data.filter((item) => item.category === filteredCategory)
    : data;

  // Convert HeadlineData to Asset format for adaptive columns
  const assetData = useMemo(() => headlinesToAssets(filteredData), [filteredData]);

  // Get visible columns based on rich metrics
  const columns = useMemo(() => getVisibleColumns(assetData), [assetData]);

  // Sort assets
  const sortedAssets = useMemo(() => {
    return sortAssets(assetData, sortColumn as keyof Asset, sortDirection);
  }, [assetData, sortColumn, sortDirection]);

  // Handle individual checkbox toggle
  const handleToggle = useCallback((id: string, index: number, isShiftClick: boolean) => {
    if (isShiftClick && lastClickedIndex !== null) {
      // Shift+click range selection
      const start = Math.min(lastClickedIndex, index);
      const end = Math.max(lastClickedIndex, index);
      const rangeIds = sortedAssets.slice(start, end + 1).map(asset => asset.id);

      // Add all IDs in range that aren't already selected
      const newSelectedIds = [...new Set([...selectedIds, ...rangeIds])];
      onSelectionChange(newSelectedIds);
    } else {
      // Single toggle
      if (selectedIds.includes(id)) {
        onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
      } else {
        onSelectionChange([...selectedIds, id]);
      }
    }
    setLastClickedIndex(index);
  }, [selectedIds, onSelectionChange, lastClickedIndex, sortedAssets]);

  // Handle header checkbox (select all/deselect all)
  const handleSelectAll = useCallback(() => {
    if (selectedIds.length === sortedAssets.length) {
      // All selected, deselect all
      onSelectionChange([]);
    } else {
      // Select all visible assets
      onSelectionChange(sortedAssets.map(asset => asset.id));
    }
  }, [selectedIds, sortedAssets, onSelectionChange]);

  // Handle column sort
  const handleSort = useCallback((columnId: string) => {
    const newDirection = sortColumn === columnId
      ? toggleSortDirection(sortDirection)
      : 'desc';
    setSortColumn(columnId);
    setSortDirection(newDirection);
  }, [sortColumn, sortDirection]);

  // Handle clear selections
  const handleClear = useCallback(() => {
    onSelectionChange([]);
  }, [onSelectionChange]);

  // Render cell value with proper formatting
  const renderCellValue = useCallback((asset: Asset, column: ColumnConfig) => {
    const value = asset[column.accessor as keyof Asset];

    // Handle efficiency badge with proper colors
    if (column.id === 'efficiency' && typeof value === 'number') {
      let badgeClasses = '';
      if (value < 60) {
        // Low performers: red
        badgeClasses = 'bg-red-50 text-red-700 border-red-200';
      } else if (value >= 60 && value <= 80) {
        // Medium: yellow
        badgeClasses = 'bg-yellow-50 text-yellow-700 border-yellow-200';
      } else {
        // High performers: green
        badgeClasses = 'bg-green-50 text-green-700 border-green-200';
      }
      return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badgeClasses}`}>
          {value.toFixed(0)}%
        </span>
      );
    }

    // Handle missing rich metrics
    if (column.id !== 'text' && column.id !== 'id' && column.id !== 'category' &&
        column.id !== 'adId' && column.id !== 'adGroup' &&
        column.id !== 'impressions' && column.id !== 'opportunities' &&
        column.id !== 'efficiency' && column.id !== 'hasRichMetrics') {
      if (!asset.hasRichMetrics || value === null || value === undefined) {
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-gray-400 cursor-help">--</span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Rich metrics not available for this asset</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      }
    }

    // Format based on column type
    if (column.format && typeof value === 'number') {
      return formatMetricValue(value, column.format);
    }

    // Text truncation with tooltip for Asset Text column
    if (column.id === 'text' && typeof value === 'string' && value.length > 40) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="block truncate max-w-[280px] cursor-help">{value}</span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-sm">{value}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return value?.toString() || '--';
  }, []);

  const selectedCount = selectedIds.length;
  const hasRichMetrics = columns.length > 7; // More than base columns (7: adId, adGroup, category, text, imp, opp, efficiency)
  const allSelected = selectedCount === sortedAssets.length && sortedAssets.length > 0;
  const someSelected = selectedCount > 0 && selectedCount < sortedAssets.length;

  return (
    <div className="space-y-4">
      {/* Result count */}
      <p className="text-sm text-gray-600 px-1">
        {filteredData.length} {performerType} performer{filteredData.length !== 1 ? 's' : ''} found
      </p>

      {/* Category filter badge */}
      {filteredCategory && (
        <div className="flex items-center gap-2 px-1">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-sm">
            Category: {filteredCategory}
            <button
              onClick={() => onSelectionChange([])}
              className="hover:text-blue-900"
              aria-label="Clear category filter"
            >
              ✕
            </button>
          </span>
        </div>
      )}

      {/* Table */}
      <div className={`border border-gray-200 rounded-lg ${hasRichMetrics ? 'overflow-x-auto' : 'overflow-hidden'}`}>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-12 sticky left-0 bg-gray-50 z-20">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all assets"
                />
              </TableHead>
              {columns.map((column, index) => {
                // First 2 columns after checkbox are sticky
                const isSticky = index < 2 && hasRichMetrics;
                const stickyClasses = isSticky ? 'sticky bg-gray-50 z-20' : '';
                const leftOffset = index === 0 ? 'left-12' : index === 1 ? 'left-[182px]' : '';

                return (
                  <TableHead
                    key={column.id}
                    className={`${column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left'} ${stickyClasses} ${leftOffset}`}
                    style={{ width: column.width }}
                  >
                    <ColumnHeader
                      label={column.header}
                      tooltip={column.tooltip}
                      sortable={column.sortable}
                      sortDirection={sortColumn === column.id ? sortDirection : null}
                      isActive={sortColumn === column.id}
                      onSort={() => column.sortable && handleSort(column.id)}
                    />
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAssets.map((asset, index) => {
              const isSelected = selectedIds.includes(asset.id);
              return (
                <TableRow
                  key={asset.id}
                  className={`${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'}`}
                >
                  <TableCell className="sticky left-0 bg-inherit z-10">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleToggle(asset.id, index, false)}
                      onClick={(e: React.MouseEvent) => {
                        if (e.shiftKey) {
                          e.preventDefault();
                          handleToggle(asset.id, index, true);
                        }
                      }}
                      aria-label={`Select ${asset.text}`}
                    />
                  </TableCell>
                  {columns.map((column, colIndex) => {
                    // First 2 columns after checkbox are sticky
                    const isSticky = colIndex < 2 && hasRichMetrics;
                    const stickyClasses = isSticky ? 'sticky bg-inherit z-10' : '';
                    const leftOffset = colIndex === 0 ? 'left-12' : colIndex === 1 ? 'left-[182px]' : '';

                    return (
                      <TableCell
                        key={`${asset.id}-${column.id}`}
                        className={`${column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left'} ${stickyClasses} ${leftOffset}`}
                      >
                        {renderCellValue(asset, column)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedCount}
        onClear={handleClear}
        onNext={onNext}
      />
    </div>
  );
});

export default AssetViewTable;
