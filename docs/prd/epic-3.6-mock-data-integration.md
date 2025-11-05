# Epic 3.6: Mock Data Integration for Epic 3.5

**Status:** Ready for Development
**Created:** 2025-11-05
**Priority:** High (Demo Dependency)
**Type:** Frontend State Management + Mock Data Wiring
**Sprint Duration:** 4-6 hours
**Dependencies:** Epic 3.5 (UI Components)

---

## Epic Goal

Connect Epic 3.5 UI components with mock data and client-side state management to enable an interactive, demo-ready experience WITHOUT making real backend API calls.

---

## Context

### The Problem

Epic 3.5 built the UI components for:

- Step 0: Category Definition (AI/Custom selection)
- Step 1: Performance Report (Category/Asset views, filtering, multi-select)

However, these components need:

- State management to track user interactions (filters, selections, view switching)
- Mock data to populate tables and demonstrate functionality
- NO real backend API calls (demo environment)

### The Solution

Create a lightweight React Context-based state management system that:

1. Provides pre-loaded mock data (assets, categories, metrics)
2. Handles client-side state for filters, selections, and navigation
3. Simulates AI categorization instantly (no API call)
4. Makes the app fully interactive for demos

---

## Scope Overview

### What We're Building

**Story 3.6.1: AppContext with Mock Data & State Management**

- React Context API setup with useReducer
- Mock asset data (500-1000 assets with rich metrics)
- Mock category data (AI-generated categories)
- State actions: filters, selections, view switching, category assignment

**Story 3.6.2: Step 0 Mock Categorization Wiring**

- "Use AI Categories" button → instantly loads mock categories (no API call)
- "Define Custom Categories" form → validates and stores in context
- Navigate to Step 1 with mock data loaded

**Story 3.6.3: Step 1 Filter & View State Wiring**

- Filter state management (add/remove/clear filters)
- Apply filters client-side to mock data
- View switching (Category ↔ Asset) with state persistence
- Multi-select state for assets
- Category aggregation logic for Category View

---

## Key Considerations

- **No Backend Calls:** All data is static and lives in frontend state
- **Demo-First:** Optimize for showing functionality, not production architecture
- **Performance:** Client-side filtering/sorting must be fast (<100ms)
- **Realistic Mock Data:** Assets should look like real Google Ads data
- **Extensibility:** Easy to swap mock data for real API calls later (Epic 3.9)

---

## Stories

### Story 3.6.1: AppContext with Mock Data & State Management

**As a** developer,
**I want** a centralized state management system with mock data,
**so that** all Epic 3.5 components can share state without prop drilling.

**Acceptance Criteria:**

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
     categorySource: "ai" | "custom" | null;
     customCategories: string[];
     aiCategories: string[];
     categoryAssignments: Record<string, string>; // assetId → category name

     // Step 1 State
     currentView: "category" | "asset";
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
     operator: "<" | "≤" | ">" | "≥" | "=";
     value: number | string[];
     unit?: "%" | "$";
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

**Technical Notes:**

- Mock data should be imported from separate file: `frontend/src/data/mockAssets.ts`
- Use `useMemo` to compute filtered/aggregated data
- Keep reducer pure (no side effects)
- Use TypeScript for type safety

**Mock Data Generation:**

- Use realistic Google Ads asset text (headlines like "50% Off Today Only", "Free Shipping on Orders Over $50")
- Vary efficiency from 10% to 95%
- Rich metrics correlate realistically (high CTR → higher efficiency)
- Categories distribute evenly (60-100 assets per category)

**Estimated Effort:** 3-4 hours

---

### Story 3.6.2: Step 0 Mock Categorization Wiring

**As a** user,
**I want** Step 0 to work with instant mock categorization,
**so that** I can demo the category selection flow without waiting for API calls.

**Acceptance Criteria:**

1. **"Use AI Categories" Button:**

   - Clicking button dispatches `loadAICategories()` action
   - Instantly loads pre-defined mock categories (no delay, no API call)
   - Shows brief "Loading..." state (200ms) for realism
   - Navigates to Step 1 with `categorySource='ai'`
   - Mock categories appear in Step 1 Category View

2. **"Define Custom Categories" Form:**

   - Form inputs bound to local state
   - "Generate Report" button dispatches `setCustomCategories(categories)`
   - Validates categories (no duplicates, 1-15 categories, non-empty)
   - Shows brief "Categorizing assets..." state (200ms)
   - Uses simple keyword matching to assign assets to custom categories
   - Navigates to Step 1 with `categorySource='custom'`

3. **Mock AI Categorization Logic:**

   - Pre-assign all 500-1000 mock assets to AI categories in mock data
   - No actual LLM call
   - Instant transition to Step 1

4. **Mock Custom Categorization Logic:**
   - Simple keyword matching: scan asset text for category keywords
   - Example: If user enters "Discount", assign assets containing "off", "sale", "discount" to "Discount" category
   - Fallback: Assign unmatched assets to "Other" category
   - All logic runs client-side in reducer

**Technical Notes:**

- Update `CategorySelectionPage.tsx` to use `useAppState()` and `useAppActions()`
- Remove any fetch() or API calls
- Use `setTimeout()` for 200ms fake loading state
- Navigation uses `dispatch({ type: 'NEXT_STEP' })`

**Component Files to Update:**

- `frontend/src/pages/CategorySelectionPage.tsx`
- `frontend/src/components/AICategorizationCard.tsx` (if separate)
- `frontend/src/components/CustomCategoryForm.tsx` (if separate)

**Estimated Effort:** 1-2 hours

---

### Story 3.6.3: Step 1 Filter & View State Wiring

**As a** user,
**I want** Step 1 filtering and view switching to work interactively,
**so that** I can demo the full performance report functionality.

**Acceptance Criteria:**

