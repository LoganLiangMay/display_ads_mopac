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
  AggregatedAsset,
} from "../types";
import { formatDateForAPI } from "../utils/dateCalculations";

// Backend Headline structure from headlines.json (currently unused - kept for future reference)
/* interface BackendHeadline {
  id: number;
  text: string;
  impressions: number;
  expected_impressions: number;
  efficiency_metric: number;
  category: string;
  hasRichMetrics: boolean;
  clicks: number | null;
  conversions: number | null;
  ctr: number | null;
  cvr: number | null;
  cpc: number | null;
  cpa: number | null;
  revenue: number | null;
  cost: number | null;
  roas: number | null;
} */

// Action types
type Action =
  | { type: "SET_THRESHOLDS"; payload: ThresholdConfig }
  | { type: "SET_CURRENT_STEP"; payload: -1 | 0 | 1 | 2 | 3 }
  | { type: "SET_CURRENT_TAB"; payload: "lowPerformers" | "highPerformers" }
  | { type: "TOGGLE_HEADLINE_SELECTION"; payload: number }
  | { type: "SET_SELECTED_HEADLINES"; payload: number[] }
  | {
      type: "SET_SUGGESTION";
      payload: { headlineId: number; suggestion: import("../types").SuggestionData };
    }
  | {
      type: "SET_LOADING_SUGGESTION";
      payload: { headlineId: number; loading: boolean };
    }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "ADD_VARIANT"; payload: { headlineId: number; variant: string } }
  | {
      type: "OPEN_CONFIRMATION_MODAL";
      payload: { action: "apply" | "test"; headlineId: number };
    }
  | { type: "CLOSE_CONFIRMATION_MODAL" }
  // Filter actions (Story 3.6.3)
  | { type: "ADD_FILTER"; payload: import("../types").Filter }
  | { type: "REMOVE_FILTER"; payload: number }
  | {
      type: "UPDATE_FILTER";
      payload: {
        filterId: number;
        updates: Partial<import("../types").Filter>;
      };
    }
  | { type: "CLEAR_ALL_FILTERS" }
  | { type: "TOGGLE_CATEGORY_EXPANSION"; payload: string }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | {
      type: "LOAD_MOCK_DATA";
      payload: {
        assets: Asset[];
      };
    }
  // Epic 6 - Variant actions
  | { type: "SET_GENERATED_VARIANTS"; payload: import("../types").Variant[] }
  | { type: "ADD_GENERATED_VARIANTS"; payload: import("../types").Variant[] }
  | { type: "TOGGLE_VARIANT_SELECTION"; payload: string }
  | { type: "SET_LOADING_VARIANTS"; payload: boolean }
  // Story 9.1 - Replacement flow actions
  | { type: "SET_SELECTED_METRIC"; payload: import("../types").OptimizationMetric | null }
  | { type: "SET_SELECTED_ASSET_IDS"; payload: number[] }
  | { type: "SET_BULK_SUGGESTIONS"; payload: Record<number, import("../types").SuggestionData> }
  // Story 8.1 - Date Range actions
  | { type: "SET_DATE_RANGE"; payload: import("../types").DateRangeState }
  // Asset loading
  | { type: "SET_LOADING_ASSETS"; payload: boolean };

