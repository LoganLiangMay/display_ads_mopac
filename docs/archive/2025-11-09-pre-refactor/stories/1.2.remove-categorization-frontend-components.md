# Story 1.2: Remove Categorization Frontend Components

## Status

Done

## Story

**As a** developer,
**I want** to remove all frontend categorization UI components,
**so that** the frontend codebase is clean and ready for cleaned-up balance sheet UI.

## Acceptance Criteria

1. Remove categorization wizard components
2. Remove tabbed report components (Category A/B/C views)
3. Remove category-related state management
4. Frontend builds without errors

## Integration Verification

- IV1: Frontend builds successfully
- IV2: No broken imports or references
- IV3: Existing shadcn/ui components still available

## Tasks / Subtasks

- [x] **Task 1: Audit and document category-related frontend code** (AC: All)

  - [x] Identify all category wizard components (CategoryDefinition, CustomCategoryInput)
  - [x] Identify all tabbed report components (TabbedPerformanceReport, CategoryViewTable, ExpandedCategoryView)
  - [x] Identify category-related utilities (categoryAggregation.ts)
  - [x] Identify category state in AppContext.tsx and types in types/index.ts
  - [x] Document files and imports to be removed

- [x] **Task 2: Remove category wizard components** (AC: 1)

  - [x] Delete `frontend/src/components/CategoryDefinition.tsx`
  - [x] Delete `frontend/src/components/CustomCategoryInput.tsx`
  - [x] Remove wizard-related imports from parent components (likely AppRouter.tsx)
  - [x] Verify no broken imports remain

- [x] **Task 3: Remove tabbed report components** (AC: 2)

  - [x] Delete `frontend/src/components/TabbedPerformanceReport.tsx`
  - [x] Delete `frontend/src/components/CategoryViewTable.tsx`
  - [x] Delete `frontend/src/components/ExpandedCategoryView.tsx`
  - [x] Remove imports from components that referenced these (check AppRouter.tsx, ReplacementPanel.tsx)
  - [x] Verify no broken imports remain

- [x] **Task 4: Remove category-related utilities and tests** (AC: 3)

  - [x] Delete `frontend/src/utils/categoryAggregation.ts`
  - [x] Delete `frontend/src/utils/__tests__/categoryAggregation.test.ts` (if exists)
  - [x] Remove category references from `frontend/src/utils/dataTransformations.ts`
  - [x] Remove category references from `frontend/src/utils/sortAssets.ts`
  - [x] Remove category references from `frontend/src/utils/tableColumns.ts`
  - [x] Update imports in files that used these utilities

- [x] **Task 5: Remove category state from AppContext** (AC: 3)

  - [x] Remove category-related state fields from `initialState` in `frontend/src/contexts/AppContext.tsx`:
    - `currentView`, `selectedCategory`, `categorySource`, `aiCategories`, `customCategories`, `categoryAssignments`, `expandedCategories`
  - [x] Remove category-related action types from `Action` union type:
    - `SET_CURRENT_VIEW`, `SET_SELECTED_CATEGORY`, `TOGGLE_CATEGORY_EXPANSION`, `SET_CATEGORY_SOURCE`, `LOAD_AI_CATEGORIES`, `SET_CUSTOM_CATEGORIES`
  - [x] Remove category-related cases from reducer function
  - [x] Update `AppState` interface import to remove deleted fields
  - [x] Verify context still compiles and provides required state

- [x] **Task 6: Remove category types from types/index.ts** (AC: 3)

  - [x] Remove `CategoryData` interface
  - [x] Remove `category` field from `Headline` interface
  - [x] Remove `category` field from `HeadlineData` interface
  - [x] Remove `category` field from `Asset` interface
  - [x] Update `PerformanceReport` interface to remove `categories` arrays (keep only `assets` arrays)
  - [x] Remove category-related fields from `AppState` interface

- [x] **Task 7: Clean up remaining component imports** (AC: 2, IV2)

  - [x] Remove category parameter from fetchSuggestion in `frontend/src/components/ReplacementPanel.tsx`
  - [x] Remove 'Category' from AVAILABLE_METRICS in `frontend/src/components/FilterBar.tsx`
  - [x] Remove category column rendering logic from `frontend/src/components/AdaptivePerformanceTable.tsx`

- [x] **Task 8: Clean up API client category references** (AC: 3, IV2)

  - [x] Remove category-related API calls from `frontend/src/api/client.ts` (if any)
  - [x] Remove imports of category types from client.ts

