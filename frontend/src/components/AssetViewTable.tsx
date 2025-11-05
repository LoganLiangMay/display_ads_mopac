import React, { useMemo, useState, useCallback } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { ColumnHeader } from './ColumnHeader';
import { getVisibleColumns } from '../utils/tableColumns';
import { sortAssets, toggleSortDirection, type SortDirection } from '../utils/sortAssets';
import { formatMetricValue } from '../utils/formatMetrics';
import { Tooltip } from './ui/tooltip';
import { headlinesToAssets } from '../utils/dataTransformations';
import type { HeadlineData, Asset } from '../types';

interface AssetViewTableProps {
  data: HeadlineData[];
  selectedIds: string[];
  filteredCategory: string | null;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
  performerType: 'low' | 'high';
}

const AssetViewTable = React.memo(function AssetViewTable({
  data,
  selectedIds,
  filteredCategory,
  onSelectionChange,
  onNext,
  performerType,
}: AssetViewTableProps) {
  const [sortColumn, setSortColumn] = useState<string>('efficiency');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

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

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const handleSort = useCallback((columnId: string) => {
    const newDirection = sortColumn === columnId
      ? toggleSortDirection(sortDirection)
      : 'desc';
    setSortColumn(columnId);
    setSortDirection(newDirection);
  }, [sortColumn, sortDirection]);

  const renderCellValue = useCallback((asset: Asset, column: any) => {
    const value = asset[column.accessor as keyof Asset];

    // Handle missing rich metrics
    if (column.id !== 'text' && column.id !== 'id' && column.id !== 'category' &&
        column.id !== 'impressions' && column.id !== 'opportunities' &&
        column.id !== 'efficiency' && column.id !== 'hasRichMetrics') {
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

    // Efficiency badge
    if (column.id === 'efficiency' && typeof value === 'number') {
      const efficiencyColorClass = performerType === 'low' ? 'text-red-600' : 'text-green-600';
      return <span className={`font-medium ${efficiencyColorClass}`}>{value.toFixed(0)}%</span>;
    }

    // Text truncation
    if (column.id === 'text' && typeof value === 'string' && value.length > 50) {
      return (
        <Tooltip content={value}>
          <span className="block truncate max-w-md">{value}</span>
        </Tooltip>
      );
    }

    return value?.toString() || '--';
  }, [performerType]);

  const selectedCount = selectedIds.length;
  const hasRichMetrics = columns.length > 4;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 px-1">
        {filteredData.length} {performerType} performers found (Efficiency {performerType === 'low' ? '<' : '>'} {performerType === 'low' ? '60' : '80'}%, Opportunities ≥ 1000)
      </p>

      <div className={`border border-gray-200 rounded-lg ${hasRichMetrics ? 'overflow-x-auto' : 'overflow-hidden'}`}>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-12 sticky left-0 bg-gray-50 z-20"></TableHead>
              {columns.map((column, index) => {
                // First 2 columns after checkbox are sticky
                const isSticky = index < 2 && hasRichMetrics;
                const stickyClasses = isSticky ? 'sticky bg-gray-50 z-20' : '';
                const leftOffset = index === 0 ? 'left-12' : index === 1 ? 'left-[332px]' : '';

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
            {sortedAssets.map((asset) => (
              <TableRow
                key={asset.id}
                className={selectedIds.includes(asset.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}
              >
                <TableCell className="sticky left-0 bg-inherit z-10">
                  <Checkbox
                    checked={selectedIds.includes(asset.id)}
                    onCheckedChange={() => handleToggle(asset.id)}
                    aria-label={`Select ${asset.text}`}
                  />
                </TableCell>
                {columns.map((column, index) => {
                  // First 2 columns after checkbox are sticky
                  const isSticky = index < 2 && hasRichMetrics;
                  const stickyClasses = isSticky ? 'sticky bg-inherit z-10' : '';
                  const leftOffset = index === 0 ? 'left-12' : index === 1 ? 'left-[332px]' : '';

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
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between pt-4 px-1">
        <p className="text-sm text-gray-700 font-medium">
          {selectedCount} headline{selectedCount !== 1 ? 's' : ''} selected
        </p>
        <Button onClick={onNext} disabled={selectedCount === 0} size="default">
          Next
        </Button>
      </div>
    </div>
  );
});

export default AssetViewTable;
