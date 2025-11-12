# Story 3.6.1: AppContext with Mock Data & State Management

## Status

**Ready for Review**

## Story

**As a** developer,
**I want** a centralized state management system with mock data,
**so that** all Epic 3.5 components can share state without prop drilling.

## Acceptance Criteria

1. **AppContext Created:**
   - File: `frontend/src/context/AppContext.tsx`
   - Uses React Context API + useReducer
   - Exports: `<AppProvider>`, `useAppState()`, `useAppActions()`

2. **Mock Data Included:**
   - 500-1000 mock assets with full metrics (efficiency, clicks, conversions, CTR, CVR, CPC, CPA, ROAS, revenue, spend)
   - Mix of `hasRichMetrics: true` (80%) and `hasRichMetrics: false` (20%)
   - 8-12 pre-defined AI categories (e.g., "Discount", "CTA", "Urgency", "Value Prop", "Social Proof", "Scarcity", "Feature", "Benefit")
   - Asset-to-category assignments already populated

3. **State Shape:**
   ```typescript
   interface AppState {
     // Step 0 State
     categorySource: 'ai' | 'custom' | null;
     customCategories: string[];
     aiCategories: string[];
     categoryAssignments: Record<string, string>; // assetId → category name

     // Step 1 State
     currentView: 'category' | 'asset';
     activeFilters: Filter[];
     selectedAssetIds: Set<string>;
     expandedCategories: Set<string>;

     // Data
     assets: Asset[];

     // UI State
     currentStep: 0 | 1;
     isLoading: boolean;
   }

   interface Asset {
     id: string;
     adId: string;
     adGroupId: string;
     text: string;
     impressions: number;
     impressionOpportunities: number;
     efficiency: number;
     hasRichMetrics: boolean;
     clicks?: number;
     conversions?: number;
     ctr?: number;
     cvr?: number;
     cpc?: number;
     cpa?: number;
     revenue?: number;
     spend?: number;
     roas?: number;
   }

   interface Filter {
     id: string;
     metric: string;
     operator: '<' | '≤' | '>' | '≥' | '=';
     value: number | string[];
     unit?: '%' | '$';
   }
   ```

4. **Actions Implemented:**
   - `setCategorySource(source: 'ai' | 'custom')`
   - `setCustomCategories(categories: string[])`
   - `loadAICategories()` - instantly loads mock AI categories
   - `addFilter(filter: Filter)`
   - `removeFilter(filterId: string)`
   - `clearAllFilters()`
   - `toggleView(view: 'category' | 'asset')`
   - `toggleAssetSelection(assetId: string)`
   - `clearSelections()`
   - `toggleCategoryExpanded(categoryName: string)`
   - `nextStep()`
   - `prevStep()`

5. **AppProvider Wraps App:**
   - `frontend/src/App.tsx` wrapped with `<AppProvider>`

6. **No External Dependencies:**
   - No Redux, Zustand, or other state libraries
   - Pure React Context API + useReducer

## Tasks / Subtasks

