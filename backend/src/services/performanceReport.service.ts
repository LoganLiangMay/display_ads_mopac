/**
 * Performance Report Service Module
 *
 * Generates performance reports by filtering and aggregating headlines
 * based on user-configured thresholds.
 */

import { Headline } from '../types/index';
import { ThresholdsConfig, getThresholds } from './reportState.service';
import { getHeadlines } from './headlines.service';

// Response structure interfaces
export interface CategoryMetrics {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

export interface AssetData extends Headline {
  opportunities: number;  // Mapped from expected_impressions
  efficiency: number;     // Mapped from efficiency_metric
}

export interface PerformanceGroup {
  categories: CategoryMetrics[];
  assets: AssetData[];
  count: number;
}

export interface PerformanceReportResponse {
  lowPerformers: PerformanceGroup;
  highPerformers: PerformanceGroup;
}

/**
 * Filters headlines based on type (low/high performers) and thresholds
 *
 * @param type - Type of performers to filter
 * @param thresholds - Threshold configuration
 * @returns Filtered and mapped headlines as AssetData[]
 */
function filterHeadlinesByType(
  type: 'lowPerformers' | 'highPerformers',
  thresholds: ThresholdsConfig
): AssetData[] {
  const allHeadlines = getHeadlines();

  let filtered: Headline[];

  if (type === 'lowPerformers') {
    // Low Performers: efficiency <= maxEfficiency AND opportunities >= minOpportunities
    filtered = allHeadlines.filter(h =>
      h.efficiency_metric <= thresholds.lowPerformers.maxEfficiency &&
      h.expected_impressions >= thresholds.lowPerformers.minOpportunities
    );
  } else {
    // High Performers: efficiency >= minEfficiency AND opportunities >= minOpportunities
    filtered = allHeadlines.filter(h =>
      h.efficiency_metric >= thresholds.highPerformers.minEfficiency &&
      h.expected_impressions >= thresholds.highPerformers.minOpportunities
    );
  }

  // Map internal fields to API response fields
  return filtered.map(h => ({
    ...h,
    opportunities: h.expected_impressions,
    efficiency: h.efficiency_metric
  }));
}

/**
 * Aggregates category-level metrics from headlines
 *
 * @param headlines - Array of headlines to aggregate
 * @returns Array of category metrics sorted by category name
 */
function aggregateCategoryMetrics(headlines: Headline[]): CategoryMetrics[] {
  const categoryMap = new Map<string, {
    impressions: number;
    opportunities: number;
    count: number;
  }>();

  // Group by category and sum metrics
  headlines.forEach(h => {
    const existing = categoryMap.get(h.category) || {
      impressions: 0,
      opportunities: 0,
      count: 0
    };

    categoryMap.set(h.category, {
      impressions: existing.impressions + h.impressions,
      opportunities: existing.opportunities + h.expected_impressions,
      count: existing.count + 1
    });
  });

  // Convert to array and calculate efficiency
  const categories = Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    impressions: data.impressions,
    opportunities: data.opportunities,
    efficiency: (data.impressions / data.opportunities) * 100
  }));

  // Sort by category name
  return categories.sort((a, b) => a.category.localeCompare(b.category));
}

/**
 * Generates complete performance report with low and high performers
 *
 * @returns Performance report with filtered and aggregated data
 * @throws Error if thresholds not configured or data loading fails
 */
export function generatePerformanceReport(): PerformanceReportResponse {
  // Retrieve thresholds (should already be validated by route handler)
  const thresholds = getThresholds();

  if (!thresholds) {
    throw new Error('Thresholds not configured');
  }

  // Filter headlines by performance type
  const lowPerformersAssets = filterHeadlinesByType('lowPerformers', thresholds);
  const highPerformersAssets = filterHeadlinesByType('highPerformers', thresholds);

  // Sort assets
  // Low performers: worst first (ascending efficiency)
  lowPerformersAssets.sort((a, b) => a.efficiency - b.efficiency);

  // High performers: best first (descending efficiency)
  highPerformersAssets.sort((a, b) => b.efficiency - a.efficiency);

  // Aggregate category metrics
  const lowPerformersCategories = aggregateCategoryMetrics(lowPerformersAssets);
  const highPerformersCategories = aggregateCategoryMetrics(highPerformersAssets);

  // Build response
  return {
    lowPerformers: {
      categories: lowPerformersCategories,
      assets: lowPerformersAssets,
      count: lowPerformersAssets.length
    },
    highPerformers: {
      categories: highPerformersCategories,
      assets: highPerformersAssets,
      count: highPerformersAssets.length
    }
  };
}
