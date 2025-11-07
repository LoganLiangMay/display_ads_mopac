/**
 * Shared Type Definitions
 *
 * This file contains type definitions shared between frontend and backend.
 * All type updates must maintain compatibility across both packages.
 */

/**
 * Asset Interface
 *
 * Represents a single asset (headline or description) with full performance metrics
 * for a specific ad. Each row represents one headline in one ad.
 *
 * Maps directly to FR2 requirements - includes all columns from the balance sheet view.
 *
 * Key Features:
 * - NO category fields (removed per Epic 1 cleanup)
 * - NO opportunities or efficiency metrics (replaced by performance data)
 * - Includes click/conversion/revenue data (all FR2 columns)
 * - Includes identifier fields (campaign, ad group, ad ID)
 * - Each asset represents one headline in one specific ad
 */
export interface Asset {
  // Identity
  id: number;                    // 10-digit integer ID (unique per row)
  assetText: string;             // Headline text (max 30 chars for Google Ads)
  assetTextId: number;           // Grouping ID for same headline text across multiple ads
  assetType: 'Headline' | 'Description';  // Asset type (MVP: Headline only)

  // Performance Metrics (from FR2)
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  ctr: number;                   // Click-through rate (percentage, e.g., 5.2)
  conversions: number;           // Total conversions
  cvr: number;                   // Conversion rate (percentage)
  cpc: number;                   // Cost per click (currency)
  cpa: number;                   // Cost per acquisition (currency)
  costPerConversion: number;     // Cost per conversion (currency)
  revenuePerConversion: number;  // Revenue per conversion (currency)
  revenue: number;               // Total revenue (currency)
  cost: number;                  // Total cost (currency)
  roas: number;                  // Return on ad spend (ratio, e.g., 3.5)

  // Metadata (from FR2)
  pinPosition: number | null;    // Pin position (1, 2, 3) or null if unpinned
  campaign: string;              // Campaign name
  adGroup: string;               // Ad group name
  adId: number;                  // 6-digit integer Ad ID for this specific headline instance
}

/**
 * OptimizationMetric Type
 *
 * Represents the metric used to optimize replacement suggestions.
 * Corresponds to all available metrics in the Balance Sheet.
 */
export type OptimizationMetric =
  | "Impressions"
  | "Clicks"
  | "Conversions"
  | "CTR"
  | "ROAS"
  | "CVR"
  | "CPC"
  | "CPA"
  | "Revenue"
  | "Spend";