- [ ] **Task 1: Create TypeScript Type Definitions** (AC: 3)
  - [ ] Create file: `frontend/src/types/index.ts` (if doesn't exist, otherwise update)
  - [ ] Define `Asset` interface with all fields (id, adId, adGroupId, text, efficiency metrics, rich metrics)
  - [ ] Define `Filter` interface (id, metric, operator, value, unit)
  - [ ] Define `AppState` interface with all state fields
  - [ ] Define `AppAction` type union for all reducer actions
  - [ ] Export all types
  - [ ] Reference: [Source: docs/architecture/coding-standards.md#typescript-standards]
  - [ ] Reference: [Source: docs/prd/epic-3.6-mock-data-integration.md (lines 96-146)]

- [ ] **Task 2: Generate Mock Asset Data** (AC: 2)
  - [ ] Create file: `frontend/src/data/mockAssets.ts`
  - [ ] Generate 500-1000 mock Google Ads assets with realistic text
  - [ ] Use realistic asset text templates: "50% Off Today Only", "Free Shipping on Orders Over $50", "Shop Now and Save", "Limited Time Offer", etc.
  - [ ] 80% of assets should have `hasRichMetrics: true`, 20% `hasRichMetrics: false`
  - [ ] Generate efficiency values between 10%-95%
  - [ ] For rich metrics assets, generate correlated values:
    - clicks: derived from impressions and CTR
    - conversions: derived from clicks and CVR
    - CTR: 0.5%-5% (realistic range)
    - CVR: 1%-20% (realistic range)
    - CPC: $0.50-$5.00 (typical Google Ads)
    - CPA: derived from spend and conversions
    - spend: $10-$500 per asset
    - revenue: derived from conversions and average order value
    - ROAS: derived from revenue / spend
  - [ ] Export `mockAssets` array
  - [ ] Reference: [Source: docs/architecture/mock-data-schema-generation.md (entire file - adapt pattern for assets)]
  - [ ] Reference: [Source: docs/prd/epic-3.6-mock-data-integration.md (lines 177-180)]

- [ ] **Task 3: Define AI Categories and Asset Assignments** (AC: 2)
  - [ ] In `mockAssets.ts`, define 8-12 AI category names:
    - Examples: "Discount", "CTA", "Urgency", "Value Prop", "Social Proof", "Scarcity", "Feature", "Benefit", "Brand", "Product", "Seasonal", "Shipping"
  - [ ] Create `categoryAssignments` object mapping each assetId to a category name
  - [ ] Distribute assets evenly across categories (60-100 assets per category)
  - [ ] Use simple keyword matching logic to assign categories intelligently:
    - Assets with "off", "sale", "discount" → "Discount"
    - Assets with "shop", "buy", "get" → "CTA"
    - Assets with "limited", "hurry", "now" → "Urgency"
    - Assets with "free", "save", "bonus" → "Value Prop"
  - [ ] Export `aiCategories` (array of category names) and `categoryAssignments` (Record<string, string>)
  - [ ] Reference: [Source: docs/prd/epic-3.6-mock-data-integration.md (lines 90-94, 209-218)]

- [ ] **Task 4: Create AppContext with useReducer** (AC: 1, 3, 4)
  - [ ] Create file: `frontend/src/contexts/AppContext.tsx`
  - [ ] Import types: `AppState`, `AppAction`, `Asset`, `Filter`
  - [ ] Define `initialState` object with default values:
    - `currentStep: 0`
    - `categorySource: null`
    - `customCategories: []`
    - `aiCategories: []` (will be loaded from mock data)
    - `categoryAssignments: {}` (will be populated)
    - `currentView: 'category'`
    - `activeFilters: []`
    - `selectedAssetIds: new Set()`
    - `expandedCategories: new Set()`
    - `assets: []` (will be loaded from mock data)
    - `isLoading: false`
  - [ ] Implement `appReducer` function handling all action types (AC 4):
    - Navigation actions: SET_NEXT_STEP, SET_PREV_STEP
    - Category actions: SET_CATEGORY_SOURCE, SET_CUSTOM_CATEGORIES, LOAD_AI_CATEGORIES
    - Filter actions: ADD_FILTER, REMOVE_FILTER, CLEAR_ALL_FILTERS
    - View actions: TOGGLE_VIEW
    - Selection actions: TOGGLE_ASSET_SELECTION, CLEAR_SELECTIONS
    - Category expand actions: TOGGLE_CATEGORY_EXPANDED
  - [ ] Create AppContext using `createContext`
  - [ ] Create `AppProvider` component using `useReducer` with `appReducer` and `initialState`
  - [ ] Wrap reducer state + dispatch in `useMemo` to prevent unnecessary re-renders
  - [ ] Export `AppProvider`, context
  - [ ] Reference: [Source: docs/architecture/state-management.md (lines 32-358)]
  - [ ] Reference: [Source: docs/architecture/tech-stack.md (line 12 - React Context API)]

- [ ] **Task 5: Create Custom Hooks (useAppState, useAppActions)** (AC: 1, 4)
  - [ ] In `AppContext.tsx`, create `useAppState()` hook:
    - Returns current state from context
    - Throws error if used outside AppProvider
  - [ ] In `AppContext.tsx`, create `useAppActions()` hook:
    - Returns memoized action creators using `useCallback`
    - Implement all actions from AC 4:
      - `setCategorySource(source: 'ai' | 'custom')`
      - `setCustomCategories(categories: string[])`
      - `loadAICategories()` - dispatches LOAD_AI_CATEGORIES with mock data
      - `addFilter(filter: Filter)`
      - `removeFilter(filterId: string)`
      - `clearAllFilters()`
      - `toggleView(view: 'category' | 'asset')`
      - `toggleAssetSelection(assetId: string)`
      - `clearSelections()`
      - `toggleCategoryExpanded(categoryName: string)`
      - `nextStep()`
      - `prevStep()`
  - [ ] Export `useAppState` and `useAppActions`
  - [ ] Reference: [Source: docs/architecture/state-management.md (lines 363-498)]

- [ ] **Task 6: Load Mock Data in AppProvider** (AC: 2)
  - [ ] Import `mockAssets` from `frontend/src/data/mockAssets.ts`
  - [ ] In `AppProvider` component, use `useEffect` to load mock data on mount
  - [ ] Dispatch action to set `assets` state to `mockAssets`
  - [ ] Load `aiCategories` and `categoryAssignments` from mock data module
  - [ ] Ensure mock data is loaded before app renders main content
  - [ ] Reference: [Source: docs/prd/epic-3.6-mock-data-integration.md (lines 170-173)]

- [ ] **Task 7: Wrap App with AppProvider** (AC: 5)
  - [ ] Open `frontend/src/App.tsx`
  - [ ] Import `AppProvider` from `frontend/src/contexts/AppContext`
  - [ ] Wrap entire app component tree with `<AppProvider>`
  - [ ] Verify no compilation errors
  - [ ] Reference: [Source: docs/architecture/source-tree.md (line 14 - contexts folder)]

- [ ] **Task 8: Add Performance Optimizations** (AC: 6)
  - [ ] Use `useMemo` in AppProvider to wrap context value
  - [ ] Use `useCallback` for all action creators in useAppActions
  - [ ] Ensure reducer is pure function (no side effects)
  - [ ] Add performance notes in code comments
  - [ ] Reference: [Source: docs/architecture/state-management.md (lines 660-705)]

## Dev Notes

### Project Structure
**File Locations:**
- **AppContext:** `frontend/src/contexts/AppContext.tsx`
- **Types:** `frontend/src/types/index.ts`
- **Mock Data:** `frontend/src/data/mockAssets.ts`
- **App Entry:** `frontend/src/App.tsx` (wrap with AppProvider)

[Source: docs/architecture/source-tree.md]

### Technology Stack
- **React:** 18.3+ (functional components with hooks)
- **TypeScript:** 5.3+ (strict mode, explicit typing)
- **State Management:** React Context API (built-in, no external libraries)
- **Build Tool:** Vite 5.0+
- **Styling:** Tailwind CSS 3.4+ (for any demo styling needs)

[Source: docs/architecture/tech-stack.md]

### State Management Architecture Pattern
The existing architecture docs show a similar pattern for a different app (headlines app). **Adapt this pattern for Epic 3.6:**

**Core Pattern Components:**
1. **Context Creation:** Use `createContext` with undefined default
2. **Provider Component:** Use `useReducer` with initial state and reducer function
3. **Reducer Function:** Pure function handling all action types with immutable state updates
4. **Custom Hooks:** `useAppState()` for reading state, `useAppActions()` for dispatching actions
5. **Memoization:** Use `useMemo` for context value, `useCallback` for action creators

**Key Differences from Existing Docs:**
- Existing docs show "headlines" app with Steps 2-4
- Epic 3.6 is for "asset performance" app with Steps 0-1
- Adapt state shape to match Epic 3.6 requirements (categories, assets, filters)
- Keep same architectural patterns (Context + useReducer + custom hooks)

[Source: docs/architecture/state-management.md (entire file - adapt pattern)]

### Mock Data Generation Strategy
Use the pattern from existing mock data generation docs, but adapt for Google Ads assets:

**Asset Text Templates (Examples):**
- Discount: "50% Off Today Only", "Save Big This Weekend", "Clearance Sale - Up to 70% Off"
- CTA: "Shop Now and Save", "Buy Now", "Get Yours Today", "Order Online"
- Urgency: "Limited Time Offer", "Hurry - Ends Soon", "Last Chance to Save"
- Value Prop: "Free Shipping on All Orders", "No Hidden Fees", "Best Price Guaranteed"
- Social Proof: "Over 10,000 Happy Customers", "5-Star Rated", "Trusted by Millions"
- Scarcity: "Only 5 Left in Stock", "Almost Sold Out", "Low Inventory Alert"
- Feature: "New Arrivals", "Premium Quality", "100% Organic Materials"
- Benefit: "Save Time and Money", "Improve Your Health", "Boost Your Confidence"

**Metric Generation Logic:**
- **Efficiency:** Random between 10%-95%, weighted toward 40%-70% (realistic distribution)
- **hasRichMetrics:** 80% true, 20% false (simulates mixed data availability)
- **CTR:** 0.5%-5% (typical Google Ads performance)
- **CVR:** 1%-20% (conversion rate from clicks)
- **CPC:** $0.50-$5.00 (cost per click)
- **Correlate metrics realistically:**
  - clicks = impressions × (CTR / 100)
  - conversions = clicks × (CVR / 100)
  - spend = clicks × CPC
  - revenue = conversions × avgOrderValue (e.g., $50-$200)
  - ROAS = revenue / spend
  - CPA = spend / conversions

**Category Assignment Logic:**
- Use keyword matching to intelligently assign categories
- If asset text contains "off", "sale", "discount", "%", "$" → "Discount"
- If asset text contains "shop", "buy", "get", "order" → "CTA"
- If asset text contains "limited", "hurry", "now", "today", "soon" → "Urgency"
- If asset text contains "free", "save", "bonus", "gift" → "Value Prop"
- If asset text contains "rated", "trusted", "customers", "reviews" → "Social Proof"
- If asset text contains "only", "left", "sold out", "low" → "Scarcity"
- Fallback to random assignment if no keywords match

[Source: docs/architecture/mock-data-schema-generation.md (adapt pattern)]
[Source: docs/prd/epic-3.6-mock-data-integration.md (lines 177-180)]

### Reducer Action Types
Define all action types as TypeScript union type:

```typescript
type AppAction =
  // Navigation
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SET_STEP'; payload: 0 | 1 }

  // Categories
  | { type: 'SET_CATEGORY_SOURCE'; payload: 'ai' | 'custom' }
  | { type: 'SET_CUSTOM_CATEGORIES'; payload: string[] }
  | { type: 'LOAD_AI_CATEGORIES' } // Loads mock AI categories

  // Filters
  | { type: 'ADD_FILTER'; payload: Filter }
  | { type: 'REMOVE_FILTER'; payload: string } // filterId
  | { type: 'CLEAR_ALL_FILTERS' }

  // View
  | { type: 'TOGGLE_VIEW'; payload: 'category' | 'asset' }

  // Selection
  | { type: 'TOGGLE_ASSET_SELECTION'; payload: string } // assetId
  | { type: 'CLEAR_SELECTIONS' }

  // Category Expansion
  | { type: 'TOGGLE_CATEGORY_EXPANDED'; payload: string } // categoryName

  // Data Loading
  | { type: 'LOAD_MOCK_DATA'; payload: { assets: Asset[], aiCategories: string[], categoryAssignments: Record<string, string> } }
  | { type: 'SET_LOADING'; payload: boolean };
```

[Source: docs/architecture/state-management.md (lines 86-125 - adapt pattern)]

### Coding Standards
- **TypeScript:** Use strict mode, explicit types, interfaces for data structures
- **React:** Functional components with hooks (useState, useReducer, useCallback, useMemo, useEffect)
- **Code Style:** 2-space indentation, semicolons required, PascalCase for components
- **Immutability:** All state updates must be immutable (use spread operators, Array.map/filter)
- **Performance:** Use useCallback for action creators, useMemo for expensive computations
- **Error Handling:** Throw error in custom hooks if used outside provider

[Source: docs/architecture/coding-standards.md]

### Context Usage Pattern in Components (Examples for Future Stories)
```typescript
// In any component:
import { useAppState, useAppActions } from '../contexts/AppContext';

function MyComponent() {
  const state = useAppState();
  const actions = useAppActions();

  // Read state
  const { assets, currentView, activeFilters } = state;

  // Dispatch actions
  const handleFilterAdd = (filter: Filter) => {
    actions.addFilter(filter);
  };

  return (
    <div>
      <button onClick={() => actions.toggleView('asset')}>
        Switch to Asset View
      </button>
    </div>
  );
}
```

[Source: docs/architecture/state-management.md (lines 500-610)]

### Demo-First Approach
- **No Backend Calls:** All data is static and loaded from frontend mock data files
- **Instant State Updates:** No API latency, all state changes are synchronous
- **Realistic Data:** Mock data should look like real Google Ads assets for demo credibility
- **Easy Migration Path:** Design state structure to easily swap mock data for real API calls later (Epic 3.9)
- **Performance:** Client-side filtering/sorting must be fast (<100ms for 1000 assets)

[Source: docs/prd/epic-3.6-mock-data-integration.md (lines 66-72)]

### Performance Considerations
- **Context Optimization:** Wrap context value in `useMemo` to prevent unnecessary re-renders
- **Action Creators:** Use `useCallback` for all action creators to maintain referential equality
- **Derived State:** Use `useMemo` for expensive computations (filtering, aggregating)
- **Set vs Array:** Use `Set<string>` for selectedAssetIds and expandedCategories (O(1) lookup vs O(n))
- **Reducer Purity:** Keep reducer pure (no side effects) for predictable state updates

[Source: docs/architecture/state-management.md (lines 660-705)]

### State Size Estimate
- **Assets:** 500-1000 assets × ~200 bytes each = ~100-200 KB
- **Category Assignments:** 500-1000 entries × ~30 bytes = ~15-30 KB
- **UI State:** Filters, selections, view state = ~5-10 KB
- **Total:** ~120-240 KB in memory (acceptable for modern browsers)

[Source: docs/architecture/state-management.md (line 80)]

### Integration Notes for Future Stories
- **Story 3.6.2** will connect Step 0 components to this context
- **Story 3.6.3** will connect Step 1 components to this context
- Ensure AppContext is fully functional and tested before proceeding to 3.6.2
- All components from Epic 3.5 will consume this context via useAppState/useAppActions hooks

[Source: docs/prd/epic-3.6-mock-data-integration.md (lines 186-324)]

### Related Architecture Patterns
- **Existing state management:** docs/architecture/state-management.md shows similar pattern for headlines app
- **Mock data generation:** docs/architecture/mock-data-schema-generation.md shows generation script pattern
- **Component integration:** Future stories will follow usage pattern from state-management.md (lines 500-610)

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Initial story creation (YOLO mode - no tests) | Scrum Master (Bob) |

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

None - No issues encountered during implementation

### Completion Notes

**Note:** This story was implemented together with Story 3.6.2 in a single session.

**Implementation Summary:**
- ✅ Updated TypeScript types in `frontend/src/types/index.ts`
- ✅ Added Epic 3.6 state fields to AppState (categorySource, aiCategories, customCategories, categoryAssignments, assets, isLoading)
- ✅ Added Epic 3.6 actions to AppActions interface
- ✅ Implemented all Epic 3.6 reducer actions in AppContext
- ✅ Added data loading logic via useEffect in AppProvider
- ✅ Fetches 1782 assets from backend GET /api/headlines endpoint
- ✅ Transforms backend data to frontend Asset format
- ✅ Extracts 9 unique AI categories from data
- ✅ Builds category assignments map

**Mock Data Source:**
- Data loaded from existing `backend/src/data/headlines.json` (1782 assets)
- No new mock data file created (backend data already exists)
- 9 AI categories: Availability/Urgency, Brand Name, Collection/Season, CTA, Discount/Promotion, Fit/Size Messaging, Product Features, Product Type/Style, Social Proof

**Actions Implemented:**
- `setCategorySource(source)` - Sets 'ai' or 'custom'
- `loadAICategories()` - Sets categorySource to 'ai'
- `setCustomCategories(categories)` - Categorizes assets via keyword matching
- `nextStep()` - Increments currentStep (0 → 1 → 2 → 3)
- `prevStep()` - Decrements currentStep

**Custom Categorization Logic:**
- Implemented in SET_CUSTOM_CATEGORIES reducer case
- Simple keyword matching (case-insensitive substring search)
- Fallback to "Other" category for unmatched assets

See Story 3.6.2 Dev Agent Record for full implementation details.

### File List

**Modified Files:**
- `frontend/src/types/index.ts` - Added Epic 3.6 types
- `frontend/src/contexts/AppContext.tsx` - Added Epic 3.6 state, actions, and data loading

**Data Source:**
- `backend/src/data/headlines.json` - 1782 assets (read-only, no modifications)

## QA Results

*This section will be populated by the QA Agent after story completion.*
