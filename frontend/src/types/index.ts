// Import shared NEW Asset type from project root (for future use in Story 3.3)
// Temporarily aliased to avoid conflicts with current Asset interface
export type { Asset as AssetV2 } from '../../../types/models.js';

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
  spend?: number | null;
  roas?: number | null;
}

// Asset data structure with rich metrics support (currently in use)
export interface Asset {
  id: number;
  text: string;
  adId: string;
  adGroup: string;
  impressions: number;
  opportunities: number;  // expected_impressions from backend
  efficiency: number;      // efficiency_metric from backend
  hasRichMetrics: boolean;
  // Rich Metrics (optional, null when hasRichMetrics: false)
  clicks?: number | null;
  conversions?: number | null;
  ctr?: number | null; // Click-Through Rate (%)
  cvr?: number | null; // Conversion Rate (%)
  cpc?: number | null; // Cost Per Click ($)
  cpa?: number | null; // Cost Per Acquisition ($)
  revenue?: number | null;
  spend?: number | null;
  roas?: number | null; // Return on Ad Spend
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

// Variant types (Epic 6)
export type VariantType =
  | 'same-length'        // Matches original character count
  | 'emotional'          // Urgency, FOMO, emotional appeal
  | 'benefit-focused'    // Clear value proposition
  | 'question'           // Question format (future)
  | 'urgency';           // Time-sensitive language (future)

export interface Variant {
  id: number;                    // 10-digit integer ID
  originalAssetId: number;       // Reference to source Asset
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy used for generation
  characterCount: number;        // Length of variantText
  estimatedCTR?: number;         // AI-predicted CTR (future feature)
  estimatedCVR?: number;         // AI-predicted CVR (future feature)
  estimatedROAS?: number;        // AI-predicted ROAS (future feature)
  createdAt: string;             // ISO timestamp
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

  // Filters (Story 3.5.5)
  activeFilters: Filter[];
  expandedCategories: string[]; // Category expansion state

  // Suggestions state
  suggestions: Record<number, string>; // headlineId -> suggestion
  loadingSuggestions: Record<number, boolean>;

  // Variants (Epic 6 - NEW structure)
  generatedVariants: Variant[]; // All generated variants
  selectedVariants: number[]; // IDs of selected variants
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
  setSuggestion: (headlineId: number, suggestion: string) => void;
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
  toggleVariantSelection: (variantId: number) => void;
  setLoadingVariants: (loading: boolean) => void;
}
