# State Management Strategy

**Project:** Marin Software - Ad Copy Optimization Tool
**Version:** 1.0
**Date:** 2025-11-04

---

## Overview

This document defines the complete state management architecture using **React Context API**. We chose Context over Redux/Zustand for simplicity and because the app's state complexity doesn't warrant external state management libraries.

---

## Why React Context?

**Decision Rationale:**

| Consideration | Context API | Redux/Zustand |
|---------------|-------------|---------------|
| **Learning curve** | Minimal (built-in) | Moderate |
| **Bundle size** | 0 KB (built-in) | +3-8 KB |
| **Boilerplate** | Low | Medium-High |
| **DevTools** | React DevTools | Dedicated tools |
| **Use case fit** | Perfect for this scope | Overkill |

**Verdict:** Context API is sufficient for MVP with 4-5 pieces of global state.

---

## Global State Structure

### AppContext Schema

**File:** `frontend/src/contexts/AppContext.tsx`

```typescript
export interface AppState {
  // ========== Navigation ==========
  currentStep: 2 | 3 | 4;

  // ========== Headlines Data ==========
  headlines: Headline[];
  loadingHeadlines: boolean;
  headlinesError: string | null;

  // ========== Selection State ==========
  selectedHeadlineIds: string[];

  // ========== Suggestions (Path A) ==========
  suggestions: Record<string, string>; // headlineId -> suggestion text
  loadingSuggestions: Record<string, boolean>; // headlineId -> loading state
  suggestionsErrors: Record<string, string>; // headlineId -> error message

  // ========== Variants (Path C) ==========
  variants: Record<string, string[]>; // headlineId -> array of 5 variants
  loadingVariants: Record<string, boolean>;
  variantsErrors: Record<string, string>;

  // ========== Brainstorm (Path D) ==========
  activeBrainstormHeadlineId: string | null; // Which headline is being brainstormed
  brainstormHistory: Message[]; // Conversation history
  brainstormStreaming: boolean;
  brainstormCurrentMessage: string; // Current streaming message
  brainstormSuggestions: string[]; // Suggestions from current conversation
  brainstormError: string | null;

  // ========== Confirmation Modal ==========
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
```

**State Size Estimate:** ~50-100 KB in memory (1000 headlines + metadata)

---

## Actions & Reducers

### Action Types

```typescript
type AppAction =
  // Navigation
  | { type: 'SET_STEP'; payload: 2 | 3 | 4 }

  // Headlines
  | { type: 'SET_HEADLINES'; payload: Headline[] }
  | { type: 'SET_LOADING_HEADLINES'; payload: boolean }
  | { type: 'SET_HEADLINES_ERROR'; payload: string | null }

  // Selection
  | { type: 'TOGGLE_SELECTION'; payload: string } // headlineId
  | { type: 'SET_SELECTED_IDS'; payload: string[] }

  // Suggestions
  | { type: 'SET_SUGGESTION'; payload: { headlineId: string; suggestion: string } }
  | { type: 'SET_LOADING_SUGGESTION'; payload: { headlineId: string; loading: boolean } }
  | { type: 'SET_SUGGESTION_ERROR'; payload: { headlineId: string; error: string } }

  // Variants
  | { type: 'SET_VARIANTS'; payload: { headlineId: string; variants: string[] } }
  | { type: 'SET_LOADING_VARIANTS'; payload: { headlineId: string; loading: boolean } }
  | { type: 'SET_VARIANTS_ERROR'; payload: { headlineId: string; error: string } }

  // Brainstorm
  | { type: 'START_BRAINSTORM'; payload: string } // headlineId
  | { type: 'END_BRAINSTORM' }
  | { type: 'ADD_BRAINSTORM_MESSAGE'; payload: Message }
  | { type: 'SET_BRAINSTORM_STREAMING'; payload: boolean }
  | { type: 'SET_BRAINSTORM_CURRENT_MESSAGE'; payload: string }
  | { type: 'SET_BRAINSTORM_SUGGESTIONS'; payload: string[] }
  | { type: 'SET_BRAINSTORM_ERROR'; payload: string | null }
  | { type: 'CLEAR_BRAINSTORM_HISTORY' }

  // Confirmation Modal
  | { type: 'OPEN_CONFIRMATION_MODAL'; payload: { action: 'apply' | 'test'; headline: string } }
  | { type: 'CLOSE_CONFIRMATION_MODAL' };
```

