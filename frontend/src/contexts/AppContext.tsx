import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useEffect,
} from "react";
import type { ReactNode } from "react";
import type {
  AppState,
  AppActions,
  ThresholdConfig,
  Message,
  Asset,
} from "../types";

// Action types
type Action =
  | { type: "SET_THRESHOLDS"; payload: ThresholdConfig }
  | { type: "SET_CURRENT_STEP"; payload: -1 | 0 | 1 | 2 | 3 }
  | { type: "SET_CURRENT_TAB"; payload: "lowPerformers" | "highPerformers" }
  | { type: "SET_CURRENT_VIEW"; payload: "category" | "asset" }
  | { type: "SET_SELECTED_CATEGORY"; payload: string | null }
  | { type: "TOGGLE_HEADLINE_SELECTION"; payload: string }
  | { type: "SET_SELECTED_HEADLINES"; payload: string[] }
  | {
      type: "SET_SUGGESTION";
      payload: { headlineId: string; suggestion: string };
    }
  | {
      type: "SET_LOADING_SUGGESTION";
      payload: { headlineId: string; loading: boolean };
    }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "ADD_VARIANT"; payload: { headlineId: string; variant: string } }
  | { type: "SET_BRAINSTORM_SUGGESTIONS"; payload: string[] }
  | {
      type: "OPEN_CONFIRMATION_MODAL";
      payload: { action: "apply" | "test"; headlineId: string };
    }
  | { type: "CLOSE_CONFIRMATION_MODAL" }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "ADD_CHAT_MESSAGE"; payload: Message }
  | { type: "CLEAR_CHAT_HISTORY" }
  // Filter actions (Story 3.6.3)
  | { type: "ADD_FILTER"; payload: import("../types").Filter }
  | { type: "REMOVE_FILTER"; payload: string }
  | {
      type: "UPDATE_FILTER";
      payload: {
        filterId: string;
        updates: Partial<import("../types").Filter>;
      };
    }
  | { type: "CLEAR_ALL_FILTERS" }
  // Story 3.5.8 - Category expansion
  | { type: "TOGGLE_CATEGORY_EXPANSION"; payload: string }
  // Epic 3.6 actions
  | { type: "SET_CATEGORY_SOURCE"; payload: "ai" | "custom" }
  | { type: "LOAD_AI_CATEGORIES" }
  | { type: "SET_CUSTOM_CATEGORIES"; payload: string[] }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | {
      type: "LOAD_MOCK_DATA";
      payload: {
        assets: any[];
        aiCategories: string[];
        categoryAssignments: Record<string, string>;
      };
    }
  // Epic 6 - Variant actions
  | { type: "SET_GENERATED_VARIANTS"; payload: import("../types").Variant[] }
  | { type: "ADD_GENERATED_VARIANTS"; payload: import("../types").Variant[] }
  | { type: "TOGGLE_VARIANT_SELECTION"; payload: string }
  | { type: "SET_LOADING_VARIANTS"; payload: boolean };

// Initial state
const initialState: AppState = {
  thresholds: {
    lowPerformers: { minOpportunities: 100, maxEfficiency: 0.5 },
    highPerformers: { minOpportunities: 100, minEfficiency: 0.8 },
  },
  currentTab: "lowPerformers",
  currentView: "category",
  currentStep: 0, // Start at Step 0 (Category Definition)
  performanceData: null,
  loadingPerformanceReport: false,
  selectedCategory: null,
  selectedHeadlines: [],
  // Epic 3.6 state
  categorySource: null,
  aiCategories: [],
  customCategories: [],
  categoryAssignments: {},
  assets: [],
  // Filters
  activeFilters: [],
  // Expansion state (Story 3.5.8)
  expandedCategories: [],
  suggestions: {},
  loadingSuggestions: {},
  // Epic 6 - Variant state
  generatedVariants: [],
  selectedVariants: [],
  loadingVariants: false,
  // OLD - Deprecated
  variants: {},
  conversationHistory: [],
  brainstormSuggestions: [],
  isSidebarOpen: true,
  chatMessages: [],
  isConfirmationModalOpen: false,
  confirmationAction: null,
  confirmationHeadline: null,
  isLoading: false,
};

