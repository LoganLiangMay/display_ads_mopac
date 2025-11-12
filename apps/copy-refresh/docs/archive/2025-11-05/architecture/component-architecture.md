# Component Architecture

**Version:** 2.0
**Updated:** 2025-11-04 (Tabbed Step 1 flow redesign)

---

## Frontend Component Hierarchy

```
App (AppContext.Provider)
├── StepIndicator (Step indicator: 0 → 1 → 2 → 3)
│
├── Step 0: ConfigureThresholds
│   ├── InfoBox (Efficiency formula explanation)
│   ├── FormSection (Low Performers)
│   │   ├── FormField (Min Opportunities)
│   │   └── FormField (Max Efficiency %)
│   ├── FormSection (High Performers)
│   │   ├── FormField (Min Opportunities)
│   │   └── FormField (Min Efficiency %)
│   └── SubmitButton (Generate Report)
│
├── Step 1: TabbedPerformanceReport
│   ├── LoadingSpinner (while fetching data)
│   ├── TabGroup (Primary tabs)
│   │   ├── Tab: Low Performers (count)
│   │   │   └── SubtabGroup (Secondary tabs)
│   │   │       ├── Subtab: Category View
│   │   │       │   └── CategoryViewTable
│   │   │       │       ├── HelpText ("Click category to filter...")
│   │   │       │       └── DataTable (read-only, clickable rows)
│   │   │       └── Subtab: Asset View
│   │   │           └── AssetViewTable
│   │   │               ├── SelectionCounter ("X headlines selected")
│   │   │               ├── CategoryFilterBadge (if filtered)
│   │   │               └── DataTable (multi-select checkboxes)
│   │   └── Tab: High Performers (count)
│   │       └── SubtabGroup (Same structure as Low Performers)
│   └── NextButton (disabled when no selections)
│
├── Step 2: ReplacementPanel
│   ├── SelectedHeadlinesPanel (left, read-only)
│   │   ├── HeadlineList
│   │   └── BackButton
│   ├── SuggestionsPanel (right)
│   │   └── SuggestionRow[] (for each selected headline)
│   │       ├── OriginalHeadline
│   │       ├── SuggestedReplacement (or LoadingSpinner)
│   │       ├── ActionButtons
│   │       │   ├── ApplyButton
│   │       │   ├── CreateTestButton
│   │       │   ├── GenerateVariantsButton
│   │       │   └── BrainstormButton
│   │       └── VariantsList (conditional, Path C)
│
├── BrainstormChat (Modal, Path D)
│   ├── ChatHistory
│   │   ├── UserMessage[]
│   │   ├── AIMessage[] (streaming)
│   │   └── StreamingIndicator
│   ├── SuggestionsList (from conversation)
│   │   └── SuggestionCard[] (with Apply/Test buttons)
│   ├── ChatInput
│   └── DoneButton
│
└── ConfirmationModal (Step 3)
    ├── SuccessIcon
    ├── SuccessMessage
    └── ContinueButton
```

---

## Component Responsibilities

### Step 0 Components

#### `ConfigureThresholds.tsx`
- **Purpose:** Configure performance thresholds before generating report
- **Props:**
  - `defaultThresholds?: ThresholdConfig`
  - `onGenerateReport: (thresholds: ThresholdConfig) => void`
  - `loading: boolean`
- **State:** Form values, validation errors (local state or React Hook Form)
- **API Calls:** Calls `POST /api/generate-report` on form submit
- **Validation:**
  - Min Opportunities: positive integers > 0
  - Efficiency %: 0-100 range
- **Behavior:**
  - Displays info box with efficiency formula
  - Validates inputs in real-time
  - Disables submit button when invalid or loading
  - Navigates to Step 1 on success

---

### Step 1 Components

#### `TabbedPerformanceReport.tsx`
- **Purpose:** Orchestrate two-level tabbed navigation and data display
- **Props:**
  - `performanceData: PerformanceReport | null`
  - `currentTab: 'lowPerformers' | 'highPerformers'`
  - `currentView: 'category' | 'asset'`
  - `selectedCategory: string | null`
  - `selectedHeadlines: string[]`
  - `onTabChange: (tab) => void`
  - `onViewChange: (view) => void`
  - `onCategoryClick: (category) => void`
  - `onSelectionChange: (ids) => void`
  - `onNext: () => void`
  - `loading: boolean`
