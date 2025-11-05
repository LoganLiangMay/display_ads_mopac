# Component Architecture

## Frontend Component Hierarchy

```
App (AppContext.Provider)
├── StepNavigation (Step indicator)
├── Step 2: LowPerformersTable
│   ├── DataTable (shadcn/ui)
│   ├── Checkbox (multi-select)
│   ├── LoadingSpinner
│   └── NextButton
│
├── Step 3: ReplacementPanel
│   ├── SelectedLosersPanel (read-only)
│   ├── SuggestionsPanel
│   │   ├── SuggestionRow (Original | Suggested)
│   │   └── LoadingSpinner
│   ├── ActionButtons
│   │   ├── ApplyButton
│   │   ├── CreateTestButton
│   │   ├── GenerateVariantsButton
│   │   └── BrainstormButton
│   └── VariantsList (conditional, Path C)
│
├── BrainstormChat (Modal, Path D)
│   ├── ChatHistory
│   │   ├── UserMessage
│   │   └── AIMessage (streaming)
│   ├── ChatInput
│   ├── SuggestionsList
│   └── DoneButton
│
└── ConfirmationModal (Step 4)
    ├── SuccessMessage
    └── ContinueButton
```

## Component Responsibilities

### `LowPerformersTable.tsx`
- **Purpose:** Display low-performing headlines with multi-select
- **Props:** `headlines: Headline[]`, `onSelect: (ids: string[]) => void`, `selectedIds: string[]`
- **State:** Local checkbox state synced with AppContext
- **API Calls:** Fetches `GET /api/headlines?filter=low_performers` on mount

### `ReplacementPanel.tsx`
- **Purpose:** Show suggestions for selected headlines and action buttons
- **Props:** `selectedHeadlines: Headline[]`
- **State:** Suggestions array, loading states, active path (A/B/C/D)
- **API Calls:**
  - `POST /api/suggestions` (one per selected headline, parallel)
  - `POST /api/variants` (on Generate Variants click)

### `BrainstormChat.tsx`
- **Purpose:** Conversational chat interface with streaming
- **Props:** `originalHeadline: Headline`, `onClose: () => void`, `onApply: (suggestion: string) => void`
- **State:** Conversation history, streaming message buffer, suggestions list
- **API Calls:** `POST /api/brainstorm` (SSE streaming)

### `ConfirmationModal.tsx`
- **Purpose:** Show success message after Apply or Create Test
- **Props:** `action: 'apply' | 'test'`, `headline: string`, `onClose: () => void`
- **State:** None (stateless presentation)

---