// Reducer function
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_THRESHOLDS":
      return { ...state, thresholds: action.payload };

    case "SET_CURRENT_STEP":
      return { ...state, currentStep: action.payload };

    case "SET_CURRENT_TAB":
      return { ...state, currentTab: action.payload };

    case "SET_CURRENT_VIEW":
      return { ...state, currentView: action.payload };

    case "SET_SELECTED_CATEGORY":
      return { ...state, selectedCategory: action.payload };

    case "TOGGLE_HEADLINE_SELECTION":
      return {
        ...state,
        selectedHeadlines: state.selectedHeadlines.includes(action.payload)
          ? state.selectedHeadlines.filter((id) => id !== action.payload)
          : [...state.selectedHeadlines, action.payload],
      };

    case "SET_SELECTED_HEADLINES":
      return { ...state, selectedHeadlines: action.payload };

    case "SET_SUGGESTION":
      return {
        ...state,
        suggestions: {
          ...state.suggestions,
          [action.payload.headlineId]: action.payload.suggestion,
        },
      };

    case "SET_LOADING_SUGGESTION":
      return {
        ...state,
        loadingSuggestions: {
          ...state.loadingSuggestions,
          [action.payload.headlineId]: action.payload.loading,
        },
      };

    case "ADD_MESSAGE":
      return {
        ...state,
        conversationHistory: [...state.conversationHistory, action.payload],
      };

    case "ADD_VARIANT":
      return {
        ...state,
        variants: {
          ...state.variants,
          [action.payload.headlineId]: [
            ...(state.variants[action.payload.headlineId] || []),
            action.payload.variant,
          ],
        },
      };

    case "SET_BRAINSTORM_SUGGESTIONS":
      return {
        ...state,
        brainstormSuggestions: action.payload,
      };

    case "OPEN_CONFIRMATION_MODAL":
      return {
        ...state,
        isConfirmationModalOpen: true,
        confirmationAction: action.payload.action,
        confirmationHeadline: action.payload.headlineId,
      };

    case "CLOSE_CONFIRMATION_MODAL":
      return {
        ...state,
        isConfirmationModalOpen: false,
        confirmationAction: null,
        confirmationHeadline: null,
      };

    case "TOGGLE_SIDEBAR":
      console.log(
        `🔄 Sidebar toggled: ${state.isSidebarOpen ? "closed" : "open"}`
      );
      return {
        ...state,
        isSidebarOpen: !state.isSidebarOpen,
      };

    case "ADD_CHAT_MESSAGE":
      console.log(
        `${action.payload.role === "user" ? "💬" : "🤖"} ${
          action.payload.role === "user" ? "User" : "AI"
        } message added: "${action.payload.content.substring(0, 50)}..."`
      );
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload],
      };

    case "CLEAR_CHAT_HISTORY":
      console.log("🧹 Chat history cleared");
      return {
        ...state,
        chatMessages: [],
      };

    // Epic 3.6 actions
    case "SET_CATEGORY_SOURCE":
      return {
        ...state,
        categorySource: action.payload,
      };

    case "LOAD_AI_CATEGORIES":
      // Revert assets back to their AI-assigned categories
      const assetsWithAICategories = state.assets.map((asset) => ({
        ...asset,
        category: state.categoryAssignments[asset.id] || asset.category,
      }));

      return {
        ...state,
        categorySource: "ai",
        aiCategories: state.aiCategories, // Already loaded from mock data
        assets: assetsWithAICategories,
      };

    case "SET_CUSTOM_CATEGORIES":
      // Categorize assets based on custom categories (keyword matching)
      const customCategoryAssignments: Record<string, string> = {};

      state.assets.forEach((asset) => {
        const assetTextLower = asset.text.toLowerCase();
        let matched = false;

        for (const category of action.payload) {
          const categoryKeyword = category.toLowerCase();
          if (assetTextLower.includes(categoryKeyword)) {
            customCategoryAssignments[asset.id] = category;
            matched = true;
            break;
          }
        }

        if (!matched) {
          customCategoryAssignments[asset.id] = "Other";
        }
      });

      // Update assets with new category assignments
      const updatedAssetsWithCustomCategories = state.assets.map((asset) => ({
        ...asset,
        category: customCategoryAssignments[asset.id] || "Other",
      }));

      return {
        ...state,
        categorySource: "custom",
        customCategories: action.payload,
        categoryAssignments: customCategoryAssignments,
        assets: updatedAssetsWithCustomCategories,
      };

    case "NEXT_STEP":
      return {
        ...state,
        currentStep: Math.min(state.currentStep + 1, 3) as -1 | 0 | 1 | 2 | 3,
      };

    case "PREV_STEP":
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 0) as -1 | 0 | 1 | 2 | 3,
      };

    case "LOAD_MOCK_DATA":
      // Store original AI category assignments for later reference
      const originalCategoryAssignments = {
        ...action.payload.categoryAssignments,
      };

      return {
        ...state,
        assets: action.payload.assets,
        aiCategories: action.payload.aiCategories,
        categoryAssignments: originalCategoryAssignments,
        categorySource: "ai", // Set default to AI
        currentStep: 1, // Skip category definition, go straight to Step 1
      };

    // Filter actions (Story 3.6.3)
    case "ADD_FILTER":
      return {
        ...state,
        activeFilters: [...state.activeFilters, action.payload],
      };

    case "REMOVE_FILTER":
      return {
        ...state,
        activeFilters: state.activeFilters.filter(
          (f) => f.id !== action.payload
        ),
      };

    case "UPDATE_FILTER":
      return {
        ...state,
        activeFilters: state.activeFilters.map((f) =>
          f.id === action.payload.filterId
            ? { ...f, ...action.payload.updates }
            : f
        ),
      };

    case "CLEAR_ALL_FILTERS":
      return {
        ...state,
        activeFilters: [],
      };

    // Category expansion (Story 3.5.8 / Story 3.6.3)
    case "TOGGLE_CATEGORY_EXPANSION":
      return {
        ...state,
        expandedCategories: state.expandedCategories.includes(action.payload)
          ? state.expandedCategories.filter((cat) => cat !== action.payload)
          : [...state.expandedCategories, action.payload],
      };

    // Epic 6 - Variant actions
    case "SET_GENERATED_VARIANTS":
      return {
        ...state,
        generatedVariants: action.payload,
      };

    case "ADD_GENERATED_VARIANTS":
      return {
        ...state,
        generatedVariants: [...state.generatedVariants, ...action.payload],
      };

    case "TOGGLE_VARIANT_SELECTION":
      return {
        ...state,
        selectedVariants: state.selectedVariants.includes(action.payload)
          ? state.selectedVariants.filter((id) => id !== action.payload)
          : [...state.selectedVariants, action.payload],
      };

    case "SET_LOADING_VARIANTS":
      return {
        ...state,
        loadingVariants: action.payload,
      };

    default:
      return state;
  }
}

