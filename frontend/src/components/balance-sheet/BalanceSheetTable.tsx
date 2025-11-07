import { useState, useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import type { Asset } from '@/types';

type SortDirection = 'asc' | 'desc';

interface BalanceSheetTableProps {
  assets: Asset[];
  onSort?: (column: keyof Asset, direction: SortDirection) => void;
  currentSortColumn?: keyof Asset;
  currentSortDirection?: SortDirection;
}

export function BalanceSheetTable({
  assets,
  onSort,
  currentSortColumn = 'impressions',
  currentSortDirection = 'desc',
}: BalanceSheetTableProps) {
  const [sortColumn, setSortColumn] = useState<keyof Asset>(currentSortColumn);
  const [sortDirection, setSortDirection] = useState<SortDirection>(currentSortDirection);

  // Sort assets based on current sort column and direction
  const sortedAssets = useMemo(() => {
    const sorted = [...assets].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return sorted;
  }, [assets, sortColumn, sortDirection]);

  const handleSort = (column: keyof Asset) => {
    const newDirection: SortDirection =
      sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';

    setSortColumn(column);
    setSortDirection(newDirection);

    if (onSort) {
      onSort(column, newDirection);
    }
  };

  const formatValue = (value: any, column: keyof Asset): string => {
    if (value === null || value === undefined) return '--';

    // Format percentages
    if (column === 'ctr' || column === 'cvr') {
      return `${Number(value).toFixed(2)}%`;
    }

    // Format currency
    if (column === 'cpc' || column === 'cpa' || column === 'revenue' || column === 'spend') {
      return `$${Number(value).toFixed(2)}`;
    }

    // Format ROAS
    if (column === 'roas') {
      return Number(value).toFixed(2);
    }

    // Format numbers
    if (typeof value === 'number') {
      return value.toLocaleString();
    }

    return String(value);
  };

  const SortIcon = ({ active, direction }: { active: boolean; direction: SortDirection }) => {
    if (!active) {
      return <span className="ml-1 text-gray-400">↕</span>;
    }
    return <span className="ml-1">{direction === 'asc' ? '↑' : '↓'}</span>;
  };

  const columns: Array<{ key: keyof Asset; label: string; align?: 'left' | 'right' }> = [
    { key: 'text', label: 'Asset Text', align: 'left' },
    { key: 'impressions', label: 'Impressions', align: 'right' },
    { key: 'clicks', label: 'Clicks', align: 'right' },
    { key: 'ctr', label: 'CTR', align: 'right' },
    { key: 'conversions', label: 'Conversions', align: 'right' },
    { key: 'cvr', label: 'CVR', align: 'right' },
    { key: 'cpc', label: 'CPC', align: 'right' },
    { key: 'cpa', label: 'CPA', align: 'right' },
    { key: 'revenue', label: 'Revenue', align: 'right' },
    { key: 'spend', label: 'Cost', align: 'right' },
    { key: 'roas', label: 'ROAS', align: 'right' },
    { key: 'adGroup', label: 'Ad Group', align: 'left' },
    { key: 'adId', label: 'Ad ID', align: 'left' },
  ];

  return (
    <div className="w-full overflow-x-auto border border-gray-200 rounded-lg">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            {columns.map((column) => (
              <TableHead
                key={String(column.key)}
                className={`cursor-pointer hover:bg-gray-100 ${
                  column.align === 'right' ? 'text-right' : 'text-left'
                }`}
                onClick={() => handleSort(column.key)}
              >
                <div className="flex items-center justify-between">
                  <span>{column.label}</span>
                  <SortIcon
                    active={sortColumn === column.key}
                    direction={sortDirection}
                  />
                </div>
              </TableHead>
            ))}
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
              <TableRow key={asset.id} className="hover:bg-gray-50">
                {columns.map((column) => (
                  <TableCell
                    key={`${asset.id}-${String(column.key)}`}
                    className={column.align === 'right' ? 'text-right' : 'text-left'}
                  >
                    {formatValue(asset[column.key], column.key)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
