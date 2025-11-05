# State Management Strategy

## React Context Structure

We use **React Context API** for global state (sufficient for MVP scope).

**File:** `frontend/src/contexts/AppContext.tsx`

```typescript
interface AppState {
  // Step navigation
  currentStep: 2 | 3 | 4;

  // Headlines data
  headlines: Headline[];
  selectedHeadlineIds: string[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>; // headlineId -> variants

  // Brainstorm (Path D)
  brainstormHistory: Message[];
  activeBrainstormHeadlineId: string | null;

  // UI state
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}

interface AppActions {
  // Navigation
  goToStep: (step: 2 | 3 | 4) => void;

  // Headlines
  setHeadlines: (headlines: Headline[]) => void;
  toggleHeadlineSelection: (id: string) => void;

  // Suggestions
  setSuggestion: (headlineId: string, suggestion: string) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;

  // Variants
  setVariants: (headlineId: string, variants: string[]) => void;

  // Brainstorm
  addBrainstormMessage: (message: Message) => void;
  clearBrainstormHistory: () => void;

  // Modals
  openConfirmationModal: (action: 'apply' | 'test', headline: string) => void;
  closeConfirmationModal: () => void;
}

type AppContextType = AppState & AppActions;
```

## Context Provider Setup

```typescript
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const actions = useMemo(() => ({
    goToStep: (step: 2 | 3 | 4) => dispatch({ type: 'SET_STEP', payload: step }),
    toggleHeadlineSelection: (id: string) => dispatch({ type: 'TOGGLE_SELECTION', payload: id }),
    // ... other actions
  }), []);

  return (
    <AppContext.Provider value={{ ...state, ...actions }}>
      {children}
    </AppContext.Provider>
  );
}
```

## State Persistence

**YOLO Mode:** No localStorage or backend persistence needed. State is ephemeral (resets on page refresh).

If persistence is added later:
- Use `localStorage` for selections
- Debounce writes (avoid excessive saves)
- Restore on mount

---
