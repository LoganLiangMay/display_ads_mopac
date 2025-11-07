// Headline data structure
export interface Headline {
  id: string;
  category: string;
  assetText: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Performance Report data structures
export interface CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

export interface HeadlineData {
  id: string;
  category: string;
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

// Asset data structure with rich metrics support (Story 3.5.6 / Epic 3.6)
export interface Asset {
  id: string;
  text: string;
  category: string;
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
    categories: CategoryData[];
    assets: HeadlineData[];
    count: number;
  };
  highPerformers: {
    categories: CategoryData[];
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

// Variant types (Epic 6)
export type VariantType =
  | 'same-length'        // Matches original character count
  | 'emotional'          // Urgency, FOMO, emotional appeal
  | 'benefit-focused'    // Clear value proposition
  | 'question'           // Question format (future)
  | 'urgency';           // Time-sensitive language (future)

export interface Variant {
  id: string;                    // Variant UUID
  originalAssetId: string;       // Reference to source Asset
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
  currentView: 'category' | 'asset';
  currentStep: -1 | 0 | 1 | 2 | 3; // -1 = CategoryDefinition, 0 = Step 0, 1 = Step 1, etc.

  // Data state (OLD - Epic 1-2)
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Epic 3.6 - Category-based state (NEW)
  categorySource: 'ai' | 'custom' | null;
  aiCategories: string[];
  customCategories: string[];
  categoryAssignments: Record<string, string>; // assetId -> category name
  assets: Asset[];

  // Filters (Story 3.5.5)
  activeFilters: Filter[];

  // Expansion state (Story 3.5.8)
  expandedCategories: string[]; // Array of category names that are currently expanded

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Epic 6 - NEW structure)
  generatedVariants: Variant[]; // All generated variants
  selectedVariants: string[]; // IDs of selected variants
  loadingVariants: boolean; // Loading state for variant generation

  // OLD - Variants (Path C - deprecated, keeping for compatibility)
  variants: Record<string, string[]>;

  // Brainstorm (Path D)
  conversationHistory: Message[];
  brainstormSuggestions: string[];

  // AI Sidebar state
  isSidebarOpen: boolean;
  chatMessages: Message[];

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
  setCurrentView: (view: 'category' | 'asset') => void;
  setSelectedCategory: (category: string | null) => void;
  toggleHeadlineSelection: (id: string) => void;
  setSelectedHeadlines: (ids: string[]) => void;
  setSuggestion: (headlineId: string, suggestion: string) => void;
  addMessage: (message: Message) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;
  addVariant: (headlineId: string, variant: string) => void;
  setBrainstormSuggestions: (suggestions: string[]) => void;
  openConfirmationModal: (action: 'apply' | 'test', headlineId: string) => void;
  closeConfirmationModal: () => void;
  toggleSidebar: () => void;
  addChatMessage: (message: Message) => void;
  clearChatHistory: () => void;
  addFilter: (filter: Filter) => void;
  removeFilter: (filterId: string) => void;
  updateFilter: (filterId: string, updates: Partial<Filter>) => void;
  clearAllFilters: () => void;

  // Story 3.5.8 - Category expansion actions
  toggleCategoryExpansion: (category: string) => void;

  // NEW Epic 3.6 actions
  setCategorySource: (source: 'ai' | 'custom') => void;
  loadAICategories: () => void;
  setCustomCategories: (categories: string[]) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Epic 6 - Variant actions
  setGeneratedVariants: (variants: Variant[]) => void;
  addGeneratedVariants: (variants: Variant[]) => void;
  toggleVariantSelection: (variantId: string) => void;
  setLoadingVariants: (loading: boolean) => void;
}