- **State:** None (all state in AppContext)
- **API Calls:** Fetches `GET /api/performance-report` on mount
- **Behavior:**
  - Shows loading spinner while fetching
  - Renders TabGroup with Low/High Performers tabs
  - Each tab contains SubtabGroup with Category/Asset views
  - Next button enabled only when ≥1 headline selected

#### `TabGroup.tsx` / `SubtabGroup.tsx`
- **Purpose:** Reusable tab navigation components
- **Props:** (Standard shadcn/ui Tabs props)
- **Implementation:** Wrapper around shadcn/ui Tabs with custom styling
- **Styling:**
  - TabGroup: Primary tabs (larger, bold)
  - SubtabGroup: Secondary tabs (smaller, lighter)

#### `CategoryViewTable.tsx`
- **Purpose:** Display aggregate category performance data (read-only)
- **Props:**
  - `data: CategoryData[]`
  - `onCategoryClick: (category: string) => void`
- **State:** None
- **Behavior:**
  - Read-only table (no checkboxes)
  - Entire row is clickable
  - Shows help text: "💡 Click a category to filter Asset View..."
  - Clicking row triggers `onCategoryClick` → switches to Asset View + filters
- **Columns:**
  - Category
  - Impressions (formatted with commas)
  - Opportunities (formatted with commas)
  - Efficiency (% with color coding)

#### `AssetViewTable.tsx`
- **Purpose:** Display individual headlines with multi-select functionality
- **Props:**
  - `data: HeadlineData[]`
  - `selectedIds: string[]`
  - `onSelectionChange: (ids: string[]) => void`
  - `filteredCategory: string | null`
- **State:** Local UI state (select-all checkbox logic)
- **Behavior:**
  - Multi-select checkboxes (Set<string> for IDs)
  - Select-all checkbox in header
  - Shows "X headline(s) selected" counter
  - Shows category filter badge if filtered
  - Selected rows highlighted
  - Preserves selections across navigation
- **Performance:**
  - Target: < 500ms render for 200 headlines
  - Use React.memo for optimization
  - Consider virtualization if needed
- **Columns:**
  - Checkbox (multi-select)
  - Ad ID (specific ad this asset instance belongs to)
  - Ad Group (ad group this asset instance belongs to)
  - Category
  - Asset Text (truncated if too long)
  - Impressions (formatted with commas)
  - Opportunities (formatted with commas)
  - Efficiency (% with color coding)

---

### Step 2 Components

#### `ReplacementPanel.tsx`
- **Purpose:** Show suggestions for selected headlines with action options
- **Props:**
  - `selectedHeadlines: HeadlineData[]`
  - `suggestions: Record<string, string>`
  - `loadingSuggestions: Record<string, boolean>`
  - `variants: Record<string, string[]>`
  - `onBack: () => void`
  - `onApply: (headlineId, suggestion) => void`
  - `onCreateTest: (headlineId, suggestion) => void`
  - `onGenerateVariants: (headlineId) => void`
  - `onBrainstorm: (headlineId) => void`
- **State:** None (all state in AppContext)
- **API Calls:**
  - Fetches `POST /api/suggestions` for each selected headline on mount (parallel)
- **Behavior:**
  - Two-column layout (selected headlines | suggestions)
  - Shows loading spinner per suggestion while fetching
  - Action buttons trigger respective handlers
  - Back button returns to Step 1

#### `SuggestionRow.tsx`
- **Purpose:** Display original headline, suggestion, and action buttons
- **Props:**
  - `headline: HeadlineData`
  - `suggestion?: string`
  - `loading: boolean`
  - `variants?: string[]`
  - `onApply: () => void`
  - `onCreateTest: () => void`
  - `onGenerateVariants: () => void`
  - `onBrainstorm: () => void`
- **State:** None
- **Behavior:**
  - Shows loading spinner while suggestion generating
  - Enables Apply/Create Test buttons once suggestion loaded
  - Generate Variants button opens variants list (Path C)
  - Brainstorm button opens chat modal (Path D)
  - Variants displayed as selectable list if generated

---

### Path D Component