### Reducer Implementation

```typescript
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // ========== Navigation ==========
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };

    // ========== Headlines ==========
    case 'SET_HEADLINES':
      return { ...state, headlines: action.payload, loadingHeadlines: false };

    case 'SET_LOADING_HEADLINES':
      return { ...state, loadingHeadlines: action.payload };

    case 'SET_HEADLINES_ERROR':
      return { ...state, headlinesError: action.payload, loadingHeadlines: false };

    // ========== Selection ==========
    case 'TOGGLE_SELECTION': {
      const id = action.payload;
      const isSelected = state.selectedHeadlineIds.includes(id);
      return {
        ...state,
        selectedHeadlineIds: isSelected
          ? state.selectedHeadlineIds.filter(hId => hId !== id)
          : [...state.selectedHeadlineIds, id],
      };
    }

    case 'SET_SELECTED_IDS':
      return { ...state, selectedHeadlineIds: action.payload };

    // ========== Suggestions ==========
    case 'SET_SUGGESTION':
      return {
        ...state,
        suggestions: {
          ...state.suggestions,
          [action.payload.headlineId]: action.payload.suggestion,
        },
        loadingSuggestions: {
          ...state.loadingSuggestions,
          [action.payload.headlineId]: false,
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

    case 'SET_SUGGESTION_ERROR':
      return {
        ...state,
        suggestionsErrors: {
          ...state.suggestionsErrors,
          [action.payload.headlineId]: action.payload.error,
        },
        loadingSuggestions: {
          ...state.loadingSuggestions,
          [action.payload.headlineId]: false,
        },
      };

    // ========== Variants ==========
    case 'SET_VARIANTS':
      return {
        ...state,
        variants: {
          ...state.variants,
          [action.payload.headlineId]: action.payload.variants,
        },
        loadingVariants: {
          ...state.loadingVariants,
          [action.payload.headlineId]: false,
        },
      };

    case 'SET_LOADING_VARIANTS':
      return {
        ...state,
        loadingVariants: {
          ...state.loadingVariants,
          [action.payload.headlineId]: action.payload.loading,
        },
      };

    case 'SET_VARIANTS_ERROR':
      return {
        ...state,
        variantsErrors: {
          ...state.variantsErrors,
          [action.payload.headlineId]: action.payload.error,
        },
        loadingVariants: {
          ...state.loadingVariants,
          [action.payload.headlineId]: false,
        },
      };

    // ========== Brainstorm ==========
    case 'START_BRAINSTORM':
      return {
        ...state,
        activeBrainstormHeadlineId: action.payload,
        brainstormHistory: [],
        brainstormSuggestions: [],
        brainstormError: null,
      };

    case 'END_BRAINSTORM':
      return {
        ...state,
        activeBrainstormHeadlineId: null,
        brainstormHistory: [],
        brainstormCurrentMessage: '',
        brainstormSuggestions: [],
        brainstormStreaming: false,
      };

    case 'ADD_BRAINSTORM_MESSAGE':
      return {
        ...state,
        brainstormHistory: [...state.brainstormHistory, action.payload],
      };

    case 'SET_BRAINSTORM_STREAMING':
      return { ...state, brainstormStreaming: action.payload };

    case 'SET_BRAINSTORM_CURRENT_MESSAGE':
      return { ...state, brainstormCurrentMessage: action.payload };

    case 'SET_BRAINSTORM_SUGGESTIONS':
      return { ...state, brainstormSuggestions: action.payload };

    case 'SET_BRAINSTORM_ERROR':
      return { ...state, brainstormError: action.payload, brainstormStreaming: false };

    case 'CLEAR_BRAINSTORM_HISTORY':
      return {
        ...state,
        brainstormHistory: [],
        brainstormCurrentMessage: '',
        brainstormSuggestions: [],
      };

    // ========== Confirmation Modal ==========
    case 'OPEN_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: true,
        confirmationAction: action.payload.action,
        confirmationHeadline: action.payload.headline,
      };

    case 'CLOSE_CONFIRMATION_MODAL':
      return {
        ...state,
        isConfirmationModalOpen: false,
        confirmationAction: null,
        confirmationHeadline: null,
      };

    default:
      return state;
  }
}
```