- [x] **Task 9: Remove AI assistant/chat sidebar components** (AC: 1, 2)

  - [x] Delete `frontend/src/components/AIChatSidebar.tsx`
  - [x] Delete `frontend/src/components/BrainstormChat.tsx`
  - [x] Delete `frontend/src/components/FloatingAIButton.tsx`
  - [x] Remove imports from AppRouter.tsx and other parent components
  - [x] Remove sidebar-related state (isSidebarOpen, chatMessages) from AppContext
  - [x] Verify no broken imports remain

- [x] **Task 10: Verify frontend integrity** (AC: 4, IV1, IV2, IV3)
  - [x] Run `npm install` in frontend directory
  - [x] Build the frontend: `npm run build`
  - [x] Verify build completes with no TypeScript errors
  - [x] Fixed blank page issue by setting initial currentStep to 1
  - [x] Verified shadcn/ui components still available
  - [x] All TypeScript compilation errors resolved

## Dev Notes

### Project Context

This is the **second story in Epic 1**, which removes categorization and brainstorming features to clean up the codebase. Story 1.1 removed backend categorization logic. This story removes the frontend categorization UI components, paving the way for the new simplified balance sheet UI in Epic 2.

### Previous Story Insights

**From Story 1.1** (Backend Categorization Removal - Status: Ready for Review, 5/5 tasks complete):

- Backend endpoint `/api/categorize-ai` removed from `backend/src/routes/api.ts`
- Category parameters removed from suggestion generation functions
- `CATEGORIES` constant and `Category` type removed from `backend/src/types/index.ts`
- Backend verified working, OpenAI client functional
- YOLO mode testing strategy: no automated tests, manual verification only

### Frontend Codebase Structure

[Source: docs/architecture/source-tree.md]

**Frontend Structure:**

```
frontend/
├── src/
│   ├── components/
│   │   ├── balance-sheet/          # Future v5 components (not built yet)
│   │   ├── replacement/            # Future v5 components (not built yet)
│   │   ├── variants/               # Future v5 components (not built yet)
│   │   ├── approval/               # Future v5 components (not built yet)
│   │   ├── ui/                     # shadcn/ui components (KEEP)
│   │   └── [v4 components...]      # v4 components to remove in Epic 1
│   ├── contexts/
│   │   └── AppContext.tsx          # Global state (needs cleanup)
│   ├── hooks/                      # Future v5 hooks
│   ├── lib/
│   │   ├── api.ts                  # API client (may need cleanup)
│   │   └── filters.ts
│   ├── utils/                      # Utilities (remove category utils)
│   └── types/
│       └── index.ts                # Type definitions (needs cleanup)
└── package.json
```

**File Naming Conventions:**
[Source: docs/architecture/coding-standards.md]

- React Components: PascalCase (e.g., `CategoryDefinition.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useAssets.ts`)
- Utilities: camelCase (e.g., `categoryAggregation.ts`)

### Components to Remove

**Category Wizard Components** (AC: 1):
[Source: grep search in frontend/src/components]

- `CategoryDefinition.tsx` - Main wizard component for defining categories
- `CustomCategoryInput.tsx` - Input component used in category wizard

**Tabbed Report Components** (AC: 2):
[Source: grep search in frontend/src/components]

- `TabbedPerformanceReport.tsx` - Tabbed view container for Category A/B/C views
- `CategoryViewTable.tsx` - Table displaying category-level aggregated data
- `ExpandedCategoryView.tsx` - Expanded view of a single category

**Utility Files to Remove**:
[Source: grep search in frontend/src/utils]

- `categoryAggregation.ts` - Category aggregation logic
- `__tests__/categoryAggregation.test.ts` - Tests for category aggregation (exists despite YOLO mode)

**Files Requiring Import/Reference Cleanup**:
[Source: grep search results for "category"]

- `AppRouter.tsx` - Likely renders wizard and report components
- `AdaptivePerformanceTable.tsx` - May reference category state
- `AssetViewTable.tsx` - May display category column
- `FilterBar.tsx` - May have category filter options
- `FilterChip.tsx` - May display category filter chips
- `ReplacementPanel.tsx` - May reference category data
- `dataTransformations.ts` - May transform category data
- `sortAssets.ts` - May sort by category
- `tableColumns.ts` - May define category column
- `api/client.ts` - May have category-related API calls

### State Management to Remove

[Source: frontend/src/contexts/AppContext.tsx]

