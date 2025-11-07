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

  const formatValue = (value: Asset[keyof Asset], column: keyof Asset): string => {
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
      return null;
    }
    return <span className="ml-1 text-xs">{direction === 'asc' ? '(asc)' : '(desc)'}</span>;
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
    <div className="w-full border border-gray-200 rounded-lg flex flex-col" style={{ height: 'calc(100vh - 280px)' }}>
      <div className="flex-1 overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-500">
        <div className="h-full overflow-y-scroll [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-500" style={{ minWidth: '1600px' }}>
          <Table className="w-full table-fixed" style={{ minWidth: '1600px' }}>
        <TableHeader>
          <TableRow className="bg-white border-b-2 border-gray-200">
            {columns.map((column, index) => (
              <TableHead
                key={String(column.key)}
                className={`cursor-pointer hover:bg-gray-200/50 whitespace-nowrap px-6 py-3 text-xs font-medium text-gray-700 ${
                  column.align === 'right' ? 'text-right' : 'text-left'
                } ${
                  index === 0
                    ? 'sticky left-0 z-20 bg-white border-r-2 border-gray-300'
                    : index > 0
                    ? 'bg-white border-r border-gray-200'
                    : 'bg-white'
                }`}
                style={index === 0 ? { width: '300px' } : { width: '160px' }}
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
              <TableRow key={asset.id} className="hover:bg-[#EEEEEE] group bg-white border-b border-gray-100">
                {columns.map((column, index) => (
                  <TableCell
                    key={`${asset.id}-${String(column.key)}`}
                    className={`whitespace-nowrap px-6 py-4 text-sm text-gray-900 ${
                      column.align === 'right' ? 'text-right' : 'text-left'
                    } ${
                      index === 0
                        ? 'sticky left-0 z-10 bg-white group-hover:bg-[#EEEEEE] border-r-2 border-gray-300'
                        : index > 0
                        ? 'bg-white group-hover:bg-[#EEEEEE] border-r border-gray-200'
                        : 'bg-white group-hover:bg-[#EEEEEE]'
                    }`}
                    style={index === 0 ? { width: '300px' } : { width: '160px' }}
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
      </div>
    </div>
  );
}
