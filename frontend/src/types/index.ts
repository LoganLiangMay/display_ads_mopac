// Import shared NEW Asset type from project root (for future use in Story 3.3)
// Temporarily aliased to avoid conflicts with current Asset interface
export type { Asset as AssetV2 } from '../../../types/models.js';

// CURRENT TYPES (In use until Story 3.3 migration)

// Headline data structure
export interface Headline {
  id: string;
  assetText: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Performance Report data structures (DEPRECATED - use Asset instead)
export interface HeadlineData {
  id: string;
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
  id: string;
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
  id: string;
  metric: string;
  operator: string;
  value: number | string[];
  unit?: string;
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
  selectedHeadlines: string[];

  // Assets
  assets: Asset[];

  // Filters (Story 3.5.5)
  activeFilters: Filter[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>;

  // Conversation history
  conversationHistory: Message[];

  // UI state
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
  isLoading: boolean;
}

// App actions
export interface AppActions {
  // OLD Epic 1-2 actions
  setThresholds: (thresholds: ThresholdConfig) => void;
  setCurrentStep: (step: -1 | 0 | 1 | 2 | 3) => void;
  setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') => void;
  toggleHeadlineSelection: (id: string) => void;
  setSelectedHeadlines: (ids: string[]) => void;
  setSuggestion: (headlineId: string, suggestion: string) => void;
  addMessage: (message: Message) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;
  addVariant: (headlineId: string, variant: string) => void;
  openConfirmationModal: (action: 'apply' | 'test', headlineId: string) => void;
  closeConfirmationModal: () => void;
  addFilter: (filter: Filter) => void;
  removeFilter: (filterId: string) => void;
  updateFilter: (filterId: string, updates: Partial<Filter>) => void;
  clearAllFilters: () => void;
  nextStep: () => void;
  prevStep: () => void;
}
