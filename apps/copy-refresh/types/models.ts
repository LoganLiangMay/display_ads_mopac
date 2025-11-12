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
 * AggregatedAsset Interface
 *
 * Represents aggregated performance metrics for a unique asset (headline/description)
 * across ALL ads where it appears. This prevents cherry-picking by showing true
 * cross-ad performance.
 *
 * Key Features:
 * - One entry per unique assetTextId (unique asset text)
 * - Metrics are aggregated totals across all ads (sum of impressions, clicks, etc.)
 * - Rates are recalculated from aggregated totals (not averaged)
 * - Includes transparency fields (adsAffected, adIds) showing data sources
 * - Representative metadata taken from first occurrence
 *
 * Anti-Cherry-Picking Strategy:
 * If "Free Shipping" appears in 12 ads, aggregate CTR = total clicks across
 * all 12 ads / total impressions across all 12 ads. This prevents users from
 * selecting assets that perform well in one ad but poorly overall.
 */
export interface AggregatedAsset {
  // Identity
  assetTextId: number;           // Unique identifier for asset text
  assetText: string;             // Headline text
  assetType: 'Headline' | 'Description';

  // Aggregated Performance Metrics (totals across all ads)
  impressions: number;           // Total impressions across all ads
  clicks: number;                // Total clicks across all ads
  ctr: number;                   // Aggregated CTR = (total clicks / total impressions) * 100
  conversions: number;           // Total conversions across all ads
  cvr: number;                   // Aggregated CVR = (total conversions / total clicks) * 100
  cpc: number;                   // Aggregated CPC = total cost / total clicks
  cpa: number;                   // Aggregated CPA = total cost / total conversions
  costPerConversion: number;     // Cost per conversion (same as cpa)
  revenuePerConversion: number;  // Revenue per conversion = total revenue / total conversions
  cost: number;                  // Total cost across all ads
  revenue: number;               // Total revenue across all ads
  roas: number;                  // Aggregated ROAS = total revenue / total cost

  // Aggregation Metadata (transparency)
  adsAffected: number;           // Number of ads this asset appears in
  adIds: number[];               // List of all ad IDs where asset appears

  // Representative Metadata (from first occurrence)
  campaign: string;              // Campaign name
  adGroup: string;               // Ad group name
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
  | "Revenue Per Conversion"
  | "Revenue"
  | "Cost";

/**
 * AdContext Interface
 *
 * Represents all assets (headlines) contained within a specific ad.
 * Used for de-duplication to prevent suggesting assets that already
 * exist in the target ad.
 *
 * Key Features:
 * - Contains list of all assetTextIds currently in an ad
 * - Used to filter out duplicate suggestions
 * - Includes metadata for context (campaign, ad group)
 */
export interface AdContext {
  adId: string;                  // Ad identifier
  assetIds: number[];            // List of all assetTextId values in this ad
  campaign: string;              // Campaign name (for context)
  adGroup: string;               // Ad group name (for context)
}

/**
 * AssetMetadata Interface (Pinecone Vector Storage)
 *
 * Metadata schema stored with Pinecone vectors for semantic search.
 * Field names aligned with Asset type for consistency.
 *
 * Key Features:
 * - Matches Asset field naming (lowercase: ctr, cvr, cpc, cpa, roas, cost)
 * - Used for metadata filtering in Pinecone queries
 * - Includes all performance metrics for result display
 * - Supports index signature for Pinecone RecordMetadata compatibility
 *
 * Note: Some fields use string types for Pinecone compatibility:
 * - id: string (Pinecone vector ID)
 * - assetTextId: string (for consistency)
 * - adId: string (for consistency)
 */
export interface AssetMetadata {
  // Identity
  id: string;                    // Asset ID (Pinecone vector ID)
  assetTextId: string;           // Grouping ID for same text across ads
  assetText: string;             // Headline text
  adId: string;                  // Ad identifier
  assetType: 'Headline' | 'Description';  // Asset type (matches Asset type)

  // Performance Metrics (aligned with Asset field names)
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  ctr: number;                   // Click-through rate (lowercase)
  conversions: number;           // Total conversions
  cvr: number;                   // Conversion rate (lowercase)
  cpc: number;                   // Cost per click (lowercase)
  cpa: number;                   // Cost per acquisition (lowercase)
  revenue: number;               // Total revenue
  roas: number;                  // Return on ad spend (lowercase)
  cost: number;                  // Total cost (was 'spend')

  // Additional metadata
  createdAt: number;             // Timestamp
  adsAffected?: number;          // Number of ads this headline appears in (optional)

  // Index signature for Pinecone RecordMetadata compatibility
  [key: string]: string | number | undefined;
}
