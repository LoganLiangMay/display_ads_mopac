/**
 * Shared Constants
 *
 * This file contains constants used across multiple components.
 * Maintains single source of truth for configuration values.
 */

import type { OptimizationMetric } from "@/types";

/**
 * Available metrics for filtering and optimization.
 * These correspond to all columns available in the Balance Sheet.
 * Used in:
 * - BalanceSheetTable (filter dropdown)
 * - OptimizationMetricModal (optimization metric selection)
 */
export const AVAILABLE_METRICS: OptimizationMetric[] = [
  "Impressions",
  "Clicks",
  "Conversions",
  "CTR",
  "CVR",
  "CPC",
  "CPA",
  "Revenue Per Conversion",
  "Revenue",
  "Cost",
  "ROAS",
];
