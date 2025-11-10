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
import { formatMetricValue } from "@/utils/formatMetrics";

type SortDirection = "asc" | "desc";

interface TopPerformersNewHeadlinesPanelProps {
  headlines: HeadlineData[];
  suggestionTextMap: Map<number, string>;
  suggestionMetricsMap: Map<number, SuggestionData['metrics']>;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
  sortColumn?: keyof HeadlineData;
  sortDirection?: SortDirection;
  onSelectRow?: (selectedIds: Set<number>) => void;
  selectedRows?: Set<number>;
}

export default function TopPerformersNewHeadlinesPanel({
  headlines,
  suggestionTextMap,
  suggestionMetricsMap,
  sortColumn,
  sortDirection,
  onSelectRow,
  selectedRows: externalSelectedRows,
}: TopPerformersNewHeadlinesPanelProps) {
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
  // Format helper function using unified formatting utility
  const formatValue = (
    value: HeadlineData[keyof HeadlineData],
    column: keyof HeadlineData
  ): string => {
    if (value === null || value === undefined) return "--";

    // String values (text fields) - return as-is
    if (typeof value === "string") {
      return value;
    }

    // Boolean values
    if (typeof value === "boolean") {
      return value.toString();
    }

    // Numeric values - format using utility
    if (typeof value === "number") {
      return formatMetricValue(value, column);
    }

    return String(value);
  };

  // Get real adsAffected count from suggestion metrics
  const getAdsAffectedCount = (headlineId: number): number => {
    const metrics = suggestionMetricsMap.get(headlineId);
    return metrics?.adsAffected ?? 0;
  };



  // Column definitions - Suggestion panel shows aggregated metrics only (no campaign/ad group/ad ID)
  const columns: Array<{
    key: keyof HeadlineData | keyof NonNullable<SuggestionData['metrics']> | "adsAffected";
    label: string;
    align?: "left" | "right" | "center";
    width?: string;
  }> = [
    { key: "text", label: "Asset Text", align: "left", width: "250px" },
    { key: "impressions", label: "Impressions", align: "right", width: "80px" },
    { key: "clicks", label: "Clicks", align: "right", width: "70px" },
    { key: "conversions", label: "Conversions", align: "right", width: "80px" },
    { key: "ctr", label: "CTR", align: "right", width: "70px" },
    { key: "cvr", label: "CVR", align: "right", width: "70px" },
    { key: "revenue", label: "Revenue", align: "right", width: "80px" },
    { key: "cost", label: "Cost", align: "right", width: "80px" },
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
                {sortedHeadlines.map((headline, index) => {
                  // Look up suggestion text using aggregated headline ID (assetTextId)
                  const suggestionText = suggestionTextMap.get(headline.id);
                  const suggestionMetrics = suggestionMetricsMap.get(headline.id);
                  const adsAffected = getAdsAffectedCount(headline.id);

                  // Check if we have a valid suggestion
                  const hasValidSuggestion =
                    suggestionText &&
                    suggestionText !== "No suggestions available";

                  return (
                    <TableRow
                      key={headline.id}
                      className={`hover:bg-brand-100 group ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} border-b border-gray-100 transition-colors ${hasValidSuggestion ? 'cursor-pointer' : ''}`}
                      onClick={hasValidSuggestion ? () => handleSelectRow(headline.id) : undefined}
                    >
                      {/* Checkbox cell - sticky */}
                      <TableCell
                        className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 text-center sticky left-0 z-20 ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-px after:bg-gray-300 after:z-10`}
                        style={{ minWidth: "60px", width: "60px" }}
                      >
                        <div
                          className="flex items-center justify-center"
                          onClick={hasValidSuggestion ? (e) => e.stopPropagation() : undefined}
                        >
                          {hasValidSuggestion ? (
                            <Checkbox
                              checked={selectedRows.has(headline.id)}
                              onCheckedChange={() => handleSelectRow(headline.id)}
                              aria-label={`Select headline ${headline.id}`}
                            />
                          ) : null}
                        </div>
                      </TableCell>

                      {/* Data cells */}
                      {columns.map((column) => {
                        // Handle special columns
                        if (column.key === "text") {
                          return (
                            <TableCell
                              key={`${headline.id}-${String(column.key)}`}
                              className={`whitespace-nowrap px-4 py-3 text-sm text-brand font-medium sticky left-[60px] z-10 ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10`}
                              style={{ minWidth: "300px", width: "300px" }}
                            >
                              {suggestionText ? (
                                <span className="text-brand font-medium">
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

                        if (column.key === "adsAffected") {
                          return (
                            <TableCell
                              key={`${headline.id}-adsAffected`}
                              className={`whitespace-nowrap px-4 py-3 text-sm text-gray-700 text-right ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 border-r border-gray-300`}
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

                        // Regular data columns - use suggestion metrics from map
                        const key = column.key as keyof HeadlineData;

                        return (
                          <TableCell
                            key={`${headline.id}-${String(column.key)}`}
                            className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 border-r border-gray-300 ${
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
                              : suggestionMetrics && key in suggestionMetrics
                              ? formatValue(suggestionMetrics[key as keyof typeof suggestionMetrics], key)
                              : "--"}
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
