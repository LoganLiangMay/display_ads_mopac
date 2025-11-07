# Story 9.4: Build/Rebuild Iterate Winners UI

## Status

Draft

## Story

**As a** user,
**I want** to see a polished interface for iterating on high-performing assets,
**so that** I can generate variants similar to the Replace Underperformers experience.

## Acceptance Criteria

1. **Mirror Replace Underperformers UI layout**:
   - Left panel: Selected overperformers (read-only table with checkboxes)
   - Right panel: Generated variants (paired with left rows)
2. Left panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS
3. Right panel columns: Variant Text, Strategy Used (Marginal/Emotional/Benefit), Temperature, Preview Metrics (estimated)
4. **Two action buttons** (bottom bar):
   - "Generate Variants" (blue, right-aligned, primary) - triggers variant generation modal
   - "Apply Variants" (blue, right-aligned, primary) - enabled when variants selected
5. **Remove "Delete Headlines" button** - not applicable for winners
6. Variants generated via `/api/generate-variants` endpoint
7. User can select which variants to apply via checkboxes

## Integration Verification

- IV1: Split-panel layout matches Replace Underperformers aesthetic
- IV2: Selected overperformers populate left panel correctly
- IV3: Generated variants display in right panel with metadata
- IV4: "Generate Variants" button opens variant generation modal (Story 9.6)
- IV5: "Apply Variants" button enables when selections made
- IV6: No "Delete Headlines" button present

## Tasks / Subtasks

- [ ] **Task 1: Review existing VariantGenerationPanel implementation** (AC: 1, 2)
  - [ ] Read `frontend/src/components/variants/VariantGenerationPanel.tsx` (current implementation)
  - [ ] Compare current layout with ReplacementPanel.tsx structure (Story 9.3)
  - [ ] Document differences between current implementation and AC requirements
  - [ ] Identify what needs to be changed vs. what can be kept

- [ ] **Task 2: Update left panel table to match ReplacementPanel design** (AC: 1, 2)
  - [ ] Update left panel to display all required columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS (12 columns total)
  - [ ] Add checkboxes for row selection (mirror SelectedHeadlinesPanel from Story 9.3)
  - [ ] Implement sticky Asset Text column for horizontal scrolling
  - [ ] Apply same styling as SelectedHeadlinesPanel (borders, hover states, alignment)
  - [ ] Verify Campaign field displays correctly (should work after Story 9.3)
  - [ ] Format numeric columns with proper separators and units (currency, percentages)

- [ ] **Task 3: Redesign right panel to show variants in paired table rows** (AC: 1, 3)
  - [ ] Change current card-based layout to table layout matching left panel row height
  - [ ] Display 3 variant columns: "Variant 1", "Variant 2", "Variant 3" (horizontal layout)
  - [ ] Each cell shows: Checkbox + Variant Text + Metadata (Strategy, Temperature, Preview Metrics)
  - [ ] Metadata displayed below variant text (Strategy: same-length/emotional/benefit, Temperature: 0.7, Est. CTR: X%)
  - [ ] Empty cells show "No variant" placeholder when <3 variants generated
  - [ ] Apply blue background or visual differentiation (mirror SuggestionsPanel styling)
  - [ ] Ensure rows align perfectly with left panel (same height)

- [ ] **Task 4: Implement synchronized scrolling between panels** (AC: 1)
  - [ ] Add useRef hooks for left and right panel containers
  - [ ] Implement scroll event listeners to sync vertical scroll position
  - [ ] Use debouncing/RAF to prevent scroll performance issues
  - [ ] Test scrolling works smoothly with 50+ assets
  - [ ] Copy scroll synchronization logic from ReplacementPanel.tsx (lines 176-204)

