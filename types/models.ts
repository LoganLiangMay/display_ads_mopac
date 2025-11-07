/**
 * Shared Type Definitions
 *
 * This file contains type definitions shared between frontend and backend.
 * All type updates must maintain compatibility across both packages.
 */

/**
 * Asset Interface
 *
 * Represents a single asset (headline or description) with full performance metrics.
 * Maps directly to FR2 requirements - includes all columns from the balance sheet view.
 *
 * Key Features:
 * - NO category fields (removed per Epic 1 cleanup)
 * - NO opportunities or efficiency metrics (replaced by performance data)
 * - Includes click/conversion/revenue data (all FR2 columns)
 * - Includes identifier fields (campaign, ad group, ad IDs)
 * - Supports aggregation via adIds array (enables "# Ads" count per FR13)
 */
export interface Asset {
  // Identity
  id: string;                    // UUID
  assetText: string;             // Headline text (max 30 chars for Google Ads)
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
  adId: string;                  // Primary Ad ID (for single-ad context)

  // Aggregation Metadata (enables FR13 "# Ads" transparency)
  adIds: string[];               // All Ad IDs where this asset appears
}
