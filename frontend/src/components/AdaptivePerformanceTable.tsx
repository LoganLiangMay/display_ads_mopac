/**
 * Adaptive Performance Table Component
 * Dynamically shows base or expanded columns based on rich metrics availability
 * Story 3.5.6: Adaptive Table Column Rendering
 */

import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { ColumnHeader } from './ColumnHeader';
import { getVisibleColumns } from '../utils/tableColumns';
import { sortAssets, toggleSortDirection, type SortDirection } from '../utils/sortAssets';
import { formatMetricValue } from '../utils/formatMetrics';
import { Tooltip } from './ui/tooltip';
import type { Asset } from '../types';
import type { ColumnConfig } from '../utils/tableColumns';

interface AdaptivePerformanceTableProps {
  assets: Asset[];
  onSort?: (column: string, direction: SortDirection) => void;
  currentSortColumn?: string;
  currentSortDirection?: SortDirection;
  customColumns?: ColumnConfig[]; // Optional custom columns for category view
  onRowClick?: (asset: Asset) => void; // Optional row click handler
}

function AdaptivePerformanceTableComponent({
  assets,
  onSort,
  currentSortColumn,
  currentSortDirection,
  customColumns,
  onRowClick
}: AdaptivePerformanceTableProps) {
  const [sortColumn, setSortColumn] = useState<string>(currentSortColumn || 'efficiency');
  const [sortDirection, setSortDirection] = useState<SortDirection>(currentSortDirection || 'desc');
  const [hasOverflow, setHasOverflow] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Memoize column configuration (use custom columns if provided, otherwise determine from assets)
  const columns = useMemo(() => customColumns || getVisibleColumns(assets), [customColumns, assets]);

  // Check if we have rich metrics columns (base columns: 7, with rich metrics: 16)
  const hasRichMetrics = columns.length > 7;

  // Memoize sorted asset data
  const sortedAssets = useMemo(() => {
    return sortAssets(assets, sortColumn as keyof Asset, sortDirection);
  }, [assets, sortColumn, sortDirection]);

  // Handle sort click with useCallback
  const handleSort = useCallback((columnId: string) => {
    const newDirection = sortColumn === columnId
      ? toggleSortDirection(sortDirection)
      : 'desc';

    setSortColumn(columnId);
    setSortDirection(newDirection);

    // Call parent handler if provided
    if (onSort) {
      onSort(columnId, newDirection);
    }
  }, [sortColumn, sortDirection, onSort]);

  // Check for horizontal overflow
  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current) {
        const hasHorizontalOverflow =
          containerRef.current.scrollWidth > containerRef.current.clientWidth;
        setHasOverflow(hasHorizontalOverflow);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [columns]);

  // Render cell value based on column configuration
  const renderCellValue = useCallback((asset: Asset, column: ColumnConfig) => {
    const value = asset[column.accessor as keyof Asset];

    // Handle category column with rich metrics indicator (Story 3.5.7)
    if (column.id === 'category' && typeof value === 'string') {
      const assetWithCount = asset as Asset & { assetCount?: number; richMetricsCount?: number };
      const categoryValue = value;

      // Check if we should show rich metrics indicator
      // Show when: richMetricsCount > 0 AND richMetricsCount < assetCount
      if (assetWithCount.assetCount && assetWithCount.richMetricsCount !== undefined) {
        const showIndicator = assetWithCount.richMetricsCount > 0 &&
                             assetWithCount.richMetricsCount < assetWithCount.assetCount;

        if (showIndicator) {
          return (
            <div className="flex flex-col gap-0.5">
              <span className="font-medium">{categoryValue}</span>
              <span className="text-xs text-gray-500">
                {assetWithCount.richMetricsCount}/{assetWithCount.assetCount} with full metrics
              </span>
            </div>
          );
        }
      }

      return <span className="font-medium">{categoryValue}</span>;
    }

    // Handle # Assets column (custom field for category view)
    if (column.id === 'assetCount') {
      const assetWithCount = asset as Asset & { assetCount?: number };
      return assetWithCount.assetCount?.toString() || '0';
    }

    // Handle missing rich metrics (show "--")
    if (column.id !== 'text' && column.id !== 'id' && column.id !== 'category' &&
        column.id !== 'impressions' && column.id !== 'opportunities' &&
        column.id !== 'efficiency' && column.id !== 'hasRichMetrics' &&
        column.id !== 'assetCount') {
      // This is a rich metric column
      if (!asset.hasRichMetrics || value === null || value === undefined) {
        return (
          <Tooltip content="Rich metrics not available for this asset">
            <span className="text-gray-400">--</span>
          </Tooltip>
        );
      }
    }

    // Format based on column type
    if (column.format && typeof value === 'number') {
      return formatMetricValue(value, column.format);
    }

    // Efficiency badge rendering
    if (column.id === 'efficiency' && typeof value === 'number') {
      const efficiencyValue = value;
      const badgeColor = efficiencyValue >= 75 ? 'bg-green-100 text-green-800' :
                         efficiencyValue >= 50 ? 'bg-yellow-100 text-yellow-800' :
                         'bg-red-100 text-red-800';

      return (
        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${badgeColor}`}>
          {efficiencyValue.toFixed(0)}%
        </span>
      );
    }

    // Text truncation for asset text
    if (column.id === 'text' && typeof value === 'string') {
      const textValue = value;
      if (textValue.length > 50) {
        return (
          <Tooltip content={textValue}>
            <span className="cursor-help">{textValue}</span>
          </Tooltip>
        );
      }
    }

    return value?.toString() || '--';
  }, []);

  // Get alignment class based on column config
  const getAlignmentClass = (align?: string) => {
    switch (align) {
      case 'right':
        return 'text-right';
      case 'center':
        return 'text-center';
      case 'left':
      default:
        return 'text-left';
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${hasRichMetrics ? 'overflow-x-auto' : ''} ${hasOverflow ? 'has-overflow' : ''}`}
    >
      {/* Overflow shadow indicator */}
      {hasOverflow && (
        <div
          className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-gray-200/50 to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />
      )}

      <Table className="w-full border-collapse">
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => {
              // Only first column (Asset Text) is sticky
              const isSticky = index === 0;
              const stickyClasses = isSticky && hasRichMetrics
                ? 'sticky left-0 bg-white z-20'
                : '';

              return (
                <TableHead
                  key={column.id}
                  className={`${getAlignmentClass(column.align)} ${stickyClasses}`}
                  style={{ width: column.width, minWidth: column.width }}
                >
                  <div className="truncate">
                    <ColumnHeader
                      label={column.header}
                      tooltip={column.tooltip}
                      sortable={column.sortable}
                      sortDirection={sortColumn === column.id ? sortDirection : null}
                      isActive={sortColumn === column.id}
                      onSort={() => column.sortable && handleSort(column.id)}
                    />
                  </div>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedAssets.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center py-8 text-gray-500">
                No assets found
              </TableCell>
            </TableRow>
          ) : (
            sortedAssets.map((asset) => (
              <TableRow
                key={asset.id}
                onClick={() => onRowClick?.(asset)}
                className={onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''}
              >
                {columns.map((column, index) => {
                  // Only first column (Asset Text) is sticky
                  const isSticky = index === 0;
                  const stickyClasses = isSticky && hasRichMetrics
                    ? 'sticky left-0 bg-white z-10'
                    : '';

                  return (
                    <TableCell
                      key={`${asset.id}-${column.id}`}
                      className={`${getAlignmentClass(column.align)} ${stickyClasses}`}
                      style={{ width: column.width, minWidth: column.width }}
                    >
                      <div className="truncate">
                        {renderCellValue(asset, column)}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Rich metrics indicator */}
      {hasRichMetrics && (
        <div className="mt-2 text-xs text-gray-500">
          Showing {sortedAssets.filter(a => a.hasRichMetrics).length} of {sortedAssets.length} assets with full metrics
        </div>
      )}
    </div>
  );
}

// Export memoized component for performance
export const AdaptivePerformanceTable = React.memo(AdaptivePerformanceTableComponent);
