import { useMemo, useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import type { HeadlineData, SuggestionData } from "@/types";

type SortDirection = "asc" | "desc";

interface SuggestionsPanelProps {
  headlines: HeadlineData[];
  suggestions: Record<number, SuggestionData>;
  loadingSuggestions: Record<number, boolean>;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
  sortColumn?: keyof HeadlineData;
  sortDirection?: SortDirection;
  onSelectRow?: (selectedIds: Set<number>) => void;
  selectedRows?: Set<number>;
}

export default function SuggestionsPanel({
  headlines,
  suggestions,
  loadingSuggestions,
  onApply: _onApply,
  onCreateTest: _onCreateTest,
  onGenerateVariants: _onGenerateVariants,
  onDone: _onDone,
  sortColumn,
  sortDirection,
  onSelectRow,
  selectedRows: externalSelectedRows,
}: SuggestionsPanelProps) {
  // Selection state (internal if not controlled by parent)
  const [internalSelectedRows, setInternalSelectedRows] = useState<Set<number>>(
    new Set()
  );
  const selectedRows = externalSelectedRows ?? internalSelectedRows;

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

  // Apply same sorting as left panel
  const sortedHeadlines = useMemo(() => {
    if (!sortColumn || !sortDirection) return headlines;

    return [...headlines].sort((a, b) => {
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
  }, [headlines, sortColumn, sortDirection]);
  // Format helper function (adapted from BalanceSheetTable)
  const formatValue = (
    value: HeadlineData[keyof HeadlineData],
    column: keyof HeadlineData
  ): string => {
    if (value === null || value === undefined) return "--";

    // Format percentages
    if (column === "ctr" || column === "cvr") {
      return `${Number(value).toFixed(2)}%`;
    }

    // Format currency
    if (
      column === "cpc" ||
      column === "cpa" ||
      column === "revenue" ||
      column === "spend"
    ) {
      return `$${Number(value).toFixed(2)}`;
    }

    // Format ROAS
    if (column === "roas") {
      return Number(value).toFixed(2);
    }

    // Format numbers
    if (typeof value === "number") {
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
    return sortedHeadlines.reduce(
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
      {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
        revenue: 0,
        adsAffected: 0,
      }
    );
  }, [sortedHeadlines, suggestions]);

  // Calculate derived metrics for summary row
  const summaryMetrics = useMemo(() => {
    const ctr =
      totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
    const cvr =
      totals.clicks > 0 ? (totals.conversions / totals.clicks) * 100 : 0;
    const roas = totals.spend > 0 ? totals.revenue / totals.spend : 0;

    return { ctr, cvr, roas };
  }, [totals]);

  // Column definitions - MUST match left panel + # Ads column
  const columns: Array<{
    key: keyof HeadlineData | "campaign" | "adsAffected";
    label: string;
    align?: "left" | "right" | "center";
    width?: string;
  }> = [
    { key: "text", label: "Asset Text", align: "left", width: "250px" },
    { key: "campaign", label: "Campaign", align: "left", width: "120px" },
    { key: "adGroup", label: "Ad Group", align: "left", width: "120px" },
    { key: "adId", label: "Ad ID", align: "left", width: "80px" },
    { key: "impressions", label: "Impressions", align: "right", width: "80px" },
    { key: "clicks", label: "Clicks", align: "right", width: "70px" },
    { key: "ctr", label: "CTR", align: "right", width: "70px" },
    { key: "conversions", label: "Conversions", align: "right", width: "80px" },
    { key: "cvr", label: "CVR", align: "right", width: "70px" },
    { key: "spend", label: "Cost", align: "right", width: "80px" },
    { key: "revenue", label: "Revenue", align: "right", width: "80px" },
    { key: "roas", label: "ROAS", align: "right", width: "70px" },
    { key: "adsAffected", label: "# Ads", align: "right", width: "60px" },
  ];

  return (
    <div className="pb-6">
      <TooltipProvider>
        <Table
          className="w-full border-collapse"
          style={{ minWidth: "1400px" }}
        >
          <TableHeader>
            <TableRow className="sticky top-0 bg-white z-30 border-b-2 border-gray-300">
              {/* Checkbox column - sticky */}
              <TableHead
                className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center sticky left-0 z-50 bg-white border-b-2 border-gray-300 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                style={{ minWidth: "60px", width: "60px" }}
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
              {columns.map((column, index) => (
                <TableHead
                  key={String(column.key)}
                  className={`whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 border-b-2 border-gray-300 ${
                    column.align === "right"
                      ? "text-right"
                      : column.align === "center"
                      ? "text-center"
                      : "text-left"
                  } ${
                    index === 0
                      ? "sticky left-[60px] z-40 bg-white border-b-2 border-gray-300 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                      : "bg-white border-r border-gray-300"
                  }`}
                  style={
                    index === 0
                      ? { minWidth: "300px", width: "300px" }
                      : { width: column.width }
                  }
                >
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {sortedHeadlines.length === 0 ? (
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
                {/* Regular data rows */}
                {sortedHeadlines.map((headline) => {
                  const suggestionData = suggestions[headline.id];
                  const isLoading = loadingSuggestions[headline.id] || false;
                  const adsAffected = getAdsAffectedCount(headline.id);

                  // Extract suggestion text and metrics
                  const suggestionText = suggestionData?.text;
                  const suggestionMetrics = suggestionData?.metrics;
                  const hasValidSuggestion =
                    suggestionText &&
                    suggestionText !== "No suggestions available" &&
                    suggestionMetrics;

                  return (
                    <TableRow
                      key={headline.id}
                      className="hover:bg-blue-100 group bg-blue-50 border-b border-gray-100 transition-colors"
                    >
                      {/* Checkbox cell - sticky */}
                      <TableCell
                        className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 text-center sticky left-0 z-20 bg-blue-50 group-hover:bg-blue-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10"
                        style={{ minWidth: "60px", width: "60px" }}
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
                      {columns.map((column) => {
                        // Handle special columns
                        if (column.key === "text") {
                          return (
                            <TableCell
                              key={`${headline.id}-${String(column.key)}`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 sticky left-[60px] z-10 bg-blue-50 group-hover:bg-blue-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                              style={{ minWidth: "300px", width: "300px" }}
                            >
                              {isLoading ? (
                                <span className="text-gray-400">
                                  Loading...
                                </span>
                              ) : suggestionText ? (
                                <span className="text-blue-900 font-medium">
                                  {suggestionText}
                                </span>
                              ) : (
                                <span className="text-gray-400">
                                  No suggestion
                                </span>
                              )}
                            </TableCell>
                          );
                        }

                        if (column.key === "campaign") {
                          return (
                            <TableCell
                              key={`${headline.id}-campaign`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300"
                              style={{ width: column.width }}
                            >
                              {hasValidSuggestion
                                ? headline.campaign || "--"
                                : "--"}
                            </TableCell>
                          );
                        }

                        if (column.key === "adsAffected") {
                          return (
                            <TableCell
                              key={`${headline.id}-adsAffected`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-700 text-right bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300"
                              style={{ width: column.width }}
                            >
                              {hasValidSuggestion ? (
                                <Tooltip
                                  content={`This replacement aggregates data from ${adsAffected} ads`}
                                >
                                  <span className="cursor-help">
                                    {adsAffected}
                                  </span>
                                </Tooltip>
                              ) : (
                                "--"
                              )}
                            </TableCell>
                          );
                        }

                        // Regular data columns - use suggestion metrics if available
                        const key = column.key as keyof HeadlineData;

                        // Map column keys to suggestion metrics keys
                        const metricsKey =
                          key as keyof typeof suggestionMetrics;

                        return (
                          <TableCell
                            key={`${headline.id}-${String(column.key)}`}
                            className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 bg-blue-50 group-hover:bg-blue-100 border-r border-gray-300 ${
                              column.align === "right"
                                ? "text-right"
                                : column.align === "center"
                                ? "text-center"
                                : "text-left"
                            }`}
                            style={{ width: column.width }}
                          >
                            {!hasValidSuggestion
                              ? "--"
                              : suggestionMetrics &&
                                metricsKey in suggestionMetrics
                              ? formatValue(suggestionMetrics[metricsKey], key)
                              : formatValue(headline[key], key)}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </>
            )}
          </TableBody>
        </Table>
      </TooltipProvider>
    </div>
  );
}
