# State Management Strategy

**Version:** 2.0
**Updated:** 2025-11-04 (Tabbed Step 1 flow redesign)

---

## React Context Structure

We use **React Context API** for global state (sufficient for MVP scope).

**File:** `frontend/src/contexts/AppContext.tsx`

```typescript
interface AppState {
  // Step navigation (0 → 1 → 2 → 3)
  currentStep: 0 | 1 | 2 | 3;

  // Step 0: Thresholds configuration
  thresholds: ThresholdConfig;
  isGeneratingReport: boolean;

  // Step 1: Performance report (tabbed navigation)
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Step 2: Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>; // headlineId -> variants

  // Brainstorm (Path D)
  brainstormHistory: Message[];
  activeBrainstormHeadlineId: string | null;
  brainstormStreaming: boolean;
  brainstormCurrentMessage: string;
  brainstormSuggestions: string[];

  // Step 3: Confirmation modal
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}

interface AppActions {
  // Step navigation
  goToStep: (step: 0 | 1 | 2 | 3) => void;

  // Step 0: Thresholds
  setThresholds: (thresholds: ThresholdConfig) => void;
  setGeneratingReport: (loading: boolean) => void;

  // Step 1: Performance report navigation
  setPerformanceData: (data: PerformanceReport) => void;
  setLoadingPerformanceReport: (loading: boolean) => void;
  setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') => void;
  setCurrentView: (view: 'category' | 'asset') => void;
  setSelectedCategory: (category: string | null) => void;
  setSelectedHeadlines: (ids: string[]) => void;
  toggleHeadlineSelection: (id: string) => void;

  // Step 2: Suggestions
  setSuggestion: (headlineId: string, suggestion: string) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;

  // Variants
  setVariants: (headlineId: string, variants: string[]) => void;

  // Brainstorm
  addBrainstormMessage: (message: Message) => void;
  clearBrainstormHistory: () => void;
  setBrainstormStreaming: (streaming: boolean) => void;
  setBrainstormCurrentMessage: (message: string) => void;
  setBrainstormSuggestions: (suggestions: string[]) => void;

  // Modals
  openConfirmationModal: (action: 'apply' | 'test', headline: string) => void;
  closeConfirmationModal: () => void;
}

type AppContextType = AppState & AppActions;
```

---

## Type Definitions

```typescript
// Thresholds (Step 0)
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

// Performance Report (Step 1)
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

export interface CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

export interface HeadlineData {
  id: string;
  category: string;
  adId: string;             // Ad ID this asset instance belongs to
  adGroup: string;          // Ad group this asset instance belongs to
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Chat (Path D)
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
```

---

## Context Provider Setup

