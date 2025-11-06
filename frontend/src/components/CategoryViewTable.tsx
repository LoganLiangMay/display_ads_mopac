/**
 * Category View Table Component
 * Displays aggregated performance metrics by category
 * Story 3.5.7: Category Aggregation View
 * Story 3.5.8: Expandable Category Drill-Down
 * Story 3.6.3: Added expand/collapse functionality
 */

import React, { useMemo, useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { ExpandIcon } from './ExpandIcon';
import { ExpandedCategoryView } from './ExpandedCategoryView';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { ColumnHeader } from './ColumnHeader';
import { aggregateByCategory } from '../utils/categoryAggregation';
import { getCategoryViewColumns } from '../utils/tableColumns';
import { formatMetricValue } from '../utils/formatMetrics';
import { sortAssets, type SortDirection } from '../utils/sortAssets';
import EmptyFilterState from './EmptyFilterState';
import type { Asset } from '../types';

interface CategoryViewTableProps {
  assets: Asset[];
  onCategoryClick: (category: string) => void;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
}

export default function CategoryViewTable({
  assets,
  onCategoryClick,
  sortColumn = 'assetCount',
  sortDirection = 'desc',
  onSort
}: CategoryViewTableProps) {
  // Access expand/collapse state from context
  const { state, actions } = useAppContext();
  const expandedCategories = state.expandedCategories;

  // Aggregate assets by category
  const aggregatedCategories = useMemo(() => aggregateByCategory(assets), [assets]);

  // Check if any category has rich metrics
  const hasRichMetrics = useMemo(
    () => aggregatedCategories.some(cat => cat.richMetricsCount > 0),
    [aggregatedCategories]
  );

  // Get column configuration
  const columns = useMemo(() => getCategoryViewColumns(hasRichMetrics), [hasRichMetrics]);

  // Transform and sort category rows
  const categoryRows = useMemo(() => {
    const rows = aggregatedCategories.map((cat) => ({
      id: cat.category,
      text: cat.category,
      category: cat.category,
      assetCount: cat.assetCount,
      richMetricsCount: cat.richMetricsCount,
      impressions: cat.impressions,
      opportunities: cat.opportunities,
      efficiency: cat.efficiency,
      hasRichMetrics: cat.richMetricsCount > 0,
      clicks: cat.clicks,
      conversions: cat.conversions,
      ctr: cat.ctr,
      cvr: cat.cvr,
      cpc: cat.cpc,
      cpa: cat.cpa,
      revenue: cat.revenue,
      spend: cat.spend,
      roas: cat.roas
    } as Asset & { assetCount: number; richMetricsCount: number }));

    return sortAssets(rows, sortColumn as keyof Asset, sortDirection as SortDirection);
  }, [aggregatedCategories, sortColumn, sortDirection]);

  // Handle expansion toggle
  const handleToggleExpansion = useCallback((category: string) => {
    actions.toggleCategoryExpansion(category);
  }, [actions]);

  // Handle category row click (filter Asset View)
  const handleCategoryClick = useCallback((category: string) => {
    onCategoryClick(category);
  }, [onCategoryClick]);

  // Handle sort
  const handleSort = useCallback((column: string) => {
    if (onSort) {
      onSort(column);
    }
  }, [onSort]);

  // Check if category is expanded
  const isCategoryExpanded = useCallback((category: string) => {
    return expandedCategories.includes(category);
  }, [expandedCategories]);

  // Handle empty state
  if (aggregatedCategories.length === 0) {
    return (
      <EmptyFilterState
        message="No categories match your filters"
        onClearFilters={() => {}}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg overflow-x-auto border border-[#dadce0]">
        <Table>
          <TableHeader>
            <TableRow className="bg-white border-b border-[#dadce0]">
              {/* Expand icon column - sticky */}
              <TableHead className="sticky left-0 z-20 bg-white w-12"></TableHead>

              {columns.map((column, index) => {
                // First column (Category) is sticky
                const isSticky = index === 0;
                const stickyClasses = isSticky ? 'sticky left-12 z-20 bg-white' : '';

                return (
                  <TableHead
                    key={column.id}
                    className={`${stickyClasses} bg-white`}
                    style={{ width: column.width, minWidth: column.width }}
                  >
                    <div className="truncate">
                      <ColumnHeader
                        label={column.header}
                        tooltip={column.tooltip}
                        sortable={column.sortable}
                        sortDirection={sortColumn === column.id ? sortDirection : null}
                        isActive={sortColumn === column.id}
                        onSort={() => handleSort(column.id)}
                      />
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody>
            {categoryRows.map((row) => {
              const isExpanded = isCategoryExpanded(row.category);

              return (
                <React.Fragment key={row.id}>
                  {/* Category row */}
                  <TableRow
                    className="hover:bg-[#f8f9fa] cursor-pointer border-b border-[#dadce0] transition-colors"
                  >
                    {/* Expand icon - sticky */}
                    <TableCell className="sticky left-0 z-10 bg-inherit w-12 px-2 py-4">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleExpansion(row.category);
                        }}
                        className="cursor-pointer"
                      >
                        <ExpandIcon
                          isExpanded={isExpanded}
                          onClick={() => {}}
                        />
                      </div>
                    </TableCell>

                    {/* Category data cells */}
                    {columns.map((column, colIndex) => {
                      const value = row[column.accessor as keyof typeof row];
                      const alignClass = column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left';
                      // First column (Category) is sticky
                      const isSticky = colIndex === 0;
                      const stickyClasses = isSticky ? 'sticky left-12 z-10 bg-inherit' : '';

                      return (
                        <TableCell
                          key={column.id}
                          className={`${stickyClasses} ${alignClass} py-4`}
                          style={{ width: column.width, minWidth: column.width }}
                          onClick={() => handleCategoryClick(row.category)}
                        >
                          <div className="truncate">
                            {column.id === 'category' ? (
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-[#202124] truncate">{row.category}</span>
                                {(row as Asset & { richMetricsCount?: number; assetCount?: number }).richMetricsCount &&
                                 (row as Asset & { richMetricsCount?: number; assetCount?: number }).assetCount &&
                                 (row as Asset & { richMetricsCount?: number; assetCount?: number }).richMetricsCount! > 0 &&
                                 (row as Asset & { richMetricsCount?: number; assetCount?: number }).richMetricsCount! < (row as Asset & { richMetricsCount?: number; assetCount?: number }).assetCount! && (
                                  <span className="text-xs text-[#5f6368] truncate">
                                    {(row as Asset & { richMetricsCount?: number; assetCount?: number }).richMetricsCount}/{(row as Asset & { richMetricsCount?: number; assetCount?: number }).assetCount} with full metrics
                                  </span>
                                )}
                              </div>
                            ) : (
                              formatMetricValue(value as number | null | undefined, column.format)
                            )}
                          </div>
                        </TableCell>
                      );
                    })}
                  </TableRow>

                  {/* Expanded category view */}
                  {isExpanded && (
                    <TableRow className="bg-[#f8f9fa]">
                      <TableCell colSpan={columns.length + 1} className="p-4 border-b border-[#dadce0]">
                        <ExpandedCategoryView
                          category={row.category}
                          assets={assets}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-[#5f6368] flex items-start gap-2 px-1">
        <span className="text-base">💡</span>
        <span>Click a category row to filter Asset View, or click the arrow to expand and see individual assets</span>
      </p>
    </div>
  );
}
