/**
 * Backend Type Definitions
 *
 * This file contains backend-specific types.
 * Shared types (Asset, etc.) are imported from @shared/types.
 */

// Import shared types from project root
export type { Asset } from '../../../types/models.js';

// OLD TYPES - DEPRECATED - TO BE REMOVED IN STORY 3.3
// Keeping for backward compatibility until data migration is complete

export interface Headline {
  // Base fields (always present)
  id: string;
  text: string;
  impressions: number;
  expected_impressions: number;
  efficiency_metric: number;
  category: string; // @deprecated - Present in data but not used by application logic (cleanup in Story 1.1)
  hasRichMetrics: boolean;

  // Rich metrics fields (populated when hasRichMetrics: true, null otherwise)
  clicks: number | null;
  conversions: number | null;
  ctr: number | null;        // Click-through rate (%)
  cvr: number | null;        // Conversion rate (%)
  cpc: number | null;        // Cost per click ($)
  cpa: number | null;        // Cost per acquisition ($)
  revenue_per_conversion?: number | null;  // Optional field
  revenue: number | null;    // Total revenue ($)
  spend: number | null;      // Total spend ($)
  roas: number | null;       // Return on ad spend (ratio)
}

export interface HeadlinesData {
  headlines: Headline[];
  metadata: {
    total_count: number;
    generation_date: string;
    version: string;
    rich_metrics_count: number;
    efficiency_only_count: number;
  };
}

