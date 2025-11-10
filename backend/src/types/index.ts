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
  id: number;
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
  cost: number | null;       // Total cost ($)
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

/**
 * Variant generation types
 */
export type VariantType =
  | 'marginal-tweak'     // Small word swaps, 5% changes to test incremental improvements
  | 'emotional'          // Urgency, FOMO, emotional appeal
  | 'benefit-focused'    // Clear value proposition
  | 'question'           // Question format (future)
  | 'urgency';           // Time-sensitive language (future)

export interface Variant {
  id: string;                    // UUID (36 characters with hyphens, format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
  originalAssetId: number;       // Reference to source Asset
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy used for generation
  characterCount: number;        // Length of variantText
  estimatedCTR?: number;         // AI-predicted CTR (future feature)
  estimatedCVR?: number;         // AI-predicted CVR (future feature)
  estimatedROAS?: number;        // AI-predicted ROAS (future feature)
  createdAt: string;             // ISO timestamp
}