// Context type
interface AppContextType {
  state: AppState;
  actions: AppActions;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load mock data from local JSON file on mount
  useEffect(() => {
    async function loadMockData() {
      try {
        const response = await fetch("/headlines.json");
        const data = await response.json();

        // Transform backend data to frontend Asset format
        const assets: Asset[] = data.headlines.map((hl: any) => ({
          id: hl.id,
          text: hl.text,
          category: hl.category,
          adId: hl.id, // Use headline ID as adId for now
          adGroup: hl.category, // Use category as adGroup for now
          impressions: hl.impressions,
          opportunities: hl.expected_impressions,
          efficiency: hl.efficiency_metric,
          hasRichMetrics: hl.hasRichMetrics,
          clicks: hl.clicks ?? null,
          conversions: hl.conversions ?? null,
          ctr: hl.ctr ?? null,
          cvr: hl.cvr ?? null,
          cpc: hl.cpc ?? null,
          cpa: hl.cpa ?? null,
          revenue: hl.revenue ?? null,
          spend: hl.spend ?? null,
          roas: hl.roas ?? null,
        }));

        // Extract unique AI categories
        const aiCategories = Array.from(
          new Set(data.headlines.map((hl: any) => hl.category as string))
        );

        // Build category assignments map
        const categoryAssignments: Record<string, string> = {};
        data.headlines.forEach((hl: any) => {
          categoryAssignments[hl.id] = hl.category;
        });

        console.log('📊 Loaded data:', {
          totalAssets: assets.length,
          categories: aiCategories,
          sampleAssets: assets.slice(0, 5).map(a => ({ id: a.id, category: a.category, text: a.text }))
        });

        dispatch({
          type: "LOAD_MOCK_DATA",
          payload: {
            assets,
            aiCategories: aiCategories as string[],
            categoryAssignments,
          },
        });

        console.log(
          `✅ Loaded ${assets.length} assets with ${aiCategories.length} AI categories`
        );
      } catch (error) {
        console.error("❌ Failed to load mock data:", error);
      }
    }

    loadMockData();
  }, []);

