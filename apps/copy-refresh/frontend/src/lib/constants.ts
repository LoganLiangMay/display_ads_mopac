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

/**
 * Available dimensions for filtering (non-numeric fields).
 * Used in BalanceSheetTable filter dropdown.
 */
export const AVAILABLE_DIMENSIONS = [
  "Campaign",
  "Ad Group",
  "Ad ID",
] as const;

export type FilterableDimension = typeof AVAILABLE_DIMENSIONS[number];

/**
 * Combined list of all filterable fields (metrics + dimensions)
 */
export const ALL_FILTERABLE_FIELDS = [
  ...AVAILABLE_DIMENSIONS,
  ...AVAILABLE_METRICS,
] as const;

/**
 * Column priority tiers for responsive table display
 * Determines which columns are visible at different viewport widths
 */
export const COLUMN_PRIORITY = {
  critical: ['assetText'], // Always visible (sticky columns)
  primary: ['impressions', 'clicks', 'ctr', 'cost', 'revenue', 'roas'],
  secondary: ['conversions', 'cvr', 'cpc', 'cpa'],
  tertiary: ['campaign', 'adGroup', 'adId', 'pinPosition', 'revenuePerConversion']
} as const;

/**
 * Column configuration with responsive properties
 */
export interface ColumnConfig {
  key: string;
  label: string;
  labelCompact?: string; // Abbreviated label for compact mode
  width: string;
  widthCompact?: string; // Reduced width for compact mode
  align: 'left' | 'center' | 'right';
  priority: 'critical' | 'primary' | 'secondary' | 'tertiary';
  sticky?: boolean;
}

/**
 * Full column definitions for Balance Sheet table
 */
export const BALANCE_SHEET_COLUMNS: ColumnConfig[] = [
  {
    key: 'assetText',
    label: 'Asset Text',
    width: '300px',
    widthCompact: '250px',
    align: 'left',
    priority: 'critical',
    sticky: true,
  },
  {
    key: 'pinPosition',
    label: 'Pin',
    width: '120px',
    widthCompact: '80px',
    align: 'center',
    priority: 'tertiary',
  },
  {
    key: 'campaign',
    label: 'Campaign',
    labelCompact: 'Camp.',
    width: '120px',
    widthCompact: '100px',
    align: 'left',
    priority: 'tertiary',
  },
  {
    key: 'adGroup',
    label: 'Ad Group',
    labelCompact: 'Ad Grp',
    width: '120px',
    widthCompact: '100px',
    align: 'left',
    priority: 'tertiary',
  },
  {
    key: 'adId',
    label: 'Ad ID',
    width: '120px',
    widthCompact: '100px',
    align: 'left',
    priority: 'tertiary',
  },
  {
    key: 'impressions',
    label: 'Impressions',
    labelCompact: 'Impr.',
    width: '120px',
    widthCompact: '90px',
    align: 'right',
    priority: 'primary',
  },
  {
    key: 'clicks',
    label: 'Clicks',
    labelCompact: 'Clk',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'primary',
  },
  {
    key: 'conversions',
    label: 'Conversions',
    labelCompact: 'Conv.',
    width: '120px',
    widthCompact: '90px',
    align: 'right',
    priority: 'secondary',
  },
  {
    key: 'ctr',
    label: 'CTR',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'primary',
  },
  {
    key: 'cvr',
    label: 'CVR',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'secondary',
  },
  {
    key: 'cpc',
    label: 'CPC',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'secondary',
  },
  {
    key: 'cpa',
    label: 'CPA',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'secondary',
  },
  {
    key: 'revenuePerConversion',
    label: 'Revenue Per Conversion',
    labelCompact: 'Rev/Conv',
    width: '120px',
    widthCompact: '90px',
    align: 'right',
    priority: 'tertiary',
  },
  {
    key: 'revenue',
    label: 'Revenue',
    labelCompact: 'Rev',
    width: '120px',
    widthCompact: '90px',
    align: 'right',
    priority: 'primary',
  },
  {
    key: 'cost',
    label: 'Cost',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'primary',
  },
  {
    key: 'roas',
    label: 'ROAS',
    width: '120px',
    widthCompact: '80px',
    align: 'right',
    priority: 'primary',
  },
];

/**
 * Responsive breakpoint configuration for column visibility
 */
export const RESPONSIVE_COLUMN_CONFIG = {
  mobile: {
    maxWidth: 768,
    visiblePriorities: ['critical'] as const,
    useCardLayout: true,
  },
  tablet: {
    maxWidth: 1024,
    visiblePriorities: ['critical', 'primary'] as const,
    compactMode: true,
  },
  desktop: {
    maxWidth: 1280,
    visiblePriorities: ['critical', 'primary', 'secondary'] as const,
    compactMode: true,
  },
  wide: {
    maxWidth: Infinity,
    visiblePriorities: ['critical', 'primary', 'secondary', 'tertiary'] as const,
    compactMode: false,
  },
} as const;