1. **Filter State Management:**

   - FilterBar component uses `useAppActions()` to dispatch filter actions
   - `addFilter()` → filter chip appears, table updates
   - `removeFilter()` → chip removed, table updates
   - `clearAllFilters()` → all chips removed, table shows all assets
   - Filters apply client-side using `filterAssets()` utility function
   - Filter logic uses AND combination (all filters must match)

2. **Filtered Data Computation:**

   - Create selector function: `getFilteredAssets(state: AppState): Asset[]`
   - Use `useMemo` to recompute only when filters or assets change
   - Filter happens in-memory (no API call)
   - Performance: <100ms for 1000 assets

3. **View Switching:**

   - Tab buttons dispatch `toggleView('category')` or `toggleView('asset')`
   - View state persists in context
   - Filters remain active when switching views
   - Selected assets remain selected when switching views

4. **Category View:**

   - Compute aggregated metrics per category using filtered assets
   - Use `useMemo` to aggregate: average efficiency, total clicks, etc.
   - Category aggregation logic in utility: `aggregateByCategory(assets: Asset[], categoryAssignments: Record<string, string>)`
   - Expandable rows use `toggleCategoryExpanded()` action
   - Expanded state persists in context

5. **Asset View:**

   - Display individual asset rows
   - Multi-select checkboxes dispatch `toggleAssetSelection(assetId)`
   - Selected IDs stored in context: `selectedAssetIds: Set<string>`
   - Bulk action bar appears when selections > 0
   - Selection count updates in real-time

6. **Result Count Display:**
   - Shows "Showing X of Y assets" below filter chips
   - X = filtered asset count
   - Y = total asset count
   - Updates in real-time as filters change

**Technical Notes:**

- Update `TabbedPerformanceReport.tsx` to use context
- Update `FilterBar.tsx` to dispatch filter actions
- Update `CategoryViewTable.tsx` to use aggregated data
- Update `AssetViewTable.tsx` to use filtered data and selections
- Create utility files:
  - `frontend/src/utils/filterAssets.ts`
  - `frontend/src/utils/aggregateByCategory.ts`

**Filter Logic (Client-Side):**

```typescript
function filterAssets(assets: Asset[], filters: Filter[]): Asset[] {
  return assets.filter((asset) => {
    return filters.every((filter) => {
      const value = asset[filter.metric.toLowerCase()];
      if (value === null || value === undefined) return false;

      switch (filter.operator) {
        case "<":
          return value < filter.value;
        case "≤":
          return value <= filter.value;
        case ">":
          return value > filter.value;
        case "≥":
          return value >= filter.value;
        case "=":
          return value === filter.value;
        default:
          return true;
      }
    });
  });
}
```

**Component Files to Update:**

- `frontend/src/pages/PerformanceReportPage.tsx`
- `frontend/src/components/TabbedPerformanceReport.tsx`
- `frontend/src/components/FilterBar.tsx`
- `frontend/src/components/CategoryViewTable.tsx`
- `frontend/src/components/AssetViewTable.tsx`
- `frontend/src/components/ResultCount.tsx`

**Estimated Effort:** 2-3 hours

---

## Dependencies

**Blocks:**

- Demo readiness (can show fully interactive Epic 3.5 UI)

**Blocked By:**

- Epic 3.5 (UI components must exist first)

**Parallel Work:**

- Epic 3.9 (Real API Integration) - can be built later to replace mock data

---

## Success Metrics

- **State Updates:** All user interactions update state correctly (<50ms)
- **Filter Performance:** Client-side filtering <100ms for 1000 assets
- **View Switching:** Instant (<50ms) with state persistence
- **Demo Readiness:** Fully interactive Step 0 → Step 1 flow works end-to-end
- **No API Calls:** Network tab shows 0 requests during demo
- **No Console Errors:** Clean console during entire demo flow

---

## Definition of Done

- [ ] AppContext created with useReducer and mock data
- [ ] Mock asset data (500-1000 assets) with rich metrics generated
- [ ] Mock AI categories (8-12 categories) with pre-assigned assets
- [ ] All state actions implemented and tested
- [ ] Step 0: "Use AI Categories" instantly loads mock categories
- [ ] Step 0: "Define Custom Categories" validates and assigns categories client-side
- [ ] Step 1: Filtering works client-side with real-time updates
- [ ] Step 1: View switching (Category ↔ Asset) works with state persistence
- [ ] Step 1: Multi-select works in Asset View
- [ ] Step 1: Category drill-down (expand/collapse) works
- [ ] Step 1: Category aggregation shows correct averaged metrics
- [ ] No API calls made during any user interaction
- [ ] Performance benchmarks met (<100ms filtering, <50ms view switching)
- [ ] Manual testing confirms full Step 0 → Step 1 flow works
- [ ] No console errors or warnings
- [ ] Demo-ready for presentation

---

## Notes

- **Demo-First Architecture:** This epic prioritizes demo readiness over production architecture
- **No Backend Required:** App works fully offline with mock data
- **Easy Migration Path:** Mock data can be swapped for real API calls in Epic 3.9
- **Context Over Redux:** Using React Context API keeps dependencies light
- **Client-Side Everything:** All filtering, sorting, aggregation happens in browser
- **Realistic Mock Data:** Assets should feel like real Google Ads data for credibility

---

## Future Work (Epic 3.9: Real API Integration)

After demo, Epic 3.9 will:

- Replace `loadAICategories()` with real `POST /api/categorize-ai`
- Replace custom categorization with real `POST /api/categorize-custom`
- Add loading states for actual network requests
- Add error handling for failed API calls
- Keep same state structure for easy migration

---

**Epic Owner:** Frontend Engineer
**Created:** 2025-11-05
**Target Demo Date:** 2025-11-05 (1 hour)