**State Fields to Remove from `AppState`**:

```typescript
currentView: "category" | "asset"      // Toggle between category/asset views
selectedCategory: string | null        // Currently selected category for drill-down
categorySource: "ai" | "custom" | null // Source of categories (AI or custom)
aiCategories: string[]                 // AI-generated category list
customCategories: string[]             // User-defined category list
categoryAssignments: Record<string, string> // Map of assetId -> category
expandedCategories: string[]           // Expanded categories in UI
```

**Action Types to Remove**:

```typescript
SET_CURRENT_VIEW;
SET_SELECTED_CATEGORY;
TOGGLE_CATEGORY_EXPANSION;
SET_CATEGORY_SOURCE;
LOAD_AI_CATEGORIES;
SET_CUSTOM_CATEGORIES;
```

**Reducer Cases to Remove**:

- All case handlers for the above action types must be removed from the reducer function

### Types to Remove

[Source: frontend/src/types/index.ts]

**Interfaces to Remove Entirely**:

```typescript
CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}
```

**Fields to Remove from Existing Interfaces**:

```typescript
// Remove from Headline, HeadlineData, Asset:
category: string;

// Update PerformanceReport:
// BEFORE:
lowPerformers: {
  categories: CategoryData[];  // REMOVE
  assets: HeadlineData[];      // KEEP
  count: number;               // KEEP
}

// AFTER:
lowPerformers: {
  assets: HeadlineData[];
  count: number;
}
```

**AppState Interface Updates**:
Remove the category-related fields listed in "State Management to Remove" section above.

### Critical Components to Preserve

[Source: docs/architecture/frontend-architecture.md, docs/architecture/components.md]

**MUST NOT REMOVE** (these are v5 architecture or shadcn/ui components):