#### `BrainstormChat.tsx`
- **Purpose:** Conversational chat interface with streaming AI responses
- **Props:**
  - `originalHeadline: HeadlineData`
  - `conversationHistory: Message[]`
  - `onSendMessage: (message: string) => void`
  - `onApply: (suggestion: string) => void`
  - `onCreateTest: (suggestion: string) => void`
  - `onClose: () => void`
  - `streaming: boolean`
  - `currentMessage: string`
  - `suggestions: string[]`
- **State:** Local `userInput` state
- **API Calls:** `POST /api/brainstorm` (SSE streaming)
- **Behavior:**
  - Chat history displays user + AI messages
  - AI responses stream in real-time (text appears incrementally)
  - Suggestions extracted and displayed as selectable cards
  - User can refine with follow-up messages
  - Apply/Test buttons on suggestions trigger same flow as Step 2

---

### Step 3 Component

#### `ConfirmationModal.tsx`
- **Purpose:** Show success message after Apply or Create Test actions
- **Props:**
  - `action: 'apply' | 'test'`
  - `headline: string`
  - `onClose: () => void`
  - `onContinue: () => void`
- **State:** None (controlled by parent)
- **Behavior:**
  - Modal displays success icon + message
  - Shows applied/tested headline
  - Continue button closes modal
  - User returns to ReplacementPanel to optimize more headlines

---

## Component Communication Patterns

### Parent → Child (Props)
- Data flows down via props
- Callbacks passed for child actions
- All state managed in AppContext (except local UI state)

### Child → Parent (Callbacks)
- Components call callback props to trigger actions
- Actions dispatch to AppContext reducer
- State updates flow back down as props

### Sibling Communication
- No direct sibling communication
- All communication via AppContext
- Example: CategoryViewTable → AppContext → AssetViewTable

---

## State Management Integration

**Global State (AppContext):**
- Step navigation (`currentStep`)
- Performance data (`performanceData`)
- Tab/view navigation (`currentTab`, `currentView`, `selectedCategory`)
- Selections (`selectedHeadlines`)
- Suggestions/variants (`suggestions`, `variants`)
- Brainstorm state (`brainstormHistory`, `brainstormSuggestions`)
- Modal state (`isConfirmationModalOpen`)

**Local Component State:**
- Form inputs (ConfigureThresholds)
- Select-all checkbox logic (AssetViewTable)
- Chat input field (BrainstormChat)

---

## API Integration Points

| Component | Endpoint | Trigger | Purpose |
|-----------|----------|---------|---------|
| ConfigureThresholds | POST /api/generate-report | Form submit | Generate report with thresholds |
| TabbedPerformanceReport | GET /api/performance-report | Mount | Fetch performance data |
| ReplacementPanel | POST /api/suggestions | Mount (per headline) | Generate suggestions |
| SuggestionRow | POST /api/variants | Button click | Generate variant headlines |
| BrainstormChat | POST /api/brainstorm | Send message | Stream conversational suggestions |

---

## Performance Considerations

### Rendering Optimization
- **AssetViewTable:** Use React.memo to prevent unnecessary re-renders
- **Large Lists:** Consider virtualization (react-window) if > 200 items
- **Checkbox Updates:** Optimize with `useCallback` for handlers

### API Optimization
- **Parallel Requests:** Fetch all suggestions simultaneously (not sequential)
- **Caching:** Cache performanceData to avoid refetching on tab switches
- **Debouncing:** Not needed (no search/filter inputs)

### Loading States
- **Global Spinner:** Show while fetching performanceData
- **Per-Item Spinner:** Show for each suggestion loading
- **Streaming Indicator:** Animated cursor for brainstorm streaming

---

## Accessibility Considerations

- **Keyboard Navigation:** All interactive elements keyboard accessible
- **Screen Readers:** Proper ARIA labels for checkboxes, buttons
- **Focus Management:** Modal focus trap, tab key navigation
- **Color Contrast:** Sufficient contrast for efficiency color coding
- **Table Semantics:** Proper table structure (thead, tbody, th, td)

---

**End of Component Architecture Document**

**Status:** ✅ Updated for Tabbed Step 1 Flow
**Version:** 2.0
**Next:** All critical architecture docs now aligned