```typescript
const initialState: AppState = {
  // Step navigation
  currentStep: 0,

  // Step 0: Thresholds
  thresholds: {
    lowPerformers: { minOpportunities: 1000, maxEfficiency: 60 },
    highPerformers: { minOpportunities: 1000, minEfficiency: 80 }
  },
  isGeneratingReport: false,

  // Step 1: Performance report
  performanceData: null,
  loadingPerformanceReport: false,
  currentTab: 'lowPerformers',
  currentView: 'category',
  selectedCategory: null,
  selectedHeadlines: [],

  // Step 2: Suggestions
  suggestions: {},
  loadingSuggestions: {},

  // Variants
  variants: {},

  // Brainstorm
  brainstormHistory: [],
  activeBrainstormHeadlineId: null,
  brainstormStreaming: false,
  brainstormCurrentMessage: '',
  brainstormSuggestions: [],

  // Step 3: Confirmation
  isConfirmationModalOpen: false,
  confirmationAction: null,
  confirmationHeadline: null
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const actions = useMemo(() => ({
    // Step navigation
    goToStep: (step: 0 | 1 | 2 | 3) =>
      dispatch({ type: 'SET_STEP', payload: step }),

    // Step 0: Thresholds
    setThresholds: (thresholds: ThresholdConfig) =>
      dispatch({ type: 'SET_THRESHOLDS', payload: thresholds }),
    setGeneratingReport: (loading: boolean) =>
      dispatch({ type: 'SET_GENERATING_REPORT', payload: loading }),

    // Step 1: Performance report
    setPerformanceData: (data: PerformanceReport) =>
      dispatch({ type: 'SET_PERFORMANCE_DATA', payload: data }),
    setLoadingPerformanceReport: (loading: boolean) =>
      dispatch({ type: 'SET_LOADING_PERFORMANCE_REPORT', payload: loading }),
    setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') =>
      dispatch({ type: 'SET_CURRENT_TAB', payload: tab }),
    setCurrentView: (view: 'category' | 'asset') =>
      dispatch({ type: 'SET_CURRENT_VIEW', payload: view }),
    setSelectedCategory: (category: string | null) =>
      dispatch({ type: 'SET_SELECTED_CATEGORY', payload: category }),
    setSelectedHeadlines: (ids: string[]) =>
      dispatch({ type: 'SET_SELECTED_HEADLINES', payload: ids }),
    toggleHeadlineSelection: (id: string) =>
      dispatch({ type: 'TOGGLE_HEADLINE_SELECTION', payload: id }),

    // Step 2: Suggestions
    setSuggestion: (headlineId: string, suggestion: string) =>
      dispatch({ type: 'SET_SUGGESTION', payload: { headlineId, suggestion } }),
    setLoadingSuggestion: (headlineId: string, loading: boolean) =>
      dispatch({ type: 'SET_LOADING_SUGGESTION', payload: { headlineId, loading } }),

    // Variants
    setVariants: (headlineId: string, variants: string[]) =>
      dispatch({ type: 'SET_VARIANTS', payload: { headlineId, variants } }),

    // Brainstorm
    addBrainstormMessage: (message: Message) =>
      dispatch({ type: 'ADD_BRAINSTORM_MESSAGE', payload: message }),
    clearBrainstormHistory: () =>
      dispatch({ type: 'CLEAR_BRAINSTORM_HISTORY' }),
    setBrainstormStreaming: (streaming: boolean) =>
      dispatch({ type: 'SET_BRAINSTORM_STREAMING', payload: streaming }),
    setBrainstormCurrentMessage: (message: string) =>
      dispatch({ type: 'SET_BRAINSTORM_CURRENT_MESSAGE', payload: message }),
    setBrainstormSuggestions: (suggestions: string[]) =>
      dispatch({ type: 'SET_BRAINSTORM_SUGGESTIONS', payload: suggestions }),

    // Modals
    openConfirmationModal: (action: 'apply' | 'test', headline: string) =>
      dispatch({ type: 'OPEN_CONFIRMATION_MODAL', payload: { action, headline } }),
    closeConfirmationModal: () =>
      dispatch({ type: 'CLOSE_CONFIRMATION_MODAL' })
  }), []);

  return (
    <AppContext.Provider value={{ ...state, ...actions }}>
      {children}
    </AppContext.Provider>
  );
}
```

---

## Reducer Implementation

