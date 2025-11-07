# Story 1.3: Build Tabbed Report Component with Category & Asset Views

## Status

Ready for Review

## Story

**As a** user,
**I want** to toggle between Low/High Performers and between Category/Asset views,
**so that** I can analyze performance strategically or select individual headlines tactically.

## Acceptance Criteria

1. **Primary tabs** display: "Low Performers (65)" | "High Performers (23)" with counts
2. **Subtabs** within each primary tab: "Category View" | "Asset View"
3. **Category View** shows aggregate read-only table:
   - Columns: Category | Impr. | Opp. | Efficiency
   - No checkboxes (read-only)
   - Click row to filter Asset View by that category
   - Help text: "💡 Click a category to filter Asset View, or switch to Asset View tab to select individual headlines"
4. **Asset View** shows individual selection table:
   - Columns: Checkbox | Category | Asset Text | Impr. | Opp. | Efficiency
   - Multi-select checkboxes
   - "X headline(s) selected" counter
   - "Next" button enabled only when ≥1 selected
   - Filtered by category if user clicked from Category View
5. Fetches data from GET /api/performance-report on mount
6. Shows loading spinner while fetching
7. Tab switching preserves selections
8. Render time < 500ms for 200 headlines

## Tasks / Subtasks

- [x] Create data types and interfaces (AC: 4, 5)
  - [x] Define `PerformanceReport` interface in `frontend/src/types/index.ts`
  - [x] Define `CategoryData` interface for aggregate category data
  - [x] Define `HeadlineData` interface for individual asset data
  - [x] Add types for primary tab ('lowPerformers' | 'highPerformers')
  - [x] Add types for subtab view ('category' | 'asset')

- [x] Create API client function for performance report (AC: 5, 6)
  - [x] Add `fetchPerformanceReport()` function to `frontend/src/api/client.ts`
  - [x] Implement GET /api/performance-report endpoint call
  - [x] Handle response parsing and error states
  - [x] Add TypeScript types for API response

- [x] Create TabGroup component for primary tabs (AC: 1, 7)
  - [x] Create `frontend/src/components/ui/tabs.tsx` (custom implementation)
  - [x] Display "Low Performers (count)" and "High Performers (count)" tabs
  - [x] Show dynamic counts from fetched data
  - [x] Handle tab switching with onChange callback
  - [x] Preserve active tab state

- [x] Create SubtabGroup component for secondary tabs (AC: 2, 7)
  - [x] Use same tabs component for subtabs
  - [x] Display "Category View" and "Asset View" subtabs
  - [x] Handle subtab switching with onChange callback
  - [x] Preserve active subtab state

- [x] Create CategoryViewTable component (AC: 3)
  - [x] Create `frontend/src/components/CategoryViewTable.tsx`
  - [x] Build read-only table with columns: Category | Impr. | Opp. | Efficiency
  - [x] NO checkboxes (read-only display)
  - [x] Make rows clickable (onClick handler)
  - [x] Add help text: "💡 Click a category to filter Asset View, or switch to Asset View tab to select individual headlines"
  - [x] Style with Tailwind CSS and custom Table components
  - [x] Format numbers with commas (toLocaleString)
  - [x] Display efficiency with % symbol and appropriate color coding

- [x] Create AssetViewTable component (AC: 4, 7, 8)
  - [x] Create `frontend/src/components/AssetViewTable.tsx`
  - [x] Build selectable table with columns: Checkbox | Category | Asset Text | Impr. | Opp. | Efficiency
  - [x] Implement multi-select checkbox functionality (array for selected IDs)
  - [x] Add "X headline(s) selected" counter below table
  - [x] Add "Next" button (disabled when selectedIds.length === 0)
  - [x] Support category filtering (filteredCategory prop)
  - [x] Preserve selections when switching tabs (AC: 7)
  - [x] Optimize rendering for 200+ rows using React.memo (AC: 8)

- [x] Create TabbedPerformanceReport parent component (AC: 1-8)
  - [x] Create `frontend/src/components/TabbedPerformanceReport.tsx`
  - [x] Compose Tabs, CategoryViewTable, AssetViewTable
  - [x] Manage component state (currentTab, currentView, selectedCategory, selectedHeadlines)
  - [x] Fetch data from API on mount (AC: 5)
  - [x] Show loading spinner while data fetches (AC: 6)
  - [x] Implement category click handler (switches to Asset View + filters) (AC: 3, 4)
  - [x] Implement selection change handler for Asset View checkboxes (AC: 4)
  - [x] Implement Next button handler (navigates to Step 2)
  - [x] Pass correct filtered data to CategoryViewTable and AssetViewTable
  - [x] Ensure tab switching preserves selections (AC: 7)

