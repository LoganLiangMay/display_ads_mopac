import { useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import type { HeadlineData, SuggestionData } from '@/types';

interface SuggestionsPanelProps {
  headlines: HeadlineData[];
  suggestions: Record<number, SuggestionData>;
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
  onDone: _onDone,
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

  // Calculate totals for summary row (using suggestion metrics)
  const totals = useMemo(() => {
    return headlines.reduce(
      (acc, headline) => {
        const suggestionData = suggestions[headline.id];
        const suggestionMetrics = suggestionData?.metrics;

        // Use suggestion metrics if available, otherwise use headline metrics
        const metrics = suggestionMetrics || headline;

        return {
          impressions: acc.impressions + (metrics.impressions || 0),
          clicks: acc.clicks + (metrics.clicks || 0),
          conversions: acc.conversions + (metrics.conversions || 0),
          spend: acc.spend + (headline.spend || 0), // Always use original spend
          revenue: acc.revenue + (metrics.revenue || 0),
          adsAffected: acc.adsAffected + getAdsAffectedCount(headline.id),
        };
      },
      { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0, adsAffected: 0 }
    );
  }, [headlines, suggestions]);

  // Calculate derived metrics for summary row
  const summaryMetrics = useMemo(() => {
    const ctr = totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
    const cvr = totals.clicks > 0 ? (totals.conversions / totals.clicks) * 100 : 0;
    const roas = totals.spend > 0 ? totals.revenue / totals.spend : 0;

    return { ctr, cvr, roas };
  }, [totals]);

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
    <div className="pr-6 pb-6">
      <TooltipProvider>
        <Table className="w-full border-collapse" style={{ minWidth: '1400px' }}>
            <TableHeader>
              <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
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
                        ? 'sticky left-0 z-40 bg-white after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10'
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
                    colSpan={columns.length}
                    className="text-center py-8 text-gray-500"
                  >
                    No suggestions available
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {/* Summary Row - Google Ads style */}
                  <TableRow className="bg-[#f8f9fa] border-b border-gray-200 font-medium">
                    {columns.map((column, index) => {
                      const key = column.key as keyof HeadlineData;

                      // For the first column (Asset Text), show "Total: Suggested"
                      if (index === 0) {
                        return (
                          <TableCell
                            key={`summary-${String(column.key)}`}
                            className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 font-semibold sticky left-0 z-10 bg-[#f8f9fa] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                            style={{ minWidth: '300px', width: '300px' }}
                          >
                            Total: Suggested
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
                      else if (key === 'spend') value = `$${totals.spend.toFixed(2)}`;
                      else if (key === 'revenue') value = `$${totals.revenue.toFixed(2)}`;
                      else if (key === 'roas') value = summaryMetrics.roas.toFixed(2);
                      else if (column.key === 'adsAffected') value = totals.adsAffected.toLocaleString();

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
                  {headlines.map((headline) => {
                  const suggestionData = suggestions[headline.id];
                  const isLoading = loadingSuggestions[headline.id] || false;
                  const adsAffected = getAdsAffectedCount(headline.id);

                  // Extract suggestion text and metrics
                  const suggestionText = suggestionData?.text;
                  const suggestionMetrics = suggestionData?.metrics;
                  const hasValidSuggestion = suggestionText && suggestionText !== 'No suggestions available' && suggestionMetrics;

                  return (
                    <TableRow
                      key={headline.id}
                      className="hover:bg-blue-100 group bg-blue-50 border-b border-gray-100 transition-colors"
                    >
                      {columns.map((column) => {
                        // Handle special columns
                        if (column.key === 'text') {
                          return (
                            <TableCell
                              key={`${headline.id}-${String(column.key)}`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 sticky left-0 z-10 bg-blue-50 group-hover:bg-blue-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                              style={{ minWidth: '300px', width: '300px' }}
                            >
                              {isLoading ? (
                                <span className="text-gray-400">Loading...</span>
                              ) : suggestionText ? (
                                <span className="text-blue-900 font-medium">{suggestionText}</span>
                              ) : (
                                <span className="text-gray-400">No suggestion</span>
                              )}
                            </TableCell>
                          );
                        }

                        if (column.key === 'campaign') {
                          return (
                            <TableCell
                              key={`${headline.id}-campaign`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300"
                              style={{ width: column.width }}
                            >
                              {hasValidSuggestion ? (headline.campaign || '--') : '--'}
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
                              {hasValidSuggestion ? (
                                <Tooltip content={`This replacement aggregates data from ${adsAffected} ads`}>
                                  <span className="cursor-help">{adsAffected}</span>
                                </Tooltip>
                              ) : (
                                '--'
                              )}
                            </TableCell>
                          );
                        }

                        // Regular data columns - use suggestion metrics if available
                        const key = column.key as keyof HeadlineData;

                        // Map column keys to suggestion metrics keys
                        const metricsKey = key as keyof typeof suggestionMetrics;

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
                            {!hasValidSuggestion ? (
                              '--'
                            ) : suggestionMetrics && metricsKey in suggestionMetrics ? (
                              formatValue(suggestionMetrics[metricsKey], key)
                            ) : (
                              formatValue(headline[key], key)
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })
                }
                </>
              )}
              </TableBody>
        </Table>
      </TooltipProvider>
    </div>
  );
}