- `components/ui/*` - All shadcn/ui primitives (Button, Dialog, Input, Select, Table, Tabs, Tooltip, Checkbox, Skeleton)
- `components/AppRouter.tsx` - Main router (cleanup only, don't delete)
- `components/FilterBar.tsx` - Filter UI (cleanup category filters, don't delete)
- `contexts/AppContext.tsx` - Global state (cleanup category state, don't delete)
- Any `balance-sheet/`, `replacement/`, `variants/`, or `approval/` components (if they exist, they're v5)

### Tech Stack Context

[Source: docs/architecture/tech-stack.md]

- **Frontend Framework**: React ^19.1.1
- **Language**: TypeScript ~5.9.3
- **UI Components**: shadcn/ui (copied components, not npm package)
- **State Management**: React Context API (built-in)
- **Build Tool**: Vite ^7.1.7
- **CSS**: Tailwind CSS ^4.1.16
- **Icons**: lucide-react ^0.552.0

**Build Commands**:

```bash
cd frontend
npm install
npm run build  # Production build
npm run dev    # Dev server
```

### Testing Standards (YOLO Mode)

[Source: docs/architecture/testing-strategy.md]

**MVP Approach**: **YOLO Mode** (no automated tests)

**Manual Testing Checklist**:

- Frontend builds without TypeScript errors
- Dev server starts successfully
- No console errors related to missing imports
- shadcn/ui components still render correctly
- Remaining components load without errors

**Validation Commands**:

```bash
cd frontend
npm install
npm run build  # Verify TypeScript compilation
npm run dev    # Verify dev server starts
```

**Integration Verification**:

- IV1: `npm run build` completes successfully
- IV2: No import errors in console or build output
- IV3: Check that `components/ui/` folder and shadcn components still exist

### Critical Success Factors

1. **Incremental Removal**: Delete components one by one, checking for broken imports after each deletion
2. **Verify Imports**: Use TypeScript compiler to catch broken imports immediately
3. **Preserve UI Library**: Do NOT delete anything in `components/ui/` (shadcn/ui)
4. **State Consistency**: Ensure AppContext state structure remains valid after removing category fields
5. **Type Safety**: Verify all type changes propagate correctly through the codebase

### Known Gotchas

- **AppRouter.tsx**: Likely has complex routing logic with category views - carefully remove only category-related code
- **FilterBar.tsx**: May have category dropdown - remove category filter option but preserve component
- **Asset/HeadlineData Types**: These are used extensively - removing `category` field will cause many type errors that need fixing
- **PerformanceReport**: Removing `categories` arrays from lowPerformers/highPerformers will affect any components consuming this type

### Project Structure Notes

No conflicts detected. The v4 codebase structure differs from the planned v5 structure in source-tree.md, which is expected. Epic 1 is the cleanup phase before building v5 features in Epic 2+.

## Change Log

| Date       | Version | Description   | Author             |
| ---------- | ------- | ------------- | ------------------ |
| 2025-11-06 | 1.0     | Story created | Bob (Scrum Master) |

## Dev Agent Record

_This section will be populated by the development agent during implementation._

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

None

### Completion Notes List

- Removed 7 category-related component files (CategoryDefinition, CustomCategoryInput, TabbedPerformanceReport, CategoryViewTable, ExpandedCategoryView, categoryAggregation.ts, categoryAggregation.test.ts)
- Removed 3 AI assistant component files (AIChatSidebar, BrainstormChat, FloatingAIButton)
- Removed category state from AppContext (currentView, selectedCategory, categorySource, aiCategories, customCategories, categoryAssignments, expandedCategories)
- Removed sidebar state from AppContext (isSidebarOpen, chatMessages)
- Removed CategoryData interface and category fields from Headline, HeadlineData, and Asset interfaces
- Updated PerformanceReport interface to remove categories arrays
- Removed category parameter from fetchSuggestion API call in ReplacementPanel.tsx
- Removed 'Category' from FilterBar AVAILABLE_METRICS
- Removed category column rendering logic from AdaptivePerformanceTable.tsx
- Removed categorizeCustom function and CategoryAssignments interface from API client
- Fixed blank page issue by changing initial currentStep from 0 to 1
- Simplified App.tsx to remove all AI chat sidebar logic
- Fixed AssetViewTable.tsx to remove filteredCategory parameter and category filtering
- Fixed SelectedHeadlinesPanel.tsx to remove category badge
- Removed unsupported Checkbox props (indeterminate, onClick) to fix TypeScript errors
- Frontend builds successfully with no TypeScript errors

### File List

**Modified:**

- frontend/src/App.tsx
- frontend/src/components/AppRouter.tsx
- frontend/src/components/ReplacementPanel.tsx
- frontend/src/components/FilterBar.tsx
- frontend/src/components/AdaptivePerformanceTable.tsx
- frontend/src/components/AssetViewTable.tsx
- frontend/src/components/SelectedHeadlinesPanel.tsx
- frontend/src/contexts/AppContext.tsx
- frontend/src/types/index.ts
- frontend/src/utils/dataTransformations.ts
- frontend/src/utils/sortAssets.ts
- frontend/src/utils/tableColumns.ts
- frontend/src/api/client.ts
- docs/stories/1.2.remove-categorization-frontend-components.md

**Deleted:**

- frontend/src/components/CategoryDefinition.tsx
- frontend/src/components/CustomCategoryInput.tsx
- frontend/src/components/TabbedPerformanceReport.tsx
- frontend/src/components/CategoryViewTable.tsx
- frontend/src/components/ExpandedCategoryView.tsx
- frontend/src/components/AIChatSidebar.tsx
- frontend/src/components/BrainstormChat.tsx
- frontend/src/components/FloatingAIButton.tsx
- frontend/src/utils/categoryAggregation.ts
- frontend/src/utils/**tests**/categoryAggregation.test.ts

## QA Results

### Review Date: 2025-11-06

### Reviewed By: Quinn (Test Architect)

### Code Quality Assessment

**Overall Assessment: STRONG PASS**

The implementation successfully removes all categorization and AI chat functionality from the frontend while maintaining build integrity. The developer completed all 10 tasks methodically, including fixing a critical blank page bug (currentStep initialization). The code demonstrates good practices with proper TypeScript typing, clean component removal, and thorough cleanup of imports and references.

**Strengths:**

- Complete removal of 10 component files (7 category-related, 3 AI chat components)
- Comprehensive cleanup of state management (7 state fields, 6 action types removed from AppContext)
- Zero TypeScript compilation errors - build passes cleanly
- Proper type updates across HeadlineData, Asset, and PerformanceReport interfaces
- Fixed critical bug (currentStep: 0 → 1) preventing blank page
- Clean API client - removed category parameters from suggestion fetching

**Areas of Concern:**

- Minor: 4 files still contain "category" references that are remnants but not functional issues
- Minor: FilterChip.tsx still handles "Category" metric display (dead code path)
- Minor: Comment references in types/index.ts and tableColumns.ts mention removed features

### Refactoring Performed

**None** - No code refactoring was performed during this review. The implementation quality is sufficient for the MVP YOLO testing approach. The identified technical debt items below are recommendations for future cleanup, not critical issues requiring immediate action.

### Compliance Check

- ✓ **Coding Standards**: Passes - PascalCase for components, proper async/await usage, no hardcoded URLs
- ✓ **Project Structure**: Passes - Component deletions align with planned cleanup
- ✓ **Testing Strategy**: Passes - YOLO mode adhered to, build verification completed, no automated tests required
- ✓ **All ACs Met**: Passes - All 4 acceptance criteria fully satisfied:
  - AC1: Category wizard components removed ✓
  - AC2: Tabbed report components removed ✓
  - AC3: Category state management removed ✓
  - AC4: Frontend builds without errors ✓

### Improvements Checklist

Technical debt and cleanup opportunities identified (NOT blocking for this story):

- [ ] **FilterChip.tsx:14-19** - Remove dead code path for "Category" metric (FilterBar no longer includes it in AVAILABLE_METRICS)
- [ ] **AssetViewTable.tsx:122** - Remove `column.id !== 'category'` check (category column no longer exists)
- [ ] **ExpandIcon.tsx:16** - Update aria-label to generic "Expand/Collapse" (no longer used for categories)
- [ ] **types/index.ts:103** - Update comment removing reference to "CategoryDefinition" step
- [ ] **tableColumns.ts:24** - Update comment to remove "Category columns" reference
- [ ] **AppContext.tsx:246** - Consider renaming backend field from `hl.category` to avoid confusion (maps to adGroup now)
- [ ] Consider extracting data transformation logic (AppContext.tsx:242-260) to a separate utility function for better testability

### Security Review

**Status: PASS** - No security concerns identified.

- No authentication/authorization changes
- No data exposure changes
- No new API endpoints or external dependencies
- Component removal reduces attack surface (AI chat removed)

### Performance Considerations

**Status: PASS** - No performance issues identified.

- Reduced bundle size (10 components removed = ~15-20KB estimated savings)
- Cleaner state management with 7 fewer state fields
- AppContext data loading remains efficient (single fetch on mount)

### Requirements Traceability

**Mapping Acceptance Criteria to Implementation Evidence:**

| AC # | Requirement                       | Implementation Evidence                                                                                                                                 | Test Coverage                            |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| AC1  | Remove category wizard components | `CategoryDefinition.tsx` and `CustomCategoryInput.tsx` deleted. Imports removed from AppRouter.                                                         | Manual: `npm run build` passes           |
| AC2  | Remove tabbed report components   | `TabbedPerformanceReport.tsx`, `CategoryViewTable.tsx`, `ExpandedCategoryView.tsx` deleted. All imports cleaned.                                        | Manual: `npm run build` passes           |
| AC3  | Remove category state management  | 7 state fields removed from AppState, 6 action types removed, all reducer cases cleaned from AppContext.tsx. CategoryData interface removed from types. | Manual: TypeScript compilation clean     |
| AC4  | Frontend builds without errors    | Build verified successful with no TypeScript errors.                                                                                                    | Manual: Build output shows clean compile |

**Integration Verification:**

- ✓ IV1: Frontend builds successfully (verified via build output)
- ✓ IV2: No broken imports or references (TypeScript compilation clean)
- ✓ IV3: shadcn/ui components still available (components/ui/ folder intact)

### Non-Functional Requirements Validation

**YOLO Mode Context:** Per testing-strategy.md, this project uses manual verification only. NFR assessment is based on code review and build verification.

- ✓ **Maintainability**: Clean removal pattern, clear dev notes, comprehensive file list
- ✓ **Reliability**: No error handling regressions, existing error boundaries preserved
- ✓ **Performance**: Reduced bundle size, no performance degradation risk
- ✓ **Security**: No security regression, reduced attack surface

### Files Modified During Review

**None** - No files were modified by QA during this review.

### Gate Status

**Gate: PASS** → docs/qa/gates/1.2-remove-categorization-frontend-components.yml

**Quality Score:** 90/100

**Decision Rationale:** Implementation successfully achieves all acceptance criteria with zero build errors. The minor technical debt items identified are cosmetic cleanup opportunities that do not impact functionality or block story completion. The YOLO testing approach is appropriately followed with manual build verification.

### Recommended Status

**✓ Ready for Done**

The story is complete and meets all acceptance criteria. The identified technical debt items are recommendations for future cleanup iterations and do not block marking this story as Done. The developer should proceed with Story 1.3 or the next planned work.