```typescript
type AppAction =
  | { type: 'SET_STEP'; payload: 0 | 1 | 2 | 3 }
  | { type: 'SET_THRESHOLDS'; payload: ThresholdConfig }
  | { type: 'SET_GENERATING_REPORT'; payload: boolean }
  | { type: 'SET_PERFORMANCE_DATA'; payload: PerformanceReport }
  | { type: 'SET_LOADING_PERFORMANCE_REPORT'; payload: boolean }
  | { type: 'SET_CURRENT_TAB'; payload: 'lowPerformers' | 'highPerformers' }
  | { type: 'SET_CURRENT_VIEW'; payload: 'category' | 'asset' }
  | { type: 'SET_SELECTED_CATEGORY'; payload: string | null }
  | { type: 'SET_SELECTED_HEADLINES'; payload: string[] }
  | { type: 'TOGGLE_HEADLINE_SELECTION'; payload: string }
  | { type: 'SET_SUGGESTION'; payload: { headlineId: string; suggestion: string } }
  | { type: 'SET_LOADING_SUGGESTION'; payload: { headlineId: string; loading: boolean } }
  | { type: 'SET_VARIANTS'; payload: { headlineId: string; variants: string[] } }
  | { type: 'ADD_BRAINSTORM_MESSAGE'; payload: Message }
  | { type: 'CLEAR_BRAINSTORM_HISTORY' }
  | { type: 'SET_BRAINSTORM_STREAMING'; payload: boolean }
  | { type: 'SET_BRAINSTORM_CURRENT_MESSAGE'; payload: string }
  | { type: 'SET_BRAINSTORM_SUGGESTIONS'; payload: string[] }
  | { type: 'OPEN_CONFIRMATION_MODAL'; payload: { action: 'apply' | 'test'; headline: string } }
  | { type: 'CLOSE_CONFIRMATION_MODAL' };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // Step navigation
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };

    // Step 0: Thresholds
    case 'SET_THRESHOLDS':
      return { ...state, thresholds: action.payload };
    case 'SET_GENERATING_REPORT':
      return { ...state, isGeneratingReport: action.payload };

    // Step 1: Performance report
    case 'SET_PERFORMANCE_DATA':
      return { ...state, performanceData: action.payload };
    case 'SET_LOADING_PERFORMANCE_REPORT':
      return { ...state, loadingPerformanceReport: action.payload };
    case 'SET_CURRENT_TAB':
      return { ...state, currentTab: action.payload };
    case 'SET_CURRENT_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_SELECTED_CATEGORY':
      return {
        ...state,
        selectedCategory: action.payload,
        // Auto-switch to Asset View when category selected
        currentView: action.payload ? 'asset' : state.currentView
      };
    case 'SET_SELECTED_HEADLINES':
      return { ...state, selectedHeadlines: action.payload };
    case 'TOGGLE_HEADLINE_SELECTION':
      return {
        ...state,
        selectedHeadlines: state.selectedHeadlines.includes(action.payload)
          ? state.selectedHeadlines.filter(id => id !== action.payload)
          : [...state.selectedHeadlines, action.payload]
      };

    // Step 2: Suggestions
    case 'SET_SUGGESTION':
      return {
        ...state,
        suggestions: {
          ...state.suggestions,
          [action.payload.headlineId]: action.payload.suggestion
        }
      };
    case 'SET_LOADING_SUGGESTION':
      return {
        ...state,
        loadingSuggestions: {
          ...state.loadingSuggestions,
          [action.payload.headlineId]: action.payload.loading
        }
      };

    // Variants
    case 'SET_VARIANTS':
      return {
        ...state,
        variants: {
          ...state.variants,
          [action.payload.headlineId]: action.payload.variants
        }
      };

    // Brainstorm
    case 'ADD_BRAINSTORM_MESSAGE':
      return {
        ...state,
        brainstormHistory: [...state.brainstormHistory, action.payload]
      };
    case 'CLEAR_BRAINSTORM_HISTORY':
      return { ...state, brainstormHistory: [] };
    case 'SET_BRAINSTORM_STREAMING':
      return { ...state, brainstormStreaming: action.payload };
    case 'SET_BRAINSTORM_CURRENT_MESSAGE':
      return { ...state, brainstormCurrentMessage: action.payload };
    case 'SET_BRAINSTORM_SUGGESTIONS':
      return { ...state, brainstormSuggestions: action.payload };

    // Step 3: Confirmation
    case 'OPEN_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: true,
        confirmationAction: action.payload.action,
        confirmationHeadline: action.payload.headline
      };
    case 'CLOSE_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: false,
        confirmationAction: null,
        confirmationHeadline: null
      };

    default:
      return state;
  }
}
```

---

## State Behavior Notes

### Step 1: Tabbed Navigation State Management

**Category Click Behavior:**
- When user clicks a category in Category View:
  1. `selectedCategory` is set to the clicked category
  2. `currentView` auto-switches to 'asset'
  3. Asset View table filters to show only that category's headlines

**Tab Switching Behavior:**
- `selectedHeadlines` persists across tab switches (Low/High Performers)
- `currentView` persists across tab switches
- `selectedCategory` persists (filter remains active when switching tabs)

**Clear Filter:**
- User can clear category filter by clicking "✕" on the filter badge
- Sets `selectedCategory` back to `null`
- Asset View shows all headlines again

### Selection Management

**Multi-Select:**
- `selectedHeadlines` is an array of headline IDs
- `toggleHeadlineSelection` adds/removes IDs from the array
- Selections persist across all navigation (tabs, views, steps)

**Select All:**
- Component-level logic (not in global state)
- Selects all visible headlines in current filtered view

---

## State Persistence

**YOLO Mode:** No localStorage or backend persistence needed. State is ephemeral (resets on page refresh).

If persistence is added later:
- Use `localStorage` for:
  - `thresholds` (save last-used values)
  - `selectedHeadlines` (restore selections on refresh)
  - `currentTab`, `currentView` (restore navigation state)
- Debounce writes (avoid excessive saves)
- Restore on mount via `useEffect` in AppProvider

---

## Performance Considerations

**Large State Objects:**
- `performanceData` can contain 200+ headlines
- Use React.memo for expensive components (AssetViewTable)
- Consider virtualization (react-window) if performance degrades

**Frequent Updates:**
- `selectedHeadlines` updates on every checkbox click
- Use `toggleHeadlineSelection` for efficient array updates
- Avoid recomputing derived data in renders (use useMemo)

**Streaming State:**
- `brainstormCurrentMessage` updates rapidly during streaming
- Only BrainstormChat component subscribes to this state
- Isolated updates don't trigger full app re-renders

---

**End of State Management Strategy Document**

**Status:** ✅ Updated for Tabbed Step 1 Flow
**Version:** 2.0
**Next:** Update api-specifications.md