---

## Context Provider

### AppProvider Component

```typescript
import React, { createContext, useContext, useReducer, useMemo, ReactNode } from 'react';
import { Headline } from '../types';

const initialState: AppState = {
  currentStep: 2,
  headlines: [],
  loadingHeadlines: false,
  headlinesError: null,
  selectedHeadlineIds: [],
  suggestions: {},
  loadingSuggestions: {},
  suggestionsErrors: {},
  variants: {},
  loadingVariants: {},
  variantsErrors: {},
  activeBrainstormHeadlineId: null,
  brainstormHistory: [],
  brainstormStreaming: false,
  brainstormCurrentMessage: '',
  brainstormSuggestions: [],
  brainstormError: null,
  isConfirmationModalOpen: false,
  confirmationAction: null,
  confirmationHeadline: null,
};

// Create context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook to use context
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
```

---

## Custom Hooks (Action Creators)

### useAppActions Hook

Create a custom hook that provides action creators:

**File:** `frontend/src/hooks/useAppActions.ts`

```typescript
import { useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { Headline, Message } from '../types';

export function useAppActions() {
  const { dispatch } = useAppContext();

  // Navigation
  const goToStep = useCallback((step: 2 | 3 | 4) => {
    dispatch({ type: 'SET_STEP', payload: step });
  }, [dispatch]);

  // Headlines
  const setHeadlines = useCallback((headlines: Headline[]) => {
    dispatch({ type: 'SET_HEADLINES', payload: headlines });
  }, [dispatch]);

  const setLoadingHeadlines = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING_HEADLINES', payload: loading });
  }, [dispatch]);

  const setHeadlinesError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_HEADLINES_ERROR', payload: error });
  }, [dispatch]);

  // Selection
  const toggleHeadlineSelection = useCallback((headlineId: string) => {
    dispatch({ type: 'TOGGLE_SELECTION', payload: headlineId });
  }, [dispatch]);

  const setSelectedIds = useCallback((ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_IDS', payload: ids });
  }, [dispatch]);

  // Suggestions
  const setSuggestion = useCallback((headlineId: string, suggestion: string) => {
    dispatch({ type: 'SET_SUGGESTION', payload: { headlineId, suggestion } });
  }, [dispatch]);

  const setLoadingSuggestion = useCallback((headlineId: string, loading: boolean) => {
    dispatch({ type: 'SET_LOADING_SUGGESTION', payload: { headlineId, loading } });
  }, [dispatch]);

  const setSuggestionError = useCallback((headlineId: string, error: string) => {
    dispatch({ type: 'SET_SUGGESTION_ERROR', payload: { headlineId, error } });
  }, [dispatch]);

  // Variants
  const setVariants = useCallback((headlineId: string, variants: string[]) => {
    dispatch({ type: 'SET_VARIANTS', payload: { headlineId, variants } });
  }, [dispatch]);

  const setLoadingVariants = useCallback((headlineId: string, loading: boolean) => {
    dispatch({ type: 'SET_LOADING_VARIANTS', payload: { headlineId, loading } });
  }, [dispatch]);

  const setVariantsError = useCallback((headlineId: string, error: string) => {
    dispatch({ type: 'SET_VARIANTS_ERROR', payload: { headlineId, error } });
  }, [dispatch]);

  // Brainstorm
  const startBrainstorm = useCallback((headlineId: string) => {
    dispatch({ type: 'START_BRAINSTORM', payload: headlineId });
  }, [dispatch]);

  const endBrainstorm = useCallback(() => {
    dispatch({ type: 'END_BRAINSTORM' });
  }, [dispatch]);

  const addBrainstormMessage = useCallback((message: Message) => {
    dispatch({ type: 'ADD_BRAINSTORM_MESSAGE', payload: message });
  }, [dispatch]);

  const setBrainstormStreaming = useCallback((streaming: boolean) => {
    dispatch({ type: 'SET_BRAINSTORM_STREAMING', payload: streaming });
  }, [dispatch]);

  const setBrainstormCurrentMessage = useCallback((message: string) => {
    dispatch({ type: 'SET_BRAINSTORM_CURRENT_MESSAGE', payload: message });
  }, [dispatch]);

  const setBrainstormSuggestions = useCallback((suggestions: string[]) => {
    dispatch({ type: 'SET_BRAINSTORM_SUGGESTIONS', payload: suggestions });
  }, [dispatch]);

  const setBrainstormError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_BRAINSTORM_ERROR', payload: error });
  }, [dispatch]);

  const clearBrainstormHistory = useCallback(() => {
    dispatch({ type: 'CLEAR_BRAINSTORM_HISTORY' });
  }, [dispatch]);

  // Confirmation Modal
  const openConfirmationModal = useCallback((action: 'apply' | 'test', headline: string) => {
    dispatch({ type: 'OPEN_CONFIRMATION_MODAL', payload: { action, headline } });
  }, [dispatch]);

  const closeConfirmationModal = useCallback(() => {
    dispatch({ type: 'CLOSE_CONFIRMATION_MODAL' });
  }, [dispatch]);

  return {
    goToStep,
    setHeadlines,
    setLoadingHeadlines,
    setHeadlinesError,
    toggleHeadlineSelection,
    setSelectedIds,
    setSuggestion,
    setLoadingSuggestion,
    setSuggestionError,
    setVariants,
    setLoadingVariants,
    setVariantsError,
    startBrainstorm,
    endBrainstorm,
    addBrainstormMessage,
    setBrainstormStreaming,
    setBrainstormCurrentMessage,
    setBrainstormSuggestions,
    setBrainstormError,
    clearBrainstormHistory,
    openConfirmationModal,
    closeConfirmationModal,
  };
}
```

