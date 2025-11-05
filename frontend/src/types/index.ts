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
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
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

// App state
export interface AppState {
  // Threshold configuration
  thresholds: {
    lowPerformers: { minOpportunities: number; maxEfficiency: number };
    highPerformers: { minOpportunities: number; minEfficiency: number };
  };

  // Navigation
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  currentStep: -1 | 0 | 1 | 2 | 3; // TEMPORARY: -1 for CategoryDefinition testing (Story 3.5.1)

  // Data state
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Filters (Story 3.5.5)
  activeFilters: Filter[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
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
}

// App actions
export interface AppActions {
  setThresholds: (thresholds: ThresholdConfig) => void;
  setCurrentStep: (step: 0 | 1 | 2 | 3) => void;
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
}
