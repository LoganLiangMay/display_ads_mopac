import { createContext, useContext, useReducer, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { AppState, AppActions, ThresholdConfig, Message } from '../types';

// Action types
type Action =
  | { type: 'SET_THRESHOLDS'; payload: ThresholdConfig }
  | { type: 'SET_CURRENT_STEP'; payload: -1 | 0 | 1 | 2 | 3 }
  | { type: 'SET_CURRENT_TAB'; payload: 'lowPerformers' | 'highPerformers' }
  | { type: 'SET_CURRENT_VIEW'; payload: 'category' | 'asset' }
  | { type: 'SET_SELECTED_CATEGORY'; payload: string | null }
  | { type: 'TOGGLE_HEADLINE_SELECTION'; payload: string }
  | { type: 'SET_SELECTED_HEADLINES'; payload: string[] }
  | { type: 'SET_SUGGESTION'; payload: { headlineId: string; suggestion: string } }
  | { type: 'SET_LOADING_SUGGESTION'; payload: { headlineId: string; loading: boolean } }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'ADD_VARIANT'; payload: { headlineId: string; variant: string } }
  | { type: 'SET_BRAINSTORM_SUGGESTIONS'; payload: string[] }
  | { type: 'OPEN_CONFIRMATION_MODAL'; payload: { action: 'apply' | 'test'; headlineId: string } }
  | { type: 'CLOSE_CONFIRMATION_MODAL' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'ADD_CHAT_MESSAGE'; payload: Message }
  | { type: 'CLEAR_CHAT_HISTORY' };

// Initial state
const initialState: AppState = {
  thresholds: {
    lowPerformers: { minOpportunities: 100, maxEfficiency: 0.5 },
    highPerformers: { minOpportunities: 100, minEfficiency: 0.8 },
  },
  currentTab: 'lowPerformers',
  currentView: 'category',
  currentStep: -1, // TEMPORARY: Set to -1 to test CategoryDefinition (Story 3.5.1)
  performanceData: null,
  loadingPerformanceReport: false,
  selectedCategory: null,
  selectedHeadlines: [],
  activeFilters: [],
  suggestions: {},
  loadingSuggestions: {},
  variants: {},
  conversationHistory: [],
  brainstormSuggestions: [],
  isSidebarOpen: true,
  chatMessages: [],
  isConfirmationModalOpen: false,
  confirmationAction: null,
  confirmationHeadline: null,
};

// Reducer function
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_THRESHOLDS':
      return { ...state, thresholds: action.payload };

    case 'SET_CURRENT_STEP':
      return { ...state, currentStep: action.payload };

    case 'SET_CURRENT_TAB':
      return { ...state, currentTab: action.payload };

    case 'SET_CURRENT_VIEW':
      return { ...state, currentView: action.payload };

    case 'SET_SELECTED_CATEGORY':
      return { ...state, selectedCategory: action.payload };

    case 'TOGGLE_HEADLINE_SELECTION':
      return {
        ...state,
        selectedHeadlines: state.selectedHeadlines.includes(action.payload)
          ? state.selectedHeadlines.filter((id) => id !== action.payload)
          : [...state.selectedHeadlines, action.payload],
      };

    case 'SET_SELECTED_HEADLINES':
      return { ...state, selectedHeadlines: action.payload };

    case 'SET_SUGGESTION':
      return {
        ...state,
        suggestions: {
          ...state.suggestions,
          [action.payload.headlineId]: action.payload.suggestion,
        },
      };

    case 'SET_LOADING_SUGGESTION':
      return {
        ...state,
        loadingSuggestions: {
          ...state.loadingSuggestions,
          [action.payload.headlineId]: action.payload.loading,
        },
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        conversationHistory: [...state.conversationHistory, action.payload],
      };

    case 'ADD_VARIANT':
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

    case 'SET_BRAINSTORM_SUGGESTIONS':
      return {
        ...state,
        brainstormSuggestions: action.payload,
      };

    case 'OPEN_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: true,
        confirmationAction: action.payload.action,
        confirmationHeadline: action.payload.headlineId,
      };

    case 'CLOSE_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: false,
        confirmationAction: null,
        confirmationHeadline: null,
      };

    case 'TOGGLE_SIDEBAR':
      console.log(`🔄 Sidebar toggled: ${state.isSidebarOpen ? 'closed' : 'open'}`);
      return {
        ...state,
        isSidebarOpen: !state.isSidebarOpen,
      };

    case 'ADD_CHAT_MESSAGE':
      console.log(
        `${action.payload.role === 'user' ? '💬' : '🤖'} ${
          action.payload.role === 'user' ? 'User' : 'AI'
        } message added: "${action.payload.content.substring(0, 50)}..."`
      );
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload],
      };

    case 'CLEAR_CHAT_HISTORY':
      console.log('🧹 Chat history cleared');
      return {
        ...state,
        chatMessages: [],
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

  const actions = useMemo<AppActions>(
    () => ({
      setThresholds: (thresholds) =>
        dispatch({ type: 'SET_THRESHOLDS', payload: thresholds }),

      setCurrentStep: (step) =>
        dispatch({ type: 'SET_CURRENT_STEP', payload: step }),

      setCurrentTab: (tab) =>
        dispatch({ type: 'SET_CURRENT_TAB', payload: tab }),

      setCurrentView: (view) =>
        dispatch({ type: 'SET_CURRENT_VIEW', payload: view }),

      setSelectedCategory: (category) =>
        dispatch({ type: 'SET_SELECTED_CATEGORY', payload: category }),

      toggleHeadlineSelection: (id) =>
        dispatch({ type: 'TOGGLE_HEADLINE_SELECTION', payload: id }),

      setSelectedHeadlines: (ids) =>
        dispatch({ type: 'SET_SELECTED_HEADLINES', payload: ids }),

      setSuggestion: (headlineId, suggestion) =>
        dispatch({ type: 'SET_SUGGESTION', payload: { headlineId, suggestion } }),

      addMessage: (message) =>
        dispatch({ type: 'ADD_MESSAGE', payload: message }),

      setLoadingSuggestion: (headlineId, loading) =>
        dispatch({ type: 'SET_LOADING_SUGGESTION', payload: { headlineId, loading } }),

      addVariant: (headlineId, variant) =>
        dispatch({ type: 'ADD_VARIANT', payload: { headlineId, variant } }),

      setBrainstormSuggestions: (suggestions) =>
        dispatch({ type: 'SET_BRAINSTORM_SUGGESTIONS', payload: suggestions }),

      openConfirmationModal: (action, headlineId) =>
        dispatch({ type: 'OPEN_CONFIRMATION_MODAL', payload: { action, headlineId } }),

      closeConfirmationModal: () =>
        dispatch({ type: 'CLOSE_CONFIRMATION_MODAL' }),

      toggleSidebar: () =>
        dispatch({ type: 'TOGGLE_SIDEBAR' }),

      addChatMessage: (message) =>
        dispatch({ type: 'ADD_CHAT_MESSAGE', payload: message }),

      clearChatHistory: () =>
        dispatch({ type: 'CLEAR_CHAT_HISTORY' }),

      // Filter actions (stubs - not implemented)
      addFilter: () => {},
      removeFilter: () => {},
      updateFilter: () => {},
      clearAllFilters: () => {},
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
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
