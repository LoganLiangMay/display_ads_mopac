/**
 * Type definitions for Headlines data
 */

export interface Headline {
  // Base fields (always present)
  id: string;
  text: string;
  impressions: number;
  expected_impressions: number;
  efficiency_metric: number;
  category: string;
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

export const CATEGORIES = [
  'CTA',
  'Discount/Promotion',
  'Availability/Urgency',
  'Product Features',
  'Product Type/Style',
  'Collection/Season',
  'Brand Name',
  'Fit/Size Messaging',
  'Social Proof',
  'Sustainability/Values'
] as const;

export type Category = typeof CATEGORIES[number];