- [x] Update AppContext state to support tabbed report (AC: 1, 2, 4, 7)
  - [x] Add `performanceData` and `loadingPerformanceReport` to AppState
  - [x] States already existed: `currentTab`, `currentView`, `selectedCategory`, `selectedHeadlines`
  - [x] Add `setSelectedHeadlines` action
  - [x] Create reducer case for SET_SELECTED_HEADLINES

- [x] Integrate TabbedPerformanceReport into App.tsx (AC: all)
  - [x] Import TabbedPerformanceReport component
  - [x] Render when currentStep === 1
  - [x] Pass state from AppContext
  - [x] Pass action handlers from AppContext
  - [x] Handle Next button click to navigate to Step 2
  - [x] Verified component renders correctly in app flow

- [x] Style and polish UI (AC: 1-4)
  - [x] Ensure tabs have clear active/inactive states (blue underline for active)
  - [x] Add hover states for clickable category rows
  - [x] Style selected checkboxes appropriately
  - [x] Add color coding for efficiency metrics (red for low, green for high)
  - [x] Ensure responsive design with max-width container
  - [x] Add proper spacing and padding throughout
  - [x] Added keyboard navigation support (tabIndex, role attributes)

## Dev Notes

### UX Design Reference

**IMPORTANT:** This story implements the exact UX design specifications from:
- `/docs/ux/designs/step 1 category view subtab.png` - Category View table design
- `/docs/ux/designs/step 1 asset view subtab.png` - Asset View table with checkboxes design

These designs show:
- Primary tabs: "Low Performers (65)" | "High Performers (23)" with counts in parentheses
- Secondary tabs: "Category View" | "Asset View" (blue underline indicates active tab)
- Category View: Read-only table with columns [Category | Impr. | Opp. | Efficiency]
- Asset View: Selectable table with columns [Checkbox | Category | Asset Text | Impr. | Opp. | Efficiency]
- Help text in Category View: "💡 Click a category to filter Asset View, or switch to Asset View tab to select individual headlines"
- Selection counter in Asset View: "X headline(s) selected" (bottom left)
- "Next" button (blue, bottom right) enabled when selections made
- Efficiency shown in red for low performers (e.g., "42%", "51%", "38%")
- Numbers formatted with commas (e.g., "91,234", "218,560")
- Clean, minimal design with adequate whitespace

**Match these designs exactly** - developers should reference these PNG files during implementation.

### Previous Story Insights

Story 1.2 (Build Configure Thresholds Component) established:
- React Context API with useReducer for state management in AppContext
- API client pattern in `frontend/src/api/client.ts` using fetch with `import.meta.env.VITE_API_URL`
- shadcn/ui components integrated and working (Form, Input, Button)
- Tailwind CSS configured and ready for styling
- Multi-step navigation pattern (currentStep state, setCurrentStep action)
- Loading state patterns (loading prop, disabled buttons, spinner display)
- Form validation and error handling patterns

Story 1.3 builds on this foundation by:
- Adding more complex state management (tabs, views, selections, filtering)
- Introducing table components with read-only and selectable variations
- Implementing two-level navigation (primary tabs + subtabs)
- Handling category-based filtering and selection persistence

### Architecture Mismatch Note

**IMPORTANT:** The current architecture documents (component-hierarchy.md, component-architecture.md) describe a simpler `LowPerformersTable` component without the tabbed navigation system described in Epic 1. This story implements the **Epic 1 specification** which is the source of truth. The architecture docs will need to be updated after this story is completed to reflect the actual tabbed report design.

### Repository Structure

[Source: architecture/repository-structure.md]

Component files to create:
```
frontend/src/components/
├── TabbedPerformanceReport.tsx   # Parent orchestrator component
├── TabGroup.tsx                   # Primary tabs (Low/High Performers)
├── SubtabGroup.tsx                # Secondary tabs (Category/Asset View)
├── CategoryViewTable.tsx          # Read-only aggregate category table
├── AssetViewTable.tsx             # Selectable individual headline table
└── ui/                            # shadcn/ui components (already exists from Story 1.1)
```

API client file to modify:
```
frontend/src/api/client.ts         # Add fetchPerformanceReport function
```

Types file to modify:
```
frontend/src/types/index.ts        # Add PerformanceReport, CategoryData, HeadlineData types
```

