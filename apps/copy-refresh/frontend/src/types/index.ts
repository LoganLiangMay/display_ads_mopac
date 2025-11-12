// Import shared NEW Asset type from project root (for future use in Story 3.3)
// Temporarily aliased to avoid conflicts with current Asset interface
import type { AggregatedAsset as SharedAggregatedAsset } from '../../../types/models';
export type { Asset as AssetV2, AggregatedAsset } from '../../../types/models';

// Use the shared type locally
type AggregatedAsset = SharedAggregatedAsset;

// CURRENT TYPES (In use until Story 3.3 migration)

// Headline data structure
export interface Headline {
  id: number;
  assetText: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Performance Report data structures (DEPRECATED - use Asset instead)
export interface HeadlineData {
  id: number;
  adId: string;
  adGroup: string;
  campaign: string; // Campaign name (Story 9.3)
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
  hasRichMetrics: boolean;
  // Rich Metrics (optional)
  clicks?: number | null;
  conversions?: number | null;
  ctr?: number | null;
  cvr?: number | null;
  cpc?: number | null;
  cpa?: number | null;
  revenue?: number | null;
  cost?: number | null;
  roas?: number | null;
}

// Asset data structure with rich metrics support (FR2 - Story 4.3)
export interface Asset {
  // Identity
  id: number;
  assetText: string;
  assetTextId: number; // Grouping ID for same headline text across multiple ads
  assetType: 'Headline' | 'Description';

  // Performance Metrics (all FR2 columns)
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  cvr: number;
  cpc: number;
  cpa: number;
  costPerConversion: number;
  revenuePerConversion: number;
  revenue: number;
  cost: number;
  roas: number;

  // Metadata (FR2 identifiers)
  pinPosition: number | null;
  campaign: string;
  adGroup: string;
  adId: number; // 6-digit integer Ad ID for this specific headline instance
}

export interface PerformanceReport {
  lowPerformers: {
    assets: HeadlineData[];
    count: number;
  };
  highPerformers: {
    assets: HeadlineData[];
    count: number;
  };
}

// Threshold configuration
export interface ThresholdConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}

// Chat message
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

// Filter types
export interface Filter {
  id: number;
  metric: string;
  operator: string;
  value: number | string[];
  unit?: string;
}

// Optimization metric for replacement suggestions (Story 5.1)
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

// Date Range types (Story 8.1)
export type DateRangePreset =
  | 'custom'
  | 'today'
  | 'yesterday'
  | 'last7days'
  | 'last14days'
  | 'last30days'
  | 'thisMonth'
  | 'lastMonth'
  | 'allAvailable';

export interface DateRangeState {
  preset: DateRangePreset;
  startDate: Date;
  endDate: Date;
}

// Variant types (Epic 6)
export type VariantType =
  | 'same-length'        // Matches original character count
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

// Suggestion data structure (Story 9.3)
export interface SuggestionData {
  text: string;                  // Suggestion headline text
  metrics: {                     // Aggregated metrics from the suggested asset
    impressions: number;
    clicks: number;
    ctr: number;
    conversions: number;
    cvr: number;
    cost: number;
    revenue: number;
    roas: number;
    adsAffected: number;         // Number of ads this suggestion aggregates data from
  } | null;                      // null when no suggestion available
}

// Ad Variation types (Story 9.6)
export interface AdVariationRequest {
  // Ad Selection (Section 1)
  campaigns: string[] | "all";

  // Find and Replace (Section 2)
  findText: string;
  replaceWith: string;
  targetFields: "headlines"; // Only headlines supported (no descriptions in system)
  matchCase: boolean;
  matchWholeWords: boolean;

  // Variation Details (Section 3)
  variationName: string;
  startDate: string;
  endDate: string;
  experimentSplit: number;
}

export interface AdVariationResponse {
  success: boolean;
  variationId: string;
  message: string;
}

// App state
export interface AppState {
  // Threshold configuration (OLD - Epic 1-2)
  thresholds: {
    lowPerformers: { minOpportunities: number; maxEfficiency: number };
    highPerformers: { minOpportunities: number; minEfficiency: number };
  };

  // Navigation
  currentTab: 'lowPerformers' | 'highPerformers';
  currentStep: -1 | 0 | 1 | 2 | 3; // -1 = CategoryDefinition, 0 = Step 0, 1 = Step 1, etc.

  // Data state (OLD - Epic 1-2)
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;
  selectedHeadlines: number[];

  // Assets
  assets: Asset[];
  aggregatedAssets: Record<number, AggregatedAsset>; // assetTextId -> aggregated metrics
  loadingAssets: boolean; // Loading state for asset fetching

  // Filters (Story 3.5.5)
  activeFilters: Filter[];
  expandedCategories: string[]; // Category expansion state

  // Suggestions state
  suggestions: Record<number, SuggestionData>; // headlineId -> suggestion with metrics
  loadingSuggestions: Record<number, boolean>;

  // Replacement flow state (Story 9.1)
  selectedMetric: OptimizationMetric | null;
  selectedAssetIds: number[]; // Asset IDs selected for replacement

  // Date Range state (Story 8.1)
  dateRange: DateRangeState;

  // Variants (Epic 6 - NEW structure)
  generatedVariants: Variant[]; // All generated variants
  selectedVariants: string[]; // UUIDs of selected variants
  loadingVariants: boolean; // Loading state for variant generation

  // OLD - Variants (Path C - deprecated, keeping for compatibility)
  variants: Record<string, string[]>;

  // Conversation history
  conversationHistory: Message[];

  // UI state
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: number | null;
  isLoading: boolean;
}

// App actions
export interface AppActions {
  // OLD Epic 1-2 actions
  setThresholds: (thresholds: ThresholdConfig) => void;
  setCurrentStep: (step: -1 | 0 | 1 | 2 | 3) => void;
  setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') => void;
  toggleHeadlineSelection: (id: number) => void;
  setSelectedHeadlines: (ids: number[]) => void;
  setSuggestion: (headlineId: number, suggestion: SuggestionData) => void;
  addMessage: (message: Message) => void;
  setLoadingSuggestion: (headlineId: number, loading: boolean) => void;
  addVariant: (headlineId: number, variant: string) => void;
  openConfirmationModal: (action: 'apply' | 'test', headlineId: number) => void;
  closeConfirmationModal: () => void;
  addFilter: (filter: Filter) => void;
  removeFilter: (filterId: number) => void;
  updateFilter: (filterId: number, updates: Partial<Filter>) => void;
  clearAllFilters: () => void;
  nextStep: () => void;
  prevStep: () => void;

  // Epic 6 - Variant actions
  setGeneratedVariants: (variants: Variant[]) => void;
  addGeneratedVariants: (variants: Variant[]) => void;
  toggleVariantSelection: (variantId: string) => void;
  setLoadingVariants: (loading: boolean) => void;

  // Story 9.1 - Replacement flow actions
  setSelectedMetric: (metric: OptimizationMetric | null) => void;
  setSelectedAssetIds: (assetIds: number[]) => void;
  setBulkSuggestions: (suggestions: Record<number, SuggestionData>) => void;

  // Story 8.1 - Date Range actions
  setDateRange: (dateRange: DateRangeState) => void;
}