---

## Usage in Components

### Example: LowPerformersTable

```typescript
import { useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { fetchHeadlines } from '../api/client';

export function LowPerformersTable() {
  const { state } = useAppContext();
  const actions = useAppActions();

  // Fetch headlines on mount
  useEffect(() => {
    const loadHeadlines = async () => {
      actions.setLoadingHeadlines(true);
      try {
        const data = await fetchHeadlines('low_performers');
        actions.setHeadlines(data.headlines);
      } catch (error) {
        actions.setHeadlinesError(error.message);
      }
    };

    loadHeadlines();
  }, []);

  return (
    <div>
      {state.loadingHeadlines && <LoadingSpinner />}
      {state.headlinesError && <ErrorMessage>{state.headlinesError}</ErrorMessage>}

      <Table>
        {state.headlines.map(headline => (
          <TableRow key={headline.id}>
            <Checkbox
              checked={state.selectedHeadlineIds.includes(headline.id)}
              onCheckedChange={() => actions.toggleHeadlineSelection(headline.id)}
            />
            <TableCell>{headline.text}</TableCell>
          </TableRow>
        ))}
      </Table>

      <Button
        disabled={state.selectedHeadlineIds.length === 0}
        onClick={() => actions.goToStep(3)}
      >
        Next
      </Button>
    </div>
  );
}
```

### Example: ReplacementPanel

