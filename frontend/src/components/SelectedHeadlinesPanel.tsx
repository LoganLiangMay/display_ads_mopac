import { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { HeadlineData } from "@/types";

type SortDirection = "asc" | "desc";

interface SelectedHeadlinesPanelProps {
  headlines: HeadlineData[];
  onBack: () => void;
  sortColumn?: keyof HeadlineData;
  sortDirection?: SortDirection;
  onSortChange?: (column: keyof HeadlineData, direction: SortDirection) => void;
}

export default function SelectedHeadlinesPanel({
  headlines,
  sortColumn: externalSortColumn,
  sortDirection: externalSortDirection,
  onSortChange,
}: SelectedHeadlinesPanelProps) {
  // Sort state (internal if not controlled by parent)
  const [internalSortColumn, setInternalSortColumn] =
    useState<keyof HeadlineData>("impressions");
  const [internalSortDirection, setInternalSortDirection] = useState<SortDirection>("desc");

  const sortColumn = externalSortColumn ?? internalSortColumn;
  const sortDirection = externalSortDirection ?? internalSortDirection;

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

    // Format currency (HeadlineData uses 'spend' instead of 'cost')
    if (
      column === "cpc" ||
      column === "cpa" ||
      column === "revenue" ||
      column === "spend"
    ) {
      return `$${Number(value).toFixed(2)}`;
    }

    // Format ROAS as percentage (e.g., 2.5 = 250% return)
    if (column === "roas") {
      return `${(Number(value) * 100).toFixed(0)}%`;
    }

    // Format numbers
    if (typeof value === "number") {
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
      <span className="ml-1 text-xs">{direction === "asc" ? "▲" : "▼"}</span>
    );
  };

  // Sort handler
  const handleSort = (column: keyof HeadlineData) => {
    const newDirection: SortDirection =
      sortColumn === column && sortDirection === "asc" ? "desc" : "asc";

    if (onSortChange) {
      onSortChange(column, newDirection);
    } else {
      setInternalSortColumn(column);
      setInternalSortDirection(newDirection);
    }
  };

  // Sorted headlines
  const sortedHeadlines = useMemo(() => {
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



  // Column definitions - MUST match right panel structure (minus # Ads)
  const columns: Array<{
    key: keyof HeadlineData | "campaign";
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
    { key: "conversions", label: "Conversions", align: "right", width: "80px" },
    { key: "ctr", label: "CTR", align: "right", width: "70px" },
    { key: "cvr", label: "CVR", align: "right", width: "70px" },
    { key: "spend", label: "Cost", align: "right", width: "80px" },
    { key: "revenue", label: "Revenue", align: "right", width: "80px" },
    { key: "roas", label: "ROAS", align: "right", width: "70px" },
  ];

  return (
    <div className="pb-6">
      <Table className="w-full border-collapse" style={{ minWidth: "1400px" }}>
        <TableHeader>
          <TableRow className="sticky top-0 bg-white z-30 border-b-2 border-gray-300">
            {columns.map((column, index) => {
              const isSortable = column.key !== "campaign";
              return (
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
                      ? "sticky left-0 z-40 bg-white border-b-2 border-gray-300 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10"
                      : "bg-white border-r border-gray-300"
                  } ${isSortable ? "cursor-pointer hover:bg-gray-50" : ""}`}
                  style={
                    index === 0
                      ? { minWidth: "300px", width: "300px" }
                      : { width: column.width }
                  }
                  onClick={
                    isSortable
                      ? () => handleSort(column.key as keyof HeadlineData)
                      : undefined
                  }
                >
                  <div
                    className={`flex items-center gap-1 ${
                      column.align === "right"
                        ? "justify-end"
                        : column.align === "center"
                        ? "justify-center"
                        : "justify-start"
                    }`}
                  >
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
                colSpan={columns.length}
                className="text-center py-8 text-gray-500"
              >
                No headlines selected
              </TableCell>
            </TableRow>
          ) : (
            <>
              {/* Regular data rows */}
              {sortedHeadlines.map((headline, index) => (
                <TableRow
                  key={headline.id}
                  className={`hover:bg-brand-100 group ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} border-b border-gray-100 transition-colors`}
                >
                  {columns.map((column, colIndex) => {
                    // Regular data columns (campaign now included in HeadlineData)
                    const key = column.key as keyof HeadlineData;
                    return (
                      <TableCell
                        key={`${headline.id}-${String(column.key)}`}
                        className={`whitespace-nowrap px-4 py-3 text-sm ${
                          colIndex === 0 ? 'text-brand font-medium' : 'text-neutral-dark'
                        } ${
                          column.align === "right"
                            ? "text-right"
                            : column.align === "center"
                            ? "text-center"
                            : "text-left"
                        } ${
                          colIndex === 0
                            ? `sticky left-0 z-10 ${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-gray-300 after:shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)] after:z-10`
                            : `${index % 2 === 0 ? 'bg-brand-50' : 'bg-white'} group-hover:bg-brand-100 border-r border-gray-300`
                        }`}
                        style={
                          colIndex === 0
                            ? { minWidth: "300px", width: "300px" }
                            : { width: column.width }
                        }
                      >
                        {formatValue(headline[key], key)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