// Initial state
const initialState: AppState = {
  thresholds: {
    lowPerformers: { minOpportunities: 100, maxEfficiency: 0.5 },
    highPerformers: { minOpportunities: 100, minEfficiency: 0.8 },
  },
  currentTab: "lowPerformers",
  currentStep: 1,
  performanceData: null,
  loadingPerformanceReport: false,
  selectedHeadlines: [],
  assets: [],
  aggregatedAssets: {},
  loadingAssets: false,
  // Filters
  activeFilters: [],
  expandedCategories: [],
  suggestions: {},
  loadingSuggestions: {},
  // Story 9.1 - Replacement flow state
  selectedMetric: null,
  selectedAssetIds: [],
  // Story 8.1 - Date Range state (default: all available data)
  dateRange: {
    preset: 'allAvailable',
    startDate: new Date('2025-06-05'),
    endDate: new Date(),
  },
  // Epic 6 - Variant state
  generatedVariants: [],
  selectedVariants: [],
  loadingVariants: false,
  // OLD - Deprecated
  variants: {},
  conversationHistory: [],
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

    case "LOAD_MOCK_DATA": {
      const assets = action.payload.assets;
      const aggregated = aggregateAssets(assets);
      console.log(`📊 Aggregated ${Object.keys(aggregated).length} unique headlines from ${assets.length} individual assets`);
      return {
        ...state,
        assets,
        aggregatedAssets: aggregated,
        currentStep: 1,
      };
    }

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

    case "TOGGLE_VARIANT_SELECTION": {
      // Find the variant being toggled
      const clickedVariant = state.generatedVariants.find(v => v.id === action.payload);
      if (!clickedVariant) return state;

      // Remove any other selected variants for the same asset
      const filteredVariants = state.selectedVariants.filter((id) => {
        const variant = state.generatedVariants.find(v => v.id === id);
        return variant?.originalAssetId !== clickedVariant.originalAssetId;
      });

      // If the clicked variant was already selected, deselect it (radio button behavior allows unselecting)
      // Otherwise, add it to the selection
      const isAlreadySelected = state.selectedVariants.includes(action.payload);

      return {
        ...state,
        selectedVariants: isAlreadySelected
          ? filteredVariants
          : [...filteredVariants, action.payload],
      };
    }

    case "SET_LOADING_VARIANTS":
      return {
        ...state,
        loadingVariants: action.payload,
      };

    // Story 9.1 - Replacement flow reducers
    case "SET_SELECTED_METRIC":
      return {
        ...state,
        selectedMetric: action.payload,
      };

    case "SET_SELECTED_ASSET_IDS":
      return {
        ...state,
        selectedAssetIds: action.payload,
      };

    case "SET_BULK_SUGGESTIONS":
      return {
        ...state,
        suggestions: {
          ...state.suggestions,
          ...action.payload,
        },
      };

    // Story 8.1 - Date Range reducer
    case "SET_DATE_RANGE":
      return {
        ...state,
        dateRange: action.payload,
      };

    case "SET_LOADING_ASSETS":
      return {
        ...state,
        loadingAssets: action.payload,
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

// Helper: Aggregate assets by assetTextId
function aggregateAssets(assets: Asset[]): Record<number, AggregatedAsset> {
  const aggregated: Record<number, AggregatedAsset> = {};

  assets.forEach((asset) => {
    const existing = aggregated[asset.assetTextId];

    if (!existing) {
      // First asset with this assetTextId
      aggregated[asset.assetTextId] = {
        assetTextId: asset.assetTextId,
        assetText: asset.assetText,
        assetType: asset.assetType,
        impressions: asset.impressions,
        clicks: asset.clicks,
        conversions: asset.conversions,
        cost: asset.cost,
        revenue: asset.revenue,
        ctr: asset.ctr,
        cvr: asset.cvr,
        cpc: asset.cpc,
        cpa: asset.cpa,
        costPerConversion: asset.costPerConversion,
        revenuePerConversion: asset.revenuePerConversion,
        roas: asset.roas,
        adsAffected: 1,
        adIds: [asset.adId],
        campaign: asset.campaign,
        adGroup: asset.adGroup,
      };
    } else {
      // Aggregate with existing
      existing.impressions += asset.impressions;
      existing.clicks += asset.clicks;
      existing.conversions += asset.conversions;
      existing.cost += asset.cost;
      existing.revenue += asset.revenue;
      existing.adsAffected += 1;
      existing.adIds.push(asset.adId);

      // Recalculate derived metrics
      existing.ctr = existing.impressions > 0
        ? (existing.clicks / existing.impressions) * 100
        : 0;
      existing.cvr = existing.clicks > 0
        ? (existing.conversions / existing.clicks) * 100
        : 0;
      existing.cpc = existing.clicks > 0
        ? existing.cost / existing.clicks
        : 0;
      existing.cpa = existing.conversions > 0
        ? existing.cost / existing.conversions
        : 0;
      existing.costPerConversion = existing.cpa;
      existing.revenuePerConversion = existing.conversions > 0
        ? existing.revenue / existing.conversions
        : 0;
      existing.roas = existing.cost > 0
        ? existing.revenue / existing.cost
        : 0;
    }
  });

  return aggregated;
}

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load assets data from backend API on mount and when date range changes
  useEffect(() => {
    async function loadAssetsData() {
      // Set loading state
      dispatch({ type: "SET_LOADING_ASSETS", payload: true });

      try {
        // Format dates for API (YYYY-MM-DD)
        const startDate = formatDateForAPI(state.dateRange.startDate);
        const endDate = formatDateForAPI(state.dateRange.endDate);

        const params = new URLSearchParams({
          start: startDate,
          end: endDate,
        });

        const response = await fetch(`http://localhost:3001/api/assets?${params}`);
        const data = await response.json();

        // Backend already returns data in the correct Asset format
        const assets: Asset[] = data.assets;

        console.log('📊 Loaded assets from backend:', {
          totalAssets: assets.length,
          dateRange: `${startDate} to ${endDate}`,
          sampleAssets: assets.slice(0, 5).map(a => ({
            id: a.id,
            text: a.assetText,
            assetTextId: a.assetTextId,
            adId: a.adId
          })),
          // Show duplicate text examples
          duplicateExample: assets.filter(a => a.assetText === assets[0]?.assetText)
        });

        dispatch({
          type: "LOAD_MOCK_DATA",
          payload: {
            assets,
          },
        });

        console.log(
          `✅ Loaded ${assets.length} assets from backend API for ${startDate} to ${endDate} (includes 1 headline : many ads relationship)`
        );
      } catch (error) {
        console.error("❌ Failed to load assets from backend:", error);
      } finally {
        // Clear loading state
        dispatch({ type: "SET_LOADING_ASSETS", payload: false });
      }
    }

    loadAssetsData();
  }, [state.dateRange]);

  const actions = useMemo<AppActions>(
    () => ({
      setThresholds: (thresholds) =>
        dispatch({ type: "SET_THRESHOLDS", payload: thresholds }),

      setCurrentStep: (step) =>
        dispatch({ type: "SET_CURRENT_STEP", payload: step }),

      setCurrentTab: (tab) =>
        dispatch({ type: "SET_CURRENT_TAB", payload: tab }),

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

      openConfirmationModal: (action, headlineId) =>
        dispatch({
          type: "OPEN_CONFIRMATION_MODAL",
          payload: { action, headlineId },
        }),

      closeConfirmationModal: () =>
        dispatch({ type: "CLOSE_CONFIRMATION_MODAL" }),

      // Filter actions (Story 3.6.3)
      addFilter: (filter) => dispatch({ type: "ADD_FILTER", payload: filter }),

      removeFilter: (filterId) =>
        dispatch({ type: "REMOVE_FILTER", payload: filterId }),

      updateFilter: (filterId, updates) =>
        dispatch({ type: "UPDATE_FILTER", payload: { filterId, updates } }),

      clearAllFilters: () => dispatch({ type: "CLEAR_ALL_FILTERS" }),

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

      // Story 9.1 - Replacement flow actions
      setSelectedMetric: (metric) =>
        dispatch({ type: "SET_SELECTED_METRIC", payload: metric }),

      setSelectedAssetIds: (assetIds) =>
        dispatch({ type: "SET_SELECTED_ASSET_IDS", payload: assetIds }),

      setBulkSuggestions: (suggestions) =>
        dispatch({ type: "SET_BULK_SUGGESTIONS", payload: suggestions }),

      // Story 8.1 - Date Range actions
      setDateRange: (dateRange) =>
        dispatch({ type: "SET_DATE_RANGE", payload: dateRange }),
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