- [ ] **Task 5: Update bottom action bar buttons** (AC: 4, 5)
  - [ ] Verify "Generate Variants" button exists and is styled correctly (blue, primary)
  - [ ] Verify "Apply Variants" button exists and is styled correctly (blue, primary)
  - [ ] Ensure "Generate Variants" is right-aligned
  - [ ] Ensure "Apply Variants" enables only when `state.selectedVariants.length > 0`
  - [ ] Remove "Delete Headlines" button if present (or verify it doesn't exist)
  - [ ] Add "Back" button on left side to navigate back to BalanceSheet

- [ ] **Task 6: Verify API integration for variant generation** (AC: 6)
  - [ ] Confirm `/api/generate-variants` endpoint is called with correct payload: `{ assetIds: number[] }`
  - [ ] Verify response format: `Variant[]` array with fields: id, originalAssetId, variantText, variantType, characterCount
  - [ ] Test that generated variants populate in `state.generatedVariants`
  - [ ] Verify variants are grouped by originalAssetId for table display
  - [ ] Handle loading state: show loading spinner in right panel during generation
  - [ ] Handle error state: show error message if API call fails

- [ ] **Task 7: Implement variant selection with checkboxes** (AC: 7)
  - [ ] Add Checkbox component to each variant cell in right panel
  - [ ] Bind checkbox state to `state.selectedVariants` array
  - [ ] Call `actions.toggleVariantSelection(variantId)` on checkbox change
  - [ ] Verify "Apply Variants" button enables/disables based on selection count
  - [ ] Test selection state persists during scroll and navigation

- [ ] **Task 8: Implement frozen header rows for both panels** (Nice-to-have from Epic 9.7)
  - [ ] Use sticky positioning for table headers in left panel
  - [ ] Use sticky positioning for table headers in right panel
  - [ ] Verify headers remain visible during vertical scroll
  - [ ] Match header styling from ReplacementPanel (gray background, border-bottom)

- [ ] **Task 9: Add pagination for large variant sets** (Nice-to-have from ReplacementPanel)
  - [ ] Add pagination state: currentPage, itemsPerPage (50 items/page)
  - [ ] Implement pagination controls in bottom action bar
  - [ ] Paginate both left and right panels together (keep rows aligned)
  - [ ] Reset to page 1 when new variants are generated

- [ ] **Task 10: End-to-end testing** (All AC, All IV)
  - [ ] Test navigation: Select assets → Iterate Overperformers → Verify Variant Panel displays
  - [ ] Test left panel: Verify all 12 columns display with correct data
  - [ ] Test variant generation: Click "Generate Variants" → Verify 3 variants appear per asset
  - [ ] Test right panel: Verify variant metadata displays (Strategy, Temperature, Est. Metrics)
  - [ ] Test selection: Select variants via checkboxes → Verify "Apply Variants" button enables
  - [ ] Test synchronized scrolling: Scroll left panel → Verify right panel scrolls in sync
  - [ ] Test frozen headers: Scroll vertically → Verify headers stay fixed
  - [ ] Test with large dataset (50+ assets) → Verify performance is acceptable
  - [ ] Test back navigation: Click "Back" → Verify returns to BalanceSheet
  - [ ] Verify no "Delete Headlines" button exists
  - [ ] Check browser console for errors

## Dev Notes

### Previous Story Insights

**From Story 9.2** (Fix Iterate Overperformers Navigation):
- Navigation from BalanceSheet → VariantGenerationPanel is now working correctly
- Button triggers `handleIterateOverperformers` which stores `selectedAssetIds` in AppContext before navigating
- Navigation uses `actions.setCurrentStep(3)` to reach Variant Generation Panel
- VariantGenerationPanel correctly reads from `state.selectedHeadlines` to filter high performers

**From Story 9.3** (Fix Replace Underperformers Panel Asset Population):
- Replace Underperformers panel serves as the design template for this story
- Key pattern: Split-panel layout with synchronized scrolling (lines 176-204)
- Left panel uses sticky Asset Text column for horizontal scrolling
- Campaign field added to HeadlineData type (fixes display issue)
- Pagination implemented: 50 items/page with controls in bottom action bar
- Metric dropdown pattern for dynamic data re-fetching (may apply to variants in future)

### Current Implementation Status

**VariantGenerationPanel.tsx** [Source: frontend/src/components/variants/VariantGenerationPanel.tsx:1-305]

**Current Layout (Lines 103-247)**:
- Header with title, back button, and DateRangePicker (lines 106-121)
- Split panel with fixed headers: "CURRENT ASSET TEXT" and "GENERATED VARIANTS" (lines 126-137)
- Left panel displays table with columns: Asset Text, Campaign, Ad Group, Ad ID, Impressions, Clicks (lines 151-187)
- Right panel displays variants in table format with 3 columns: "VARIANT 1", "VARIANT 2", "VARIANT 3" (lines 204-244)
- Bottom action bar with "Back", "Generate More Variants", "Start A/B Test" buttons (lines 257-284)

**Current Functionality**:
- ✅ Reads selected assets from `state.selectedHeadlines` (line 21-23)
- ✅ Groups variants by `originalAssetId` for table display (lines 26-31)
- ✅ "Generate More Variants" button calls `/api/generate-variants` API (lines 34-61)
- ✅ Synchronized vertical scrolling between panels (lines 74-101)
- ✅ Variant selection with checkboxes (lines 225-227)
- ✅ "Start A/B Test" button shows placeholder modal (Epic 7 feature, lines 64-67)
- ✅ Loading state during variant generation (lines 195-198)
- ⚠️ **ISSUE**: Left panel only shows 6 columns (missing CTR, Conversions, CVR, Cost, Revenue, ROAS)
- ⚠️ **ISSUE**: Right panel doesn't show metadata (Strategy, Temperature, Preview Metrics)
- ⚠️ **ISSUE**: "Start A/B Test" button should be renamed to "Apply Variants" per AC4
- ⚠️ **ISSUE**: No "Delete Headlines" button exists - this is correct per AC5 ✓

**What Needs to Change**:
1. **Left Panel** (AC2): Add 6 missing columns (CTR, Conversions, CVR, Cost, Revenue, ROAS)
2. **Right Panel** (AC3): Add metadata below variant text (Strategy, Temperature, Est. Metrics)
3. **Bottom Bar** (AC4): Rename "Start A/B Test" to "Apply Variants"
4. **Pagination** (Nice-to-have): Add pagination like ReplacementPanel (50 items/page)

**What Can Stay**:
1. ✅ Header layout and structure
2. ✅ Split-panel architecture with synchronized scrolling
3. ✅ Table-based layout (already implemented, not card-based)
4. ✅ "Generate More Variants" button and API integration
5. ✅ Variant selection with checkboxes
6. ✅ Loading and error states
7. ✅ Back navigation button

### Data Models

**Asset Interface** [Source: docs/architecture/data-models.md#Model: Asset, frontend/src/types/index.ts:40-66]
```typescript
interface Asset {
  // Identity
  id: number;
  assetText: string;
  assetTextId: number;
  assetType: 'Headline' | 'Description';

  // Performance Metrics (ALL required for left panel AC2)
  impressions: number;
  clicks: number;
  ctr: number;           // ← MISSING in current left panel
  conversions: number;   // ← MISSING in current left panel
  cvr: number;           // ← MISSING in current left panel
  cpc: number;
  cpa: number;
  costPerConversion: number;
  revenuePerConversion: number;
  revenue: number;       // ← MISSING in current left panel
  cost: number;          // ← MISSING in current left panel
  roas: number;          // ← MISSING in current left panel

  // Metadata
  pinPosition: number | null;
  campaign: string;
  adGroup: string;
  adId: number;
}
```

**Variant Interface** [Source: docs/architecture/data-models.md#Model: Variant, frontend/src/types/index.ts:128-138]
```typescript
interface Variant {
  id: number;                    // 10-digit integer ID
  originalAssetId: number;       // Reference to source Asset
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy: 'same-length' | 'emotional' | 'benefit-focused'
  characterCount: number;        // Length of variantText
  estimatedCTR?: number;         // AI-predicted CTR (future feature)
  estimatedCVR?: number;         // AI-predicted CVR (future feature)
  estimatedROAS?: number;        // AI-predicted ROAS (future feature)
  createdAt: string;             // ISO timestamp
}

type VariantType = 'same-length' | 'emotional' | 'benefit-focused' | 'question' | 'urgency';
```

**Note**: Preview Metrics (estimated CTR/CVR/ROAS) are optional fields. If not available from API, display placeholder text like "Est. CTR: --" or omit.

### API Integration

**POST /api/generate-variants** [Source: docs/architecture/api-specification.md#POST /api/generate-variants]
- Request payload:
  ```json
  {
    "assetIds": [123, 456, 789]
  }
  ```
- Response format:
  ```json
  [
    {
      "id": 1234567890,
      "originalAssetId": 123,
      "variantText": "Save 20% Today on Premium Plans",
      "variantType": "same-length",
      "characterCount": 30,
      "estimatedCTR": 5.2,
      "estimatedCVR": 2.1,
      "estimatedROAS": 4.5,
      "createdAt": "2025-11-07T12:00:00Z"
    },
    ...
  ]
  ```
- Generates up to 3 variants per asset
- Variant types: same-length (matches original), emotional (urgency/FOMO), benefit-focused (value prop)
- Performance: <5 seconds for batch generation (NFR3)

### AppContext State Management

**State Structure** [Source: frontend/src/contexts/AppContext.tsx, frontend/src/types/index.ts:186-189]
```typescript
interface AppState {
  currentStep: -1 | 0 | 1 | 2 | 3;  // Step 3 = VariantGenerationPanel
  selectedHeadlines: number[];      // Selected asset IDs from BalanceSheet
  assets: Asset[];                  // All assets with full metrics

  // Variant-specific state
  generatedVariants: Variant[];     // All generated variants
  selectedVariants: number[];       // IDs of selected variants
  loadingVariants: boolean;         // Loading state for variant generation
}
```

**Actions Available** [Source: frontend/src/types/index.ts:225-229]
- `setGeneratedVariants(variants: Variant[])` - replaces all variants
- `addGeneratedVariants(variants: Variant[])` - appends to existing variants
- `toggleVariantSelection(variantId: number)` - toggles variant checkbox
- `setLoadingVariants(loading: boolean)` - controls loading spinner
- `prevStep()` - navigates back to BalanceSheet

### File Locations

[Source: docs/architecture/unified-project-structure.md]
- Frontend components: `frontend/src/components/`
  - Variant panel: `frontend/src/components/variants/VariantGenerationPanel.tsx`
  - Replacement panel (reference): `frontend/src/components/ReplacementPanel.tsx`
  - Selected headlines panel (reference): `frontend/src/components/SelectedHeadlinesPanel.tsx`
  - Suggestions panel (reference): `frontend/src/components/SuggestionsPanel.tsx`
  - Shared components: `frontend/src/components/shared/` (DateRangePicker, LoadingSpinner)
  - UI components: `frontend/src/components/ui/` (Button, Checkbox, shadcn/ui)
- Context: `frontend/src/contexts/AppContext.tsx`
- Types: `frontend/src/types/index.ts`
- API client: `frontend/src/api/client.ts` (contains `generateVariants()` function)
- Backend API: `backend/src/routes/api.ts` (POST /api/generate-variants)

### Component Specifications

**VariantGenerationPanel Component** [Source: frontend/src/components/variants/VariantGenerationPanel.tsx]
- Props: None (reads from AppContext directly)
- State: `error`, `showPlaceholderModal`, refs for scroll sync
- High performers: Filtered from `state.assets` using `state.selectedHeadlines`
- Variants: Grouped by `originalAssetId` from `state.generatedVariants`
- Layout: Split-panel with synchronized scrolling
- Actions: Generate More Variants, Start A/B Test (to be renamed), Back

**ReplacementPanel Component (Reference)** [Source: frontend/src/components/ReplacementPanel.tsx]
- Similar split-panel architecture to VariantGenerationPanel
- Left panel: SelectedHeadlinesPanel with 12 columns (use as reference for left panel design)
- Right panel: SuggestionsPanel with paired suggestions (use as reference for right panel design)
- Scroll synchronization: Lines 176-204 (copy this pattern)
- Pagination: Lines 46-61 (50 items/page, can add to VariantGenerationPanel if needed)
- Bottom action bar: Lines 320-331 (use as reference for button styling and placement)

### Implementation Notes

**Recommended Implementation Approach**:

1. **Update Left Panel Table** (Task 2):
   - Add 6 missing columns to table header: CTR, Conversions, CVR, Cost, Revenue, ROAS
   - Add corresponding table cells in body with proper formatting:
     - CTR: `{asset.ctr.toFixed(2)}%`
     - Conversions: `{asset.conversions.toLocaleString()}`
     - CVR: `{asset.cvr.toFixed(2)}%`
     - Cost: `${asset.cost.toLocaleString()}`
     - Revenue: `${asset.revenue.toLocaleString()}`
     - ROAS: `{asset.roas.toFixed(2)}`
   - Reference SelectedHeadlinesPanel.tsx (Story 9.3) for exact column structure and styling

2. **Add Metadata to Right Panel Variants** (Task 3):
   - Below each `variant.variantText`, add a metadata section:
     ```tsx
     <div className="text-xs text-gray-500 mt-1">
       <div>Strategy: {variant.variantType}</div>
       <div>Length: {variant.characterCount} chars</div>
       {variant.estimatedCTR && <div>Est. CTR: {variant.estimatedCTR.toFixed(2)}%</div>}
       {variant.estimatedCVR && <div>Est. CVR: {variant.estimatedCVR.toFixed(2)}%</div>}
       {variant.estimatedROAS && <div>Est. ROAS: {variant.estimatedROAS.toFixed(2)}</div>}
     </div>
     ```
   - Apply blue background to variant cells (mirror SuggestionsPanel)

3. **Rename "Start A/B Test" Button** (Task 5):
   - Change button text from "Start A/B Test" to "Apply Variants"
   - Keep existing onClick handler (`handleStartABTest`) for now (Epic 7 will implement actual A/B test flow)
   - Ensure button enables only when `state.selectedVariants.length > 0`

4. **Add Pagination** (Task 9, Optional):
   - Copy pagination logic from ReplacementPanel.tsx (lines 46-61)
   - Add pagination controls to bottom action bar
   - Paginate both panels together to keep rows aligned

5. **Verify Scroll Synchronization** (Task 4):
   - Current implementation already has scroll sync (lines 74-101)
   - Test that it works correctly with new column additions
   - No code changes needed unless issues arise

### Testing

**Testing Strategy** [Source: docs/architecture/testing-strategy.md]
- MVP uses YOLO mode (no automated tests)
- Manual testing checklist:
  - Screen 3: Variants generate (3 types), table displays, selection works, approval works
  - Navigation: BalanceSheet → Iterate Overperformers → Variant Panel → Back
  - Error handling: API failures show user-friendly errors

**Manual Testing for This Story**:
1. **Happy path - variant generation**:
   - Select 5 assets in BalanceSheet
   - Click "Iterate Overperformers" → Navigate to Variant Panel
   - Verify left panel shows 5 assets with all 12 columns
   - Click "Generate More Variants" → Verify 3 variants appear per asset in right panel
   - Verify variant metadata displays (Strategy, Length, Est. Metrics)
   - Verify rows align between left and right panels

2. **Selection and button states**:
   - Select 0 variants → "Apply Variants" button disabled
   - Select 1+ variants → "Apply Variants" button enabled
   - Verify checkbox state persists during scroll

3. **Synchronized scrolling**:
   - Scroll left panel vertically → Verify right panel scrolls in sync
   - Scroll right panel vertically → Verify left panel scrolls in sync
   - Scroll left panel horizontally → Verify right panel does NOT scroll (independent horizontal scroll)

4. **Frozen headers**:
   - Scroll down in left panel → Verify table header stays fixed
   - Scroll down in right panel → Verify table header stays fixed

5. **Back navigation**:
   - Click "Back" button → Verify returns to BalanceSheet
   - Verify selected assets remain selected
   - Navigate back to Variant Panel → Verify generated variants are still present

6. **Large dataset performance**:
   - Select 50+ assets
   - Click "Generate More Variants"
   - Verify variant generation completes within acceptable time (<5 seconds per API spec)
   - Verify scrolling is smooth with 50+ rows

7. **Error handling**:
   - Simulate API failure (disconnect backend)
   - Click "Generate More Variants"
   - Verify error message displays
   - Verify panel doesn't crash

8. **Column alignment verification**:
   - Verify all columns in left panel display correctly
   - Verify CTR, CVR, ROAS show percentages with 2 decimals
   - Verify Cost and Revenue show currency formatting
   - Verify Impressions, Clicks, Conversions show comma separators

### Technical Constraints

[Source: docs/architecture/tech-stack.md]
- React 19.1.1 with TypeScript 5.9.3
- React Context API for state management (no Zustand/Redux)
- No React Router (state-based routing only)
- Fetch API for HTTP requests (no axios)
- shadcn/ui components for UI (Button, Checkbox, Table)
- Tailwind CSS v4 for styling

### Coding Standards

[Source: docs/architecture/coding-standards.md]
- **State Updates**: Never mutate Context state directly - use dispatch actions
- **Async/Await**: Use async/await, not .then()/.catch()
- **Type Sharing**: Define types in `types/` directory
- **Naming**: Components use PascalCase, handlers use camelCase with 'handle' prefix
- **No Hardcoded URLs**: Use relative URLs or env vars for API endpoints

### Design Reference

**Mirror Replace Underperformers Panel** (Story 9.3):
- Split-panel layout with 50/50 width split
- Synchronized vertical scrolling, independent horizontal scrolling
- Sticky table headers on both panels
- Bottom action bar with Back (left), action buttons (right)
- Pagination controls in bottom bar (optional for this story)
- Loading overlay during data fetches
- Blue background on right panel rows for visual differentiation

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-07 | 1.0 | Initial story creation | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

_To be populated by Dev Agent_

### Debug Log References

_To be populated by Dev Agent_

### Completion Notes List

_To be populated by Dev Agent_

### File List

_To be populated by Dev Agent_

## QA Results

_To be populated by QA Agent_