  const actions = useMemo<AppActions>(
    () => ({
      setThresholds: (thresholds) =>
        dispatch({ type: "SET_THRESHOLDS", payload: thresholds }),

      setCurrentStep: (step) =>
        dispatch({ type: "SET_CURRENT_STEP", payload: step }),

      setCurrentTab: (tab) =>
        dispatch({ type: "SET_CURRENT_TAB", payload: tab }),

      setCurrentView: (view) =>
        dispatch({ type: "SET_CURRENT_VIEW", payload: view }),

      setSelectedCategory: (category) =>
        dispatch({ type: "SET_SELECTED_CATEGORY", payload: category }),

      toggleHeadlineSelection: (id) =>
        dispatch({ type: "TOGGLE_HEADLINE_SELECTION", payload: id }),

      setSelectedHeadlines: (ids) =>
        dispatch({ type: "SET_SELECTED_HEADLINES", payload: ids }),

      setSuggestion: (headlineId, suggestion) =>
        dispatch({
          type: "SET_SUGGESTION",
          payload: { headlineId, suggestion },
        }),

      addMessage: (message) =>
        dispatch({ type: "ADD_MESSAGE", payload: message }),

      setLoadingSuggestion: (headlineId, loading) =>
        dispatch({
          type: "SET_LOADING_SUGGESTION",
          payload: { headlineId, loading },
        }),

      addVariant: (headlineId, variant) =>
        dispatch({ type: "ADD_VARIANT", payload: { headlineId, variant } }),

      setBrainstormSuggestions: (suggestions) =>
        dispatch({ type: "SET_BRAINSTORM_SUGGESTIONS", payload: suggestions }),

      openConfirmationModal: (action, headlineId) =>
        dispatch({
          type: "OPEN_CONFIRMATION_MODAL",
          payload: { action, headlineId },
        }),

      closeConfirmationModal: () =>
        dispatch({ type: "CLOSE_CONFIRMATION_MODAL" }),

      toggleSidebar: () => dispatch({ type: "TOGGLE_SIDEBAR" }),

      addChatMessage: (message) =>
        dispatch({ type: "ADD_CHAT_MESSAGE", payload: message }),

      clearChatHistory: () => dispatch({ type: "CLEAR_CHAT_HISTORY" }),

      // Filter actions (Story 3.6.3)
      addFilter: (filter) => dispatch({ type: "ADD_FILTER", payload: filter }),

      removeFilter: (filterId) =>
        dispatch({ type: "REMOVE_FILTER", payload: filterId }),

      updateFilter: (filterId, updates) =>
        dispatch({ type: "UPDATE_FILTER", payload: { filterId, updates } }),

      clearAllFilters: () => dispatch({ type: "CLEAR_ALL_FILTERS" }),

      // Story 3.5.8 - Category expansion
      toggleCategoryExpansion: (category) =>
        dispatch({ type: "TOGGLE_CATEGORY_EXPANSION", payload: category }),

      // Epic 3.6 actions
      setCategorySource: (source) =>
        dispatch({ type: "SET_CATEGORY_SOURCE", payload: source }),

      loadAICategories: () => dispatch({ type: "LOAD_AI_CATEGORIES" }),

      setCustomCategories: (categories) =>
        dispatch({ type: "SET_CUSTOM_CATEGORIES", payload: categories }),

      nextStep: () => dispatch({ type: "NEXT_STEP" }),

      prevStep: () => dispatch({ type: "PREV_STEP" }),

      // Epic 6 - Variant actions
      setGeneratedVariants: (variants) =>
        dispatch({ type: "SET_GENERATED_VARIANTS", payload: variants }),

      addGeneratedVariants: (variants) =>
        dispatch({ type: "ADD_GENERATED_VARIANTS", payload: variants }),

      toggleVariantSelection: (variantId) =>
        dispatch({ type: "TOGGLE_VARIANT_SELECTION", payload: variantId }),

      setLoadingVariants: (loading) =>
        dispatch({ type: "SET_LOADING_VARIANTS", payload: loading }),
    }),
    []
  );

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook for consuming context
// eslint-disable-next-line react-refresh/only-export-components
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