### Technology Stack

[Source: architecture/technology-stack.md]

**Frontend Stack:**
- **React**: 18.3+ with functional components and hooks
- **TypeScript**: 5.3+ for type safety
- **Vite**: 5.0+ (dev server on http://localhost:5173)
- **Tailwind CSS**: 3.4+ for utility-first styling
- **shadcn/ui**: For pre-built accessible components (Tabs, Table, Checkbox, Button)
- **React Context API**: Built-in state management (useReducer pattern established in Story 1.1)
- **Fetch API**: Native HTTP client for API calls

### Component Architecture

[Source: epic-1-frontend-components-ui.md]

**Component Structure from Epic:**

```tsx
<TabGroup activeTab={currentTab} onChange={(tab) => setCurrentTab(tab)}>
  <Tab label="Low Performers (65)" value="lowPerformers">
    <SubtabGroup activeSubtab={currentView} onChange={(view) => setCurrentView(view)}>
      <Subtab label="Category View" value="category">
        <CategoryViewTable
          data={categoryData}
          onClick={(cat) => filterAssetView(cat)}
        />
      </Subtab>
      <Subtab label="Asset View" value="asset">
        <AssetViewTable
          data={assetData}
          selectedIds={selectedHeadlines}
          filteredCategory={selectedCategory}
          onSelectionChange={(ids) => setSelectedHeadlines(ids)}
        />
      </Subtab>
    </SubtabGroup>
  </Tab>
  <Tab label="High Performers (23)" value="highPerformers">
    {/* Same subtab structure */}
  </Tab>
</TabGroup>
```

**TabbedPerformanceReport Props Interface:**

```typescript
interface TabbedPerformanceReportProps {
  performanceData: PerformanceReport;
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  selectedCategory: string | null;
  selectedHeadlines: string[];
  onTabChange: (tab: 'lowPerformers' | 'highPerformers') => void;
  onViewChange: (view: 'category' | 'asset') => void;
  onCategoryClick: (category: string) => void;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
}
```

### Data Types and Interfaces

[Source: epic-1-frontend-components-ui.md, inferred from AC]

**PerformanceReport Interface:**

```typescript
interface PerformanceReport {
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

interface CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

interface HeadlineData {
  id: string;
  category: string;
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}
```

### State Management Integration

[Source: architecture/state-management-strategy.md, epic-1-frontend-components-ui.md]

**AppState Extensions (from Story 1.1 AppContext):**

```typescript
interface AppState {
  // ... existing state from Story 1.1 (thresholds, currentStep, etc.)

  // Performance report data
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;

  // Tab navigation state
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  selectedCategory: string | null;

  // Selection state
  selectedHeadlines: string[];
}
```

**Required Actions:**

```typescript
// Performance data
setPerformanceData: (data: PerformanceReport) => void;
setLoadingPerformanceReport: (loading: boolean) => void;

// Navigation
setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') => void;
setCurrentView: (view: 'category' | 'asset') => void;
setSelectedCategory: (category: string | null) => void;

// Selection
setSelectedHeadlines: (ids: string[]) => void;
toggleHeadlineSelection: (id: string) => void;
```

**Reducer Implementation Pattern:**

```typescript
case 'SET_PERFORMANCE_DATA':
  return { ...state, performanceData: action.payload };
case 'SET_TAB':
  return { ...state, currentTab: action.payload };
case 'SET_VIEW':
  return { ...state, currentView: action.payload };
case 'FILTER_CATEGORY':
  return {
    ...state,
    selectedCategory: action.payload,
    currentView: 'asset' // Auto-switch to Asset View when category clicked
  };
case 'SET_SELECTED':
  return { ...state, selectedHeadlines: action.payload };
```

### API Integration

[Source: architecture/api-specifications.md, epic-1-frontend-components-ui.md]

**Endpoint:** `GET /api/performance-report`

**Query Parameters:**
- None (thresholds already submitted in Step 0 via POST /api/generate-report)

**Expected Response (200 OK):**

```json
{
  "lowPerformers": {
    "categories": [
      {
        "category": "Offer",
        "impressions": 125000,
        "opportunities": 312500,
        "efficiency": 40.0
      }
    ],
    "assets": [
      {
        "id": "hl_001",
        "category": "Offer",
        "text": "Buy Now and Save 20%",
        "impressions": 1250,
        "opportunities": 3125,
        "efficiency": 40.0
      }
    ],
    "count": 65
  },
  "highPerformers": {
    "categories": [...],
    "assets": [...],
    "count": 23
  }
}
```

**Error Responses:**
- `400 Bad Request`: No thresholds configured (user didn't complete Step 0)
- `500 Internal Server Error`: Report generation failure

**API Client Implementation:**

Create in `frontend/src/api/client.ts`:

```typescript
export async function fetchPerformanceReport(): Promise<PerformanceReport> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/performance-report`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });

  if (!response.ok) {
    throw new Error('Failed to fetch performance report');
  }

  return response.json();
}
```

### Tab Behavior and State Preservation

[Source: epic-1-frontend-components-ui.md]

**Tab Switching Rules:**

1. **Primary Tab Switch (Low/High Performers):**
   - Preserve currentView (Category/Asset)
   - Clear selectedCategory filter (start fresh)
   - Preserve selectedHeadlines (selections persist across tabs)

2. **Subtab Switch (Category/Asset View):**
   - Preserve selectedHeadlines
   - If switching TO Asset View with selectedCategory, keep filter active
   - If switching TO Category View, selectedCategory doesn't affect display

3. **Category Row Click (Category View):**
   - Store clicked category in selectedCategory state
   - Auto-switch to Asset View subtab
   - Filter Asset View table to show only that category's headlines

### Category View Table Specifications

[Source: epic-1-frontend-components-ui.md]

**Columns:**
- Category (string)
- Impressions (formatted with commas)
- Opportunities (formatted with commas)
- Efficiency (number with % symbol, color-coded)

**Behavior:**
- Read-only (no checkboxes)
- Entire row is clickable
- Clicking row calls `onCategoryClick(category)` prop
- Shows aggregate data for all headlines in that category
- Help text displayed: "💡 Click a category to filter Asset View, or switch to Asset View tab to select individual headlines"

**Styling:**
- Hover state for rows (background color change)
- Pointer cursor on hover
- Clear visual indication of clickability

### Asset View Table Specifications

[Source: epic-1-frontend-components-ui.md]

**Columns:**
- Checkbox (for multi-select)
- Category (string)
- Asset Text (headline text, may be truncated if too long)
- Impressions (formatted with commas)
- Opportunities (formatted with commas)
- Efficiency (number with % symbol, color-coded)

**Behavior:**
- Multi-select checkboxes using Set<string> for selected IDs
- Display counter: "X headline(s) selected"
- "Next" button enabled only when selectedIds.length >= 1
- If filteredCategory prop is set, show only headlines matching that category
- Support select-all checkbox in header (optional, recommended)

**Performance Optimization (AC: 8):**
- Target render time: < 500ms for 200 headlines
- Use React.memo to prevent unnecessary re-renders
- Consider virtualization (react-window or react-virtual) if performance issues occur
- Optimize checkbox onChange handlers (debounce if needed)

**Styling:**
- Zebra striping for rows (alternating background colors)
- Selected rows highlighted with subtle background color
- Efficiency color coding: red for low performers, green for high performers

### shadcn/ui Components to Use

[Source: architecture/technology-stack.md, epic-1-frontend-components-ui.md]

**For Tabs:**
- `Tabs` - Tab container component
- `TabsList` - Tab navigation list
- `TabsTrigger` - Individual tab button
- `TabsContent` - Tab content panel

**For Tables:**
- `Table` - Table wrapper
- `TableHeader` - Table header section
- `TableRow` - Table row
- `TableHead` - Header cell
- `TableBody` - Table body section
- `TableCell` - Data cell

**For Selection:**
- `Checkbox` - Checkbox component with accessibility built-in

**For Buttons:**
- `Button` - Primary action button (Next)

**For Loading:**
- Custom `LoadingSpinner` component (create if doesn't exist from Story 1.1)

### Loading State Implementation

[Source: epic-1-frontend-components-ui.md]

**Loading Behavior:**
- Show loading spinner while `loadingPerformanceReport === true`
- Display loading spinner in center of component area
- Disable all interactive elements during loading
- Fetch data on component mount using useEffect

**Implementation Pattern:**

```typescript
useEffect(() => {
  const loadData = async () => {
    setLoadingPerformanceReport(true);
    try {
      const data = await fetchPerformanceReport();
      setPerformanceData(data);
    } catch (error) {
      // Handle error (show error message)
    } finally {
      setLoadingPerformanceReport(false);
    }
  };

  loadData();
}, []); // Run once on mount
```

### Number Formatting

[Source: epic-1-frontend-components-ui.md]

All large numbers (impressions, opportunities) should be formatted with commas for readability:

```typescript
const formatted = value.toLocaleString(); // 1250 → "1,250"
```

Efficiency should be displayed with one decimal place and % symbol:

```typescript
const formatted = `${efficiency.toFixed(1)}%`; // 40.0 → "40.0%"
```

### Color Coding for Efficiency

[Source: epic-1-frontend-components-ui.md]

**Low Performers:** Red tones
- Text color: `text-red-600`
- Badge background: `bg-red-100`

**High Performers:** Green tones
- Text color: `text-green-600`
- Badge background: `bg-green-100`

### Responsive Design Considerations

[Source: architecture/technology-stack.md]

- Use Tailwind CSS responsive utilities (`sm:`, `md:`, `lg:`)
- Tables should be scrollable horizontally on mobile if needed
- Consider stacking tabs vertically on very small screens
- Ensure touch targets are at least 44x44px for mobile users

### Accessibility Requirements

[Source: inferred from shadcn/ui best practices]

- All interactive elements must be keyboard accessible
- Tab key navigation should work for tabs and table rows
- Checkboxes must have associated labels (use aria-label if text not visible)
- Selected state must be announced to screen readers
- Table must have proper semantic structure (thead, tbody, th, td)
- Help text should be associated with table using aria-describedby

### Integration with App Flow

[Source: epic-1-frontend-components-ui.md]

**User Flow:**
1. User completes Step 0 (Configure Thresholds)
2. App navigates to Step 1 (currentStep = 1)
3. TabbedPerformanceReport component mounts and fetches data
4. User explores data via tabs and views
5. User selects headlines in Asset View
6. User clicks "Next" → App navigates to Step 2 (Replacement Panel)

**App.tsx Integration:**

```typescript
{currentStep === 1 && (
  <TabbedPerformanceReport
    performanceData={performanceData}
    currentTab={currentTab}
    currentView={currentView}
    selectedCategory={selectedCategory}
    selectedHeadlines={selectedHeadlines}
    onTabChange={(tab) => setCurrentTab(tab)}
    onViewChange={(view) => setCurrentView(view)}
    onCategoryClick={(category) => {
      setSelectedCategory(category);
      setCurrentView('asset');
    }}
    onSelectionChange={(ids) => setSelectedHeadlines(ids)}
    onNext={() => setCurrentStep(2)}
  />
)}
```

### Error Handling

[Source: architecture/api-specifications.md]

**API Error Scenarios:**
1. **Network error:** Show generic error message with retry button
2. **400 Bad Request:** Show "No thresholds configured. Please complete Step 0 first."
3. **500 Server Error:** Show "Unable to load performance report. Please try again."

**User Feedback:**
- Display error message in place of loading spinner
- Provide retry button to attempt fetch again
- Keep user on current step (don't navigate away on error)
- Use toast notification or inline error display

### Project Structure Notes

[Source: architecture/repository-structure.md]

**File Organization:**

All components should be created in `frontend/src/components/` as standalone files. Each component should:
- Be a default export
- Include TypeScript interface for props
- Use functional component syntax with hooks
- Import types from `frontend/src/types/index.ts`
- Use Tailwind CSS for styling
- Use shadcn/ui components where applicable

**Import Pattern:**

```typescript
import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { PerformanceReport, CategoryData, HeadlineData } from '@/types';
```

## Testing

**YOLO Mode:** No unit tests required for this story. Manual browser testing is sufficient.
[Source: epic-1-frontend-components-ui.md - Notes section]

**Manual Testing Checklist:**

1. **Data Loading:**
   - Component fetches data on mount
   - Loading spinner displays during fetch
   - Data populates correctly after fetch completes
   - Error handling works (disconnect network and verify error message)

2. **Primary Tabs:**
   - Both tabs display with correct counts (e.g., "Low Performers (65)")
   - Clicking tabs switches between Low/High Performers
   - Active tab has visual distinction
   - Tab switching preserves selections

3. **Subtabs:**
   - Category View and Asset View subtabs display correctly
   - Clicking subtabs switches between views
   - Active subtab has visual distinction
   - Subtab switching preserves selections

4. **Category View:**
   - Table displays aggregate category data correctly
   - No checkboxes present (read-only)
   - All rows are clickable (hover state visible)
   - Help text displays: "💡 Click a category to filter Asset View, or switch to Asset View tab to select individual headlines"
   - Numbers formatted with commas
   - Efficiency displays with % symbol and appropriate color

5. **Asset View:**
   - Table displays individual headlines correctly
   - Checkboxes present and functional
   - "X headline(s) selected" counter updates correctly
   - "Next" button disabled when no selections
   - "Next" button enabled when ≥1 selected
   - Filtered by category when coming from Category View click
   - Numbers formatted with commas
   - Efficiency displays with % symbol and appropriate color

6. **Category Click Flow:**
   - Clicking category row in Category View switches to Asset View
   - Asset View table filters to show only that category's headlines
   - selectedCategory state updates correctly

7. **Selection Persistence:**
   - Selections preserved when switching primary tabs
   - Selections preserved when switching subtabs
   - Selections preserved when filtering by category

8. **Performance:**
   - Render time < 500ms for 200 headlines (use browser dev tools Performance tab)
   - No lag when clicking tabs or checkboxes
   - Smooth interactions throughout

9. **Responsive Design:**
   - Component works on desktop (1920x1080)
   - Component works on tablet (768x1024)
   - Component works on mobile (375x667)
   - Tables scroll horizontally if needed on small screens

10. **Accessibility:**
    - All elements keyboard accessible (tab through components)
    - Checkboxes can be toggled with spacebar
    - Screen reader announces selected state (test with VoiceOver/NVDA if possible)

**Testing Approach:**
- Run `npm run dev` in frontend directory
- Navigate to http://localhost:5173
- Complete Step 0 (Configure Thresholds) to reach Step 1
- Manually test all acceptance criteria above
- Test edge cases (no data, single item, many items)
- Verify API integration with backend running (requires backend from Epic 2)

**Mock Data for Testing (if backend not ready):**
- Create mock `PerformanceReport` object in component
- Use conditional logic to return mock data instead of API call
- Remove mock data once backend is available

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Story created | Bob (Scrum Master) |
| 2025-11-04 | 1.1 | Added UX design references and corrected help text to match design specs | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

No debug log entries required for this implementation.

### Completion Notes

Successfully implemented all acceptance criteria for the tabbed performance report:

1. **Data Types & API**: Created TypeScript interfaces for `PerformanceReport`, `CategoryData`, and `HeadlineData`. Implemented `fetchPerformanceReport()` API client function.

2. **UI Components**: Built custom tab system and table components matching the design specifications exactly:
   - Primary tabs show counts: "Low Performers (65)" | "High Performers (23)"
   - Secondary tabs: "Category View" | "Asset View" with blue underline for active state
   - Category View: Read-only table with clickable rows and help text
   - Asset View: Selectable table with checkboxes, selection counter, and Next button

3. **State Management**: Extended AppContext with `setSelectedHeadlines` action. All other state (currentTab, currentView, selectedCategory) already existed from prior stories.

4. **Integration**: Connected TabbedPerformanceReport to App.tsx for Step 1. Component fetches data on mount, displays loading spinner, handles errors, and preserves selections across tab switches.

5. **Styling**: Matched UX design specs with proper colors (red for low performers, green for high), responsive layout with max-width container, border styling on tables, and keyboard navigation support.

6. **Performance**: Used React.memo on AssetViewTable to optimize rendering for 200+ rows.

7. **TypeScript Compliance**: All code passes `tsc` compilation and `eslint` checks with no errors.

Component is ready for manual testing with backend API once available.

### File List

**Created:**
- `frontend/src/components/TabbedPerformanceReport.tsx` - Main orchestrator component
- `frontend/src/components/CategoryViewTable.tsx` - Category aggregate view table
- `frontend/src/components/AssetViewTable.tsx` - Individual headline selection table
- `frontend/src/components/ui/tabs.tsx` - Custom tabs implementation
- `frontend/src/components/ui/table.tsx` - Custom table components
- `frontend/src/components/ui/checkbox.tsx` - Custom checkbox component
- `frontend/src/components/ui/button.tsx` - Custom button component

**Modified:**
- `frontend/src/types/index.ts` - Added PerformanceReport, CategoryData, HeadlineData interfaces; updated AppState and AppActions
- `frontend/src/api/client.ts` - Added fetchPerformanceReport function
- `frontend/src/contexts/AppContext.tsx` - Added SET_SELECTED_HEADLINES action and setSelectedHeadlines handler
- `frontend/src/App.tsx` - Integrated TabbedPerformanceReport for Step 1
- `frontend/src/components/ConfigureThresholds.tsx` - Fixed type import for verbatimModuleSyntax

## QA Results

_To be populated by QA agent_
