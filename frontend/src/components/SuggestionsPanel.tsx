import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import type { HeadlineData } from '@/types';

interface SuggestionsPanelProps {
  headlines: HeadlineData[];
  suggestions: Record<number, string>;
  loadingSuggestions: Record<number, boolean>;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
}

export default function SuggestionsPanel({
  headlines,
  suggestions,
  loadingSuggestions,
  onApply: _onApply,
  onCreateTest: _onCreateTest,
  onGenerateVariants: _onGenerateVariants,
  onDone,
}: SuggestionsPanelProps) {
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

    // Format currency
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

  // Generate placeholder adsAffected count (5-15 as per Dev Notes)
  const getAdsAffectedCount = (headlineId: number): number => {
    // Use headline ID as seed for consistent random number
    return 5 + (headlineId % 11);
  };

  // Column definitions - MUST match left panel + # Ads column
  const columns: Array<{
    key: keyof HeadlineData | 'campaign' | 'adsAffected';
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
    { key: 'adsAffected', label: '# Ads', align: 'right', width: '60px' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Table with integrated header - matches BalanceSheetTable pattern */}
      <div className="flex-1 border border-gray-200 rounded-lg flex flex-col overflow-hidden">
        {/* Header bar - integrated into table like BalanceSheetTable */}
        <div className="bg-white px-4 py-3 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-sm font-medium text-gray-900">
            AI Suggestions
          </h2>
        </div>

        {/* Scrollable table content - matches BalanceSheetTable pattern */}
        <div className="flex-1 overflow-auto relative [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400">
          <TooltipProvider>
            <Table className="w-full border-collapse" style={{ minWidth: '1400px' }}>
            <TableHeader>
              <TableRow className="bg-white border-b-2 border-gray-200">
                {/* Spacer column to align with left panel's checkbox column */}
                <TableHead
                  className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center sticky left-0 z-30 bg-white after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                  style={{ minWidth: '60px', width: '60px' }}
                >
                  {/* Empty spacer */}
                </TableHead>

                {columns.map((column, index) => (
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
                        ? 'sticky left-[60px] z-20 bg-white after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10'
                        : 'bg-white border-r border-gray-300'
                    }`}
                    style={
                      index === 0
                        ? { minWidth: '300px', width: '300px' }
                        : { width: column.width }
                    }
                  >
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {headlines.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + 1}
                    className="text-center py-8 text-gray-500"
                  >
                    No suggestions available
                  </TableCell>
                </TableRow>
              ) : (
                headlines.map((headline) => {
                  const suggestion = suggestions[headline.id];
                  const isLoading = loadingSuggestions[headline.id] || false;
                  const adsAffected = getAdsAffectedCount(headline.id);

                  return (
                    <TableRow
                      key={headline.id}
                      className="hover:bg-blue-100 group bg-blue-50 border-b border-gray-100 transition-colors"
                    >
                      {/* Spacer cell to align with left panel's checkbox column */}
                      <TableCell
                        className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 text-center sticky left-0 z-20 bg-blue-50 group-hover:bg-blue-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                        style={{ minWidth: '60px', width: '60px' }}
                      >
                        {/* Empty spacer */}
                      </TableCell>

                      {columns.map((column, _index) => {
                        // Handle special columns
                        if (column.key === 'text') {
                          return (
                            <TableCell
                              key={`${headline.id}-${String(column.key)}`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 sticky left-[60px] z-10 bg-blue-50 group-hover:bg-blue-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                              style={{ minWidth: '300px', width: '300px' }}
                            >
                              {isLoading ? (
                                <span className="text-gray-400">Loading...</span>
                              ) : suggestion ? (
                                <span className="text-blue-900 font-medium">{suggestion}</span>
                              ) : (
                                <span className="text-gray-400">No suggestion</span>
                              )}
                            </TableCell>
                          );
                        }

                        if (column.key === 'campaign') {
                          // Campaign field not in HeadlineData - use placeholder
                          return (
                            <TableCell
                              key={`${headline.id}-campaign`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300"
                              style={{ width: column.width }}
                            >
                              --
                            </TableCell>
                          );
                        }

                        if (column.key === 'adsAffected') {
                          return (
                            <TableCell
                              key={`${headline.id}-adsAffected`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-700 text-right bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300"
                              style={{ width: column.width }}
                            >
                              <Tooltip content={`This replacement aggregates data from ${adsAffected} ads`}>
                                <span className="cursor-help">{adsAffected}</span>
                              </Tooltip>
                            </TableCell>
                          );
                        }

                        // Regular data columns
                        const key = column.key as keyof HeadlineData;
                        return (
                          <TableCell
                            key={`${headline.id}-${String(column.key)}`}
                            className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300 ${
                              column.align === 'right'
                                ? 'text-right'
                                : column.align === 'center'
                                ? 'text-center'
                                : 'text-left'
                            }`}
                            style={{ width: column.width }}
                          >
                            {formatValue(headline[key], key)}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })
              )}
              </TableBody>
            </Table>
          </TooltipProvider>
        </div>
      </div>

      {/* Done button at bottom */}
      <div className="mt-4">
        <Button onClick={onDone} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
          Done
        </Button>
      </div>
    </div>
  );
}