```typescript
import { useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { useAppActions } from '../hooks/useAppActions';
import { fetchSuggestion } from '../api/client';

export function ReplacementPanel() {
  const { state } = useAppContext();
  const actions = useAppActions();

  const selectedHeadlines = state.headlines.filter(h =>
    state.selectedHeadlineIds.includes(h.id)
  );

  // Fetch suggestions on mount
  useEffect(() => {
    selectedHeadlines.forEach(async (headline) => {
      if (state.suggestions[headline.id]) return; // Already fetched

      actions.setLoadingSuggestion(headline.id, true);

      try {
        const { suggestion } = await fetchSuggestion(headline.text, headline.category);
        actions.setSuggestion(headline.id, suggestion);
      } catch (error) {
        actions.setSuggestionError(headline.id, error.message);
      }
    });
  }, [selectedHeadlines]);

  const handleApply = (headlineId: string) => {
    const suggestion = state.suggestions[headlineId];
    actions.openConfirmationModal('apply', suggestion);
  };

  return (
    <div>
      {selectedHeadlines.map(headline => (
        <SuggestionRow
          key={headline.id}
          headline={headline}
          suggestion={state.suggestions[headline.id]}
          loading={state.loadingSuggestions[headline.id]}
          onApply={() => handleApply(headline.id)}
        />
      ))}
    </div>
  );
}
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        User Action                          │
│  (Click checkbox, Next button, Apply, Brainstorm, etc.)    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    Component Event Handler                   │
│  (e.g., onClick, onCheckedChange)                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  useAppActions Hook                          │
│  (Action creators: toggleHeadlineSelection, setSuggestion)  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    dispatch(action)                          │
│  (Sends action to reducer)                                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                      appReducer                              │
│  (Updates state immutably based on action type)             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                     New State                                │
│  (Context value updated)                                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  Component Re-render                         │
│  (useAppContext hook returns new state)                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Performance Optimization

### 1. Memoization

**Prevent unnecessary re-renders:**

```typescript
import { useMemo } from 'react';

export function ReplacementPanel() {
  const { state } = useAppContext();

  // Memoize derived state
  const selectedHeadlines = useMemo(
    () => state.headlines.filter(h => state.selectedHeadlineIds.includes(h.id)),
    [state.headlines, state.selectedHeadlineIds]
  );

  // ...
}
```

### 2. Split Context (Advanced)

If performance becomes an issue, split into multiple contexts:

```typescript
// Option: Split heavy state into separate context
export const HeadlinesContext = createContext(...);
export const BrainstormContext = createContext(...);

// Wrap app:
<HeadlinesProvider>
  <BrainstormProvider>
    <App />
  </BrainstormProvider>
</HeadlinesProvider>
```

**For MVP:** Single context is fine (negligible performance impact).

### 3. useCallback for Actions

Already implemented in `useAppActions` to prevent action recreation on every render.

---

## Testing Strategy

### Unit Tests (Post-MVP)

```typescript
import { renderHook, act } from '@testing-library/react';
import { AppProvider, useAppContext } from '../contexts/AppContext';
import { useAppActions } from '../hooks/useAppActions';

test('toggleHeadlineSelection adds/removes ID', () => {
  const wrapper = ({ children }) => <AppProvider>{children}</AppProvider>;

  const { result } = renderHook(
    () => ({
      state: useAppContext().state,
      actions: useAppActions(),
    }),
    { wrapper }
  );

  act(() => {
    result.current.actions.toggleHeadlineSelection('hl_001');
  });

  expect(result.current.state.selectedHeadlineIds).toContain('hl_001');

  act(() => {
    result.current.actions.toggleHeadlineSelection('hl_001');
  });

  expect(result.current.state.selectedHeadlineIds).not.toContain('hl_001');
});
```

---

## Debugging Tips

### React DevTools

1. Install React DevTools browser extension
2. Open DevTools → Components tab
3. Find `AppContext.Provider`
4. View current state in real-time

### Console Logging Middleware

**Add logging to reducer (development only):**

```typescript
function appReducer(state: AppState, action: AppAction): AppState {
  if (process.env.NODE_ENV === 'development') {
    console.log('[Action]', action.type, action.payload);
    console.log('[State Before]', state);
  }

  const newState = { /* reducer logic */ };

  if (process.env.NODE_ENV === 'development') {
    console.log('[State After]', newState);
  }

  return newState;
}
```

---

**End of State Management Document**

**Status:** ✅ Complete
**Next:** Implement AppContext and useAppActions hook
