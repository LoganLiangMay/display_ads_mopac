import { useState, useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import type { HeadlineData } from '@/types';

type SortDirection = 'asc' | 'desc';

interface SelectedHeadlinesPanelProps {
  headlines: HeadlineData[];
  onBack: () => void;
  onSelectRow?: (selectedIds: Set<number>) => void;
  selectedRows?: Set<number>;
}

export default function SelectedHeadlinesPanel({
  headlines,
  onBack: _onBack,
  onSelectRow,
  selectedRows: externalSelectedRows,
}: SelectedHeadlinesPanelProps) {
  // Selection state (internal if not controlled by parent)
  const [internalSelectedRows, setInternalSelectedRows] = useState<Set<number>>(new Set());
  const selectedRows = externalSelectedRows ?? internalSelectedRows;

  // Sort state
  const [sortColumn, setSortColumn] = useState<keyof HeadlineData>('impressions');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Format helper function (adapted from BalanceSheetTable)
  const formatValue = (
    value: HeadlineData[keyof HeadlineData],
    column: keyof HeadlineData
  ): string => {
    if (value === null || value === undefined) return '--';

    // Format percentages
    if (column === 'ctr' || column === 'cvr') {
      return `${Number(value).toFixed(2)}%`;
    }

    // Format currency (HeadlineData uses 'spend' instead of 'cost')
    if (
      column === 'cpc' ||
      column === 'cpa' ||
      column === 'revenue' ||
      column === 'spend'
    ) {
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

  // SortIcon component (from BalanceSheetTable)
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
      <span className="ml-1 text-xs">{direction === 'asc' ? '▲' : '▼'}</span>
    );
  };

  // Sort handler
  const handleSort = (column: keyof HeadlineData) => {
    const newDirection: SortDirection =
      sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';

    setSortColumn(column);
    setSortDirection(newDirection);
  };

  // Sorted headlines
  const sortedHeadlines = useMemo(() => {
    return [...headlines].sort((a, b) => {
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
  }, [headlines, sortColumn, sortDirection]);

  // Calculate totals for summary row
  const totals = useMemo(() => {
    return headlines.reduce(
      (acc, headline) => ({
        impressions: acc.impressions + (headline.impressions || 0),
        clicks: acc.clicks + (headline.clicks || 0),
        conversions: acc.conversions + (headline.conversions || 0),
        spend: acc.spend + (headline.spend || 0),
        revenue: acc.revenue + (headline.revenue || 0),
      }),
      { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 }
    );
  }, [headlines]);

  // Calculate derived metrics for summary row
  const summaryMetrics = useMemo(() => {
    const ctr = totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
    const cvr = totals.clicks > 0 ? (totals.conversions / totals.clicks) * 100 : 0;
    const cpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0;
    const cpa = totals.conversions > 0 ? totals.spend / totals.conversions : 0;
    const roas = totals.spend > 0 ? totals.revenue / totals.spend : 0;

    return { ctr, cvr, cpc, cpa, roas };
  }, [totals]);

  // Selection handlers
  const handleSelectRow = (assetId: number) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(assetId)) {
      newSelected.delete(assetId);
    } else {
      newSelected.add(assetId);
    }

    if (!externalSelectedRows) {
      setInternalSelectedRows(newSelected);
    }
    if (onSelectRow) {
      onSelectRow(newSelected);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    const newSelected = checked
      ? new Set(headlines.map((h) => h.id))
      : new Set<number>();

    if (!externalSelectedRows) {
      setInternalSelectedRows(newSelected);
    }
    if (onSelectRow) {
      onSelectRow(newSelected);
    }
  };

  // Column definitions - MUST match right panel structure (minus # Ads)
  const columns: Array<{
    key: keyof HeadlineData | 'campaign';
    label: string;
    align?: 'left' | 'right' | 'center';
    width?: string;
  }> = [
    { key: 'text', label: 'Asset Text', align: 'left', width: '250px' },
    { key: 'campaign', label: 'Campaign', align: 'left', width: '120px' },
    { key: 'adGroup', label: 'Ad Group', align: 'left', width: '120px' },
    { key: 'adId', label: 'Ad ID', align: 'left', width: '80px' },
    { key: 'impressions', label: 'Impressions', align: 'right', width: '80px' },
    { key: 'clicks', label: 'Clicks', align: 'right', width: '70px' },
    { key: 'ctr', label: 'CTR', align: 'right', width: '70px' },
    { key: 'conversions', label: 'Conversions', align: 'right', width: '80px' },
    { key: 'cvr', label: 'CVR', align: 'right', width: '70px' },
    { key: 'spend', label: 'Cost', align: 'right', width: '80px' },
    { key: 'revenue', label: 'Revenue', align: 'right', width: '80px' },
    { key: 'roas', label: 'ROAS', align: 'right', width: '70px' },
  ];

  return (
    <div className="pl-6 pb-6">
      <Table className="w-full border-collapse" style={{ minWidth: '1400px' }}>
            <TableHeader>
              <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
                {/* Checkbox column - sticky */}
                <TableHead
                  className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center sticky left-0 z-50 bg-white after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                  style={{ minWidth: '60px', width: '60px' }}
                >
                  <div className="flex items-center justify-center">
                    <Checkbox
                      checked={
                        headlines.length > 0 &&
                        selectedRows.size === headlines.length
                      }
                      indeterminate={
                        selectedRows.size > 0 &&
                        selectedRows.size < headlines.length
                      }
                      onCheckedChange={handleSelectAll}
                      aria-label="Select all"
                    />
                  </div>
                </TableHead>

                {/* Data columns */}
                {columns.map((column, index) => {
                  const isSortable = column.key !== 'campaign';
                  return (
                    <TableHead
                      key={String(column.key)}
                      className={`whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 ${
                        column.align === 'right'
                          ? 'text-right'
                          : column.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${
                        index === 0
                          ? 'sticky left-[60px] z-40 bg-white after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10'
                          : 'bg-white border-r border-gray-300'
                      } ${
                        isSortable ? 'cursor-pointer hover:bg-gray-50' : ''
                      }`}
                      style={
                        index === 0
                          ? { minWidth: '300px', width: '300px' }
                          : { width: column.width }
                      }
                      onClick={isSortable ? () => handleSort(column.key as keyof HeadlineData) : undefined}
                    >
                      <div className={`flex items-center gap-1 ${
                        column.align === 'right' ? 'justify-end' :
                        column.align === 'center' ? 'justify-center' :
                        'justify-start'
                      }`}>
                        <span>{column.label}</span>
                        {isSortable && (
                          <SortIcon
                            active={sortColumn === column.key}
                            direction={sortDirection}
                          />
                        )}
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>

          <TableBody>
            {sortedHeadlines.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="text-center py-8 text-gray-500"
                >
                  No headlines selected
                </TableCell>
              </TableRow>
            ) : (
              <>
                {/* Summary Row - Google Ads style */}
                <TableRow className="bg-[#f8f9fa] border-b border-gray-200 font-medium">
                  {/* Empty checkbox cell */}
                  <TableCell
                    className="whitespace-nowrap px-4 py-3 text-sm sticky left-0 z-20 bg-[#f8f9fa] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                    style={{ minWidth: '60px', width: '60px' }}
                  />

                  {columns.map((column, index) => {
                    const key = column.key as keyof HeadlineData;

                    // For the first column (Asset Text), show "Total: Selected"
                    if (index === 0) {
                      return (
                        <TableCell
                          key={`summary-${String(column.key)}`}
                          className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 font-semibold sticky left-[60px] z-10 bg-[#f8f9fa] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                          style={{ minWidth: '300px', width: '300px' }}
                        >
                          Total: Selected
                        </TableCell>
                      );
                    }

                    // For non-numeric columns (campaign, adGroup, adId), show empty
                    if (column.key === 'campaign' || key === 'adGroup' || key === 'adId') {
                      return (
                        <TableCell
                          key={`summary-${String(column.key)}`}
                          className="whitespace-nowrap px-4 py-3 text-sm bg-[#f8f9fa] border-r border-gray-300"
                          style={{ width: column.width }}
                        />
                      );
                    }

                    // For numeric columns, show totals or calculated metrics
                    let value: string | number = '--';
                    if (key === 'impressions') value = totals.impressions.toLocaleString();
                    else if (key === 'clicks') value = totals.clicks.toLocaleString();
                    else if (key === 'ctr') value = `${summaryMetrics.ctr.toFixed(2)}%`;
                    else if (key === 'conversions') value = totals.conversions.toLocaleString();
                    else if (key === 'cvr') value = `${summaryMetrics.cvr.toFixed(2)}%`;
                    else if (key === 'cpc') value = `$${summaryMetrics.cpc.toFixed(2)}`;
                    else if (key === 'cpa') value = `$${summaryMetrics.cpa.toFixed(2)}`;
                    else if (key === 'spend') value = `$${totals.spend.toFixed(2)}`;
                    else if (key === 'revenue') value = `$${totals.revenue.toFixed(2)}`;
                    else if (key === 'roas') value = summaryMetrics.roas.toFixed(2);

                    return (
                      <TableCell
                        key={`summary-${String(column.key)}`}
                        className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-[#f8f9fa] border-r border-gray-300 ${
                          column.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                        style={{ width: column.width }}
                      >
                        {value}
                      </TableCell>
                    );
                  })}
                </TableRow>

                {/* Regular data rows */}
                {sortedHeadlines.map((headline) => (
                <TableRow
                  key={headline.id}
                  className="hover:bg-gray-50 group bg-white border-b border-gray-100 transition-colors"
                >
                  {/* Checkbox cell - sticky */}
                  <TableCell
                    className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 text-center sticky left-0 z-20 bg-white group-hover:bg-gray-50 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                    style={{ minWidth: '60px', width: '60px' }}
                  >
                    <div className="flex items-center justify-center">
                      <Checkbox
                        checked={selectedRows.has(headline.id)}
                        onCheckedChange={() => handleSelectRow(headline.id)}
                        aria-label={`Select headline ${headline.id}`}
                      />
                    </div>
                  </TableCell>

                  {/* Data cells */}
                  {columns.map((column, index) => {
                    // Regular data columns (campaign now included in HeadlineData)
                    const key = column.key as keyof HeadlineData;
                    return (
                      <TableCell
                        key={`${headline.id}-${String(column.key)}`}
                        className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 ${
                          column.align === 'right'
                            ? 'text-right'
                            : column.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                        } ${
                          index === 0
                            ? 'sticky left-[60px] z-10 bg-white group-hover:bg-gray-50 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10'
                            : 'bg-white group-hover:bg-gray-50 border-r border-gray-300'
                        }`}
                        style={
                          index === 0
                            ? { minWidth: '300px', width: '300px' }
                            : { width: column.width }
                        }
                      >
                        {formatValue(headline[key], key)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
              }
              </>
            )}
          </TableBody>
      </Table>
    </div>
  );
}
