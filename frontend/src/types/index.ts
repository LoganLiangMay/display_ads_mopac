// Headline data structure
export interface Headline {
  id: string;
  category: string;
  assetText: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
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
  currentStep: 0 | 1 | 2 | 3;

  // Data state
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  performanceData: any; // Will be populated by Epic 2
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>;

  // Brainstorm (Path D)
  conversationHistory: Message[];
  brainstormSuggestions: string[];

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
  setSuggestion: (headlineId: string, suggestion: string) => void;
  addMessage: (message: Message) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;
  addVariant: (headlineId: string, variant: string) => void;
  setBrainstormSuggestions: (suggestions: string[]) => void;
  openConfirmationModal: (action: 'apply' | 'test', headlineId: string) => void;
  closeConfirmationModal: () => void;
}
