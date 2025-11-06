/**
 * Column Configuration Utility for Adaptive Table
 * Determines which columns to display based on asset data
 */

import type { Asset } from '../types';

export type FormatType = 'currency' | 'percentage' | 'number' | 'text';
export type AlignType = 'left' | 'center' | 'right';

export interface ColumnConfig {
  id: string;
  header: string;
  accessor: string;
  width: number;
  sortable: boolean;
  tooltip?: string;
  format?: FormatType;
  align?: AlignType;
}

/**
 * Base columns always visible regardless of rich metrics availability
 * Story 3.5.9: Added Ad ID, Ad Group, and Category columns
 * Asset Text is first column, followed by scrollable columns
 */
const BASE_COLUMNS: ColumnConfig[] = [
  {
    id: 'text',
    header: 'Asset Text',
    accessor: 'text',
    width: 280,
    sortable: true,
    format: 'text',
    align: 'left'
  },
  {
    id: 'adId',
    header: 'Ad ID',
    accessor: 'adId',
    width: 120,
    sortable: true,
    format: 'text',
    align: 'left'
  },
  {
    id: 'adGroup',
    header: 'Ad Group',
    accessor: 'adGroup',
    width: 150,
    sortable: true,
    format: 'text',
    align: 'left'
  },
  {
    id: 'category',
    header: 'Category',
    accessor: 'category',
    width: 130,
    sortable: true,
    format: 'text',
    align: 'left'
  },
  {
    id: 'impressions',
    header: 'Imp',
    accessor: 'impressions',
    width: 90,
    sortable: true,
    tooltip: 'Impressions',
    format: 'number',
    align: 'right'
  },
  {
    id: 'opportunities',
    header: 'Opp',
    accessor: 'opportunities',
    width: 90,
    sortable: true,
    tooltip: 'Impression Opportunities',
    format: 'number',
    align: 'right'
  },
  {
    id: 'efficiency',
    header: 'Efficiency',
    accessor: 'efficiency',
    width: 90,
    sortable: true,
    format: 'percentage',
    align: 'center'
  }
];

/**
 * Rich metrics columns shown only when ANY asset has hasRichMetrics: true
 */
const RICH_METRICS_COLUMNS: ColumnConfig[] = [
  {
    id: 'clicks',
    header: 'Click',
    accessor: 'clicks',
    width: 90,
    sortable: true,
    format: 'number',
    align: 'right'
  },
  {
    id: 'conversions',
    header: 'Conv',
    accessor: 'conversions',
    width: 90,
    sortable: true,
    tooltip: 'Conversions',
    format: 'number',
    align: 'right'
  },
  {
    id: 'ctr',
    header: 'CTR',
    accessor: 'ctr',
    width: 80,
    sortable: true,
    tooltip: 'Click-Through Rate',
    format: 'percentage',
    align: 'right'
  },
  {
    id: 'cvr',
    header: 'CVR',
    accessor: 'cvr',
    width: 80,
    sortable: true,
    tooltip: 'Conversion Rate',
    format: 'percentage',
    align: 'right'
  },
  {
    id: 'cpc',
    header: 'CPC',
    accessor: 'cpc',
    width: 90,
    sortable: true,
    tooltip: 'Cost Per Click',
    format: 'currency',
    align: 'right'
  },
  {
    id: 'cpa',
    header: 'CPA',
    accessor: 'cpa',
    width: 90,
    sortable: true,
    tooltip: 'Cost Per Acquisition',
    format: 'currency',
    align: 'right'
  },
  {
    id: 'revenue',
    header: 'Revenue',
    accessor: 'revenue',
    width: 110,
    sortable: true,
    format: 'currency',
    align: 'right'
  },
  {
    id: 'spend',
    header: 'Spend',
    accessor: 'spend',
    width: 100,
    sortable: true,
    format: 'currency',
    align: 'right'
  },
  {
    id: 'roas',
    header: 'ROAS',
    accessor: 'roas',
    width: 90,
    sortable: true,
    tooltip: 'Return on Ad Spend',
    format: 'number',
    align: 'right'
  }
];

/**
 * Determines which columns to display based on asset data
 * Returns base columns (4) if no assets have rich metrics
 * Returns expanded columns (13) if any asset has rich metrics
 *
 * @param assets - Array of assets to analyze
 * @returns Array of column configurations to render
 */
export function getVisibleColumns(assets: Asset[]): ColumnConfig[] {
  // Check if ANY asset has rich metrics available
  const hasAnyRichMetrics = assets.some(asset => asset.hasRichMetrics === true);

  // Return base columns only if no rich metrics
  if (!hasAnyRichMetrics) {
    return BASE_COLUMNS;
  }

  // Return expanded columns (base + rich metrics)
  return [...BASE_COLUMNS, ...RICH_METRICS_COLUMNS];
}

/**
 * Base columns for Category View (replaces Asset Text with Category + # Assets)
 */
const CATEGORY_BASE_COLUMNS: ColumnConfig[] = [
  {
    id: 'category',
    header: 'Category',
    accessor: 'category',
    width: 250,
    sortable: true,
    format: 'text',
    align: 'left'
  },
  {
    id: 'assetCount',
    header: '# Assets',
    accessor: 'assetCount',
    width: 80,
    sortable: true,
    format: 'number',
    align: 'right'
  },
  {
    id: 'impressions',
    header: 'Imp',
    accessor: 'impressions',
    width: 90,
    sortable: true,
    tooltip: 'Impressions',
    format: 'number',
    align: 'right'
  },
  {
    id: 'opportunities',
    header: 'Opp',
    accessor: 'opportunities',
    width: 90,
    sortable: true,
    tooltip: 'Impression Opportunities',
    format: 'number',
    align: 'right'
  },
  {
    id: 'efficiency',
    header: 'Efficiency',
    accessor: 'efficiency',
    width: 90,
    sortable: true,
    format: 'percentage',
    align: 'center'
  }
];

/**
 * Get columns for Category View table
 * Returns category-specific base columns + rich metrics if available
 *
 * @param hasRichMetrics - Whether any category has rich metrics
 * @returns Array of column configurations for category view
 */
export function getCategoryViewColumns(hasRichMetrics: boolean): ColumnConfig[] {
  if (!hasRichMetrics) {
    return CATEGORY_BASE_COLUMNS;
  }

  // Return category base columns + rich metrics columns
  return [...CATEGORY_BASE_COLUMNS, ...RICH_METRICS_COLUMNS];
}
