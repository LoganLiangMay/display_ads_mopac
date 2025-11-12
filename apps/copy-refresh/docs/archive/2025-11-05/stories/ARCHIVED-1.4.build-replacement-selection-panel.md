# Story 1.4: Build Replacement Selection Panel (Step 2)

## Status

Ready for Review

## Story

**As a** user,
**I want** to see suggested replacements for selected losers,
**so that** I can choose how to replace them.

## Acceptance Criteria

1. Left panel shows selected losers (read-only)
2. Right panel shows: Original | Suggested Replacement for each loser
3. Suggestions fetched from POST /api/suggestions (show loading spinner)
4. 4 action buttons visible: Apply, Create Tests, Generate Variants, Brainstorm
5. Back/Done buttons for navigation
6. All button states handled (disabled during API calls)

## Tasks / Subtasks

- [x] Create data types and interfaces for suggestions (AC: 2, 3)
  - [x] Define `SuggestionData` interface in `frontend/src/types/index.ts`
  - [x] Add types for suggestion loading states
  - [x] Extend AppState with `suggestions: Record<string, string>` (headlineId -> suggestion)
  - [x] Extend AppState with `loadingSuggestions: Record<string, boolean>`

- [x] Create API client function for fetching suggestions (AC: 3)
  - [x] Add `fetchSuggestion(headlineId, originalHeadline, category, context?)` to `frontend/src/api/client.ts`
  - [x] Implement POST /api/suggestions endpoint call
  - [x] Handle response parsing and error states
  - [x] Add TypeScript types for API request/response

- [x] Create SelectedHeadlinesPanel component (left panel) (AC: 1, 5)
  - [x] Create `frontend/src/components/SelectedHeadlinesPanel.tsx`
  - [x] Display read-only list of selected headlines
  - [x] Show category badge and efficiency for each headline
  - [x] Format efficiency with color coding (red for low performers)
  - [x] Add "Back" button to return to Step 1
  - [x] Style with Tailwind CSS

- [x] Create SuggestionRow component (AC: 2, 3, 4)
  - [x] Create `frontend/src/components/SuggestionRow.tsx`
  - [x] Display original headline text
  - [x] Display suggested replacement (or loading spinner)
  - [x] Show loading skeleton while suggestion is generating
  - [x] Add 4 action buttons: Apply, Create Tests, Generate Variants, Brainstorm
  - [x] Disable buttons while suggestion is loading
  - [x] Style buttons appropriately (Apply = primary, others = secondary)

- [x] Create SuggestionsPanel component (right panel) (AC: 2, 3, 4)
  - [x] Create `frontend/src/components/SuggestionsPanel.tsx`
  - [x] Compose multiple SuggestionRow components
  - [x] Pass suggestion data and handlers to each row
  - [x] Handle "Done" button to complete workflow
  - [x] Style with Tailwind CSS

- [x] Create ReplacementPanel parent component (AC: 1-6)
  - [x] Create `frontend/src/components/ReplacementPanel.tsx`
  - [x] Compose SelectedHeadlinesPanel and SuggestionsPanel in two-column layout
  - [x] Fetch suggestions for all selected headlines on mount (parallel requests)
  - [x] Manage loading states per suggestion
  - [x] Implement button handlers:
    - [x] `onApply` - store action, open confirmation modal (Story 1.5)
    - [x] `onCreateTest` - store action, open confirmation modal (Story 1.5)
    - [x] `onGenerateVariants` - trigger variants generation (Story 1.5 or future)
    - [x] `onBrainstorm` - open chat modal (Story 1.6)
  - [x] Implement Back button handler (navigate to Step 1)
  - [x] Implement Done button handler (complete workflow)
  - [x] Use responsive Tailwind grid for two-column layout

- [x] Update AppContext state for replacement panel (AC: 2, 3)
  - [x] Add `suggestions` state to AppContext (already exists per state-management-strategy.md)
  - [x] Add `loadingSuggestions` state to AppContext (already exists)
  - [x] Create `setSuggestion` action
  - [x] Create `setLoadingSuggestion` action
  - [x] Add reducer cases for SET_SUGGESTION and SET_LOADING_SUGGESTION

- [x] Integrate ReplacementPanel into App.tsx (AC: all)
  - [x] Import ReplacementPanel component
  - [x] Render when currentStep === 2
  - [x] Pass selectedHeadlines from AppContext
  - [x] Pass suggestions and loadingSuggestions from AppContext
  - [x] Pass action handlers from AppContext
  - [x] Handle Back button click to navigate to Step 1
  - [x] Verified component renders correctly in app flow

- [x] Style and polish UI (AC: 1-6)
  - [x] Ensure two-column layout is responsive (stack on mobile)
  - [x] Add proper spacing and padding throughout
  - [x] Style loading skeletons for suggestions
  - [x] Add hover states for buttons
  - [x] Ensure disabled button states are visually distinct
  - [x] Add keyboard navigation support (tab through buttons)
  - [x] Ensure color coding for efficiency badges

## Dev Notes

### UX Design Reference

**IMPORTANT:** This story implements the exact UX design specifications from:
- `/docs/ux/designs/step 2 low performers table.png` - Replacement panel design showing left panel (selected headlines) and right panel (suggestions with action buttons)
- `/docs/ux/designs/step 3 bulk replacement view.png` - Bulk replacement view showing multiple suggestions

These designs show:
- **Two-column layout**: Left panel (selected headlines list) | Right panel (suggestions with actions)
- **Left panel**: Read-only list showing Category badge, Asset Text, Efficiency %
- **Right panel**: Original headline → Suggested replacement
- **4 action buttons per suggestion**: Apply | Create Tests | Generate Variants | Brainstorm
- **Navigation buttons**: "Back" (bottom left) and "Done" (bottom right)
- **Loading state**: Spinner or skeleton while suggestions generate
- **Button styling**: Apply button is primary (blue), others are secondary (outline or gray)

**Match these designs exactly** - developers should reference these PNG files during implementation.

### Previous Story Insights

Story 1.3 (Build Tabbed Report Component) established:
- AppContext with React Context API + useReducer pattern
- API client pattern in `frontend/src/api/client.ts` using fetch with `import.meta.env.VITE_API_URL`
- shadcn/ui components integrated (Button, Tabs, Table, Checkbox)
- State management for `selectedHeadlines` (array of headline IDs)
- Multi-step navigation pattern (currentStep state)
- Loading state patterns (loading prop, disabled buttons, spinner display)
- Color coding for efficiency metrics (red for low performers)

Story 1.4 builds on this foundation by:
- Fetching suggestions from backend API (POST /api/suggestions)
- Managing per-item loading states (loadingSuggestions Record)
- Implementing complex action handlers (Apply, Create Tests, Generate Variants, Brainstorm)
- Creating a two-panel layout for data display and interaction

### Repository Structure

[Source: architecture/repository-structure.md]

Component files to create:
```
frontend/src/components/
├── ReplacementPanel.tsx          # Parent orchestrator component
├── SelectedHeadlinesPanel.tsx    # Left panel: read-only selected headlines
├── SuggestionsPanel.tsx          # Right panel: suggestions grid
└── SuggestionRow.tsx             # Individual suggestion with action buttons
```

API client file to modify:
```
frontend/src/api/client.ts        # Add fetchSuggestion function
```

Types file to modify:
```
frontend/src/types/index.ts       # Add SuggestionData types
```

### Technology Stack

[Source: architecture/technology-stack.md]

**Frontend Stack:**
- **React**: 18.3+ with functional components and hooks
- **TypeScript**: 5.3+ for type safety
- **Vite**: 5.0+ (dev server on http://localhost:5173)
- **Tailwind CSS**: 3.4+ for utility-first styling
- **shadcn/ui**: For pre-built accessible components (Button, Skeleton)
- **React Context API**: Built-in state management (useReducer pattern established in Story 1.1)
- **Fetch API**: Native HTTP client for API calls

### Component Architecture

[Source: architecture/component-architecture.md]

**Component Structure from Architecture:**

```tsx
<ReplacementPanel
  selectedHeadlines={selectedHeadlines}
  suggestions={suggestions}
  loadingSuggestions={loadingSuggestions}
  onBack={() => goToStep(1)}
  onApply={(headlineId, suggestion) => handleApply(headlineId, suggestion)}
  onCreateTest={(headlineId, suggestion) => handleCreateTest(headlineId, suggestion)}
  onGenerateVariants={(headlineId) => handleVariants(headlineId)}
  onBrainstorm={(headlineId) => handleBrainstorm(headlineId)}
/>
```

**ReplacementPanel Props Interface:**

```typescript
interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[];
  suggestions: Record<string, string>;
  loadingSuggestions: Record<string, boolean>;
  onBack: () => void;
  onApply: (headlineId: string, suggestion: string) => void;
  onCreateTest: (headlineId: string, suggestion: string) => void;
  onGenerateVariants: (headlineId: string) => void;
  onBrainstorm: (headlineId: string) => void;
}
```

### Data Types and Interfaces

[Source: architecture/state-management-strategy.md, inferred from AC]

**Suggestion Types:**

```typescript
// No new types needed - use existing HeadlineData from Story 1.3
// Suggestions stored as Record<string, string> mapping headlineId -> suggestion text
// Loading states stored as Record<string, boolean> mapping headlineId -> loading status

// Example AppState extensions (already exist per state-management-strategy.md):
interface AppState {
  // ... existing state from Stories 1.1-1.3

  // Step 2: Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;
}
```

### State Management Integration

[Source: architecture/state-management-strategy.md]

**AppState Extensions (from Story 1.1 AppContext):**

Already defined in state-management-strategy.md:

```typescript
interface AppState {
  // ... existing state from Stories 1.1-1.3

  // Step 2: Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;
}
```

**Required Actions:**

```typescript
// Suggestions
setSuggestion: (headlineId: string, suggestion: string) => void;
setLoadingSuggestion: (headlineId: string, loading: boolean) => void;
```

**Reducer Implementation Pattern:**

```typescript
case 'SET_SUGGESTION':
  return {
    ...state,
    suggestions: {
      ...state.suggestions,
      [action.payload.headlineId]: action.payload.suggestion
    }
  };

case 'SET_LOADING_SUGGESTION':
  return {
    ...state,
    loadingSuggestions: {
      ...state.loadingSuggestions,
      [action.payload.headlineId]: action.payload.loading
    }
  };
```

### API Integration

[Source: architecture/api-specifications.md]

**Endpoint:** `POST /api/suggestions`

**Request Body:**

```json
{
  "original_headline": "Buy Now and Save 20%",
  "category": "Offer",
  "context": "Black Friday sale for electronics" // Optional
}
```

**Expected Response (200 OK):**

```json
{
  "suggestion": "Black Friday Deal: Save 20% on Electronics Today",
  "latency_ms": 2341
}
```

**Error Responses:**
- `400 Bad Request`: Missing `original_headline`
- `500 Internal Server Error`: OpenAI API failure
- `503 Service Unavailable`: OpenAI rate limit

**API Client Implementation:**

Create in `frontend/src/api/client.ts`:

```typescript
export async function fetchSuggestion(
  originalHeadline: string,
  category: string,
  context?: string
): Promise<string> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      original_headline: originalHeadline,
      category,
      context
    })
  });

  if (!response.ok) {
    throw new Error('Failed to fetch suggestion');
  }

  const data = await response.json();
  return data.suggestion;
}
```

### Component Behavior and Interaction

[Source: architecture/component-architecture.md, epic-1-frontend-components-ui.md]

**Loading Behavior:**

- On mount, ReplacementPanel fetches suggestions for all selected headlines **in parallel**
- Each suggestion request is independent (use `Promise.all` or individual async calls)
- Display loading skeleton/spinner for each suggestion while fetching
- Update suggestions state as each response arrives
- Buttons remain disabled until suggestion is loaded

**Action Button Handlers:**

1. **Apply Button:**
   - Opens confirmation modal (Story 1.5 - ConfirmationModal)
   - Passes action type 'apply' and headline to modal
   - Modal shows success message

2. **Create Test Button:**
   - Opens confirmation modal (Story 1.5 - ConfirmationModal)
   - Passes action type 'test' and headline to modal
   - Modal shows test creation success message

3. **Generate Variants Button:**
   - Future functionality (may be implemented in Story 1.5 or later)
   - Will call POST /api/variants to get 5 variant suggestions
   - Display variants as selectable list below suggestion

4. **Brainstorm Button:**
   - Opens conversational chat modal (Story 1.6 - BrainstormChat)
   - Passes original headline context to chat
   - User can refine suggestions interactively

**Navigation Buttons:**

- **Back Button:** Returns to Step 1 (TabbedPerformanceReport) via `goToStep(1)`
- **Done Button:** Completes workflow, possibly returns to Step 1 or shows completion state

### Two-Column Layout Specifications

[Source: epic-1-frontend-components-ui.md, UX designs]

**Layout Structure:**

```
┌─────────────────────────────────────────────────────────┐
│ Step 2: Replacement Panel                              │
├──────────────────────┬──────────────────────────────────┤
│ Selected Headlines   │ Suggestions                      │
│ (Left Panel)         │ (Right Panel)                    │
│                      │                                  │
│ ┌──────────────────┐ │ ┌──────────────────────────────┐ │
│ │ Category Badge   │ │ │ Original → Suggestion        │ │
│ │ Asset Text       │ │ │ [Apply] [Test] [Variants]    │ │
│ │ Efficiency: 42%  │ │ │ [Brainstorm]                 │ │
│ └──────────────────┘ │ └──────────────────────────────┘ │
│                      │                                  │
│ ┌──────────────────┐ │ ┌──────────────────────────────┐ │
│ │ Category Badge   │ │ │ Original → Suggestion        │ │
│ │ Asset Text       │ │ │ [Loading...]                 │ │
│ │ Efficiency: 38%  │ │ │                              │ │
│ └──────────────────┘ │ └──────────────────────────────┘ │
│                      │                                  │
│ [Back]               │                         [Done]   │
└──────────────────────┴──────────────────────────────────┘
```

**Tailwind CSS Grid Implementation:**

```tsx
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto p-6">
  <SelectedHeadlinesPanel headlines={selectedHeadlines} onBack={onBack} />
  <SuggestionsPanel
    headlines={selectedHeadlines}
    suggestions={suggestions}
    loadingSuggestions={loadingSuggestions}
    onApply={onApply}
    onCreateTest={onCreateTest}
    onGenerateVariants={onGenerateVariants}
    onBrainstorm={onBrainstorm}
  />
</div>
```

**Responsive Design:**
- Desktop (lg+): Two columns side by side
- Mobile/Tablet: Stack panels vertically (single column)

### shadcn/ui Components to Use

[Source: architecture/technology-stack.md]

**For Buttons:**
- `Button` - Primary action buttons (Apply, Create Tests, etc.)
- Variants: `variant="default"` (primary), `variant="outline"` (secondary)

**For Loading:**
- `Skeleton` - Loading placeholder for suggestion text
- Custom `LoadingSpinner` component (if exists from Story 1.1-1.3)

**For Badges:**
- Custom badge component using Tailwind classes for category labels

### Loading State Implementation

[Source: architecture/component-architecture.md]

**Parallel Suggestion Fetching:**

```typescript
useEffect(() => {
  const fetchAllSuggestions = async () => {
    const fetchPromises = selectedHeadlines.map(async (headline) => {
      setLoadingSuggestion(headline.id, true);
      try {
        const suggestion = await fetchSuggestion(headline.text, headline.category);
        setSuggestion(headline.id, suggestion);
      } catch (error) {
        // Handle error (show error message)
      } finally {
        setLoadingSuggestion(headline.id, false);
      }
    });

    await Promise.allSettled(fetchPromises);
  };

  fetchAllSuggestions();
}, []); // Run once on mount
```

**Loading UI per Suggestion:**

```tsx
{loadingSuggestions[headline.id] ? (
  <div className="space-y-2">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
  </div>
) : (
  <p className="text-sm">{suggestions[headline.id]}</p>
)}
```

### Error Handling

[Source: architecture/api-specifications.md]

**API Error Scenarios:**
1. **Network error:** Show generic error message with retry button
2. **400 Bad Request:** Show "Invalid headline data. Please try again."
3. **500 Server Error:** Show "Unable to generate suggestion. Please try again."
4. **503 Service Unavailable:** Show "Service temporarily unavailable. Please try again later."

**User Feedback:**
- Display error message in place of suggestion text
- Provide retry button to attempt fetch again
- Keep user on current step (don't navigate away on error)
- Use inline error display (not toast notifications)

### Button States and Styling

[Source: UX designs, epic-1-frontend-components-ui.md]

**Button States:**

- **Enabled:** User can click button (suggestion loaded)
- **Disabled:** Button grayed out (suggestion loading or action in progress)
- **Hover:** Subtle background color change
- **Active/Focus:** Visible outline for keyboard navigation

**Button Styling:**

```tsx
// Apply button (primary action)
<Button variant="default" disabled={loading}>Apply</Button>

// Other buttons (secondary actions)
<Button variant="outline" disabled={loading}>Create Tests</Button>
<Button variant="outline" disabled={loading}>Generate Variants</Button>
<Button variant="outline" disabled={loading}>Brainstorm</Button>
```

### Accessibility Requirements

[Source: inferred from shadcn/ui best practices]

- All buttons must be keyboard accessible
- Tab key navigation should work through all interactive elements
- Buttons must have clear focus indicators
- Loading states must be announced to screen readers (aria-live regions)
- Error messages must be associated with failed suggestion (aria-describedby)
- Disabled button states must be visually and semantically distinct

### Integration with App Flow

[Source: epic-1-frontend-components-ui.md]

**User Flow:**
1. User completes Step 1 (Tabbed Report) with ≥1 headline selected
2. User clicks "Next" → App navigates to Step 2 (currentStep = 2)
3. ReplacementPanel component mounts and fetches suggestions for all selected headlines
4. User reviews suggestions and selects action:
   - **Apply** → Opens confirmation modal (Story 1.5)
   - **Create Test** → Opens confirmation modal (Story 1.5)
   - **Generate Variants** → Future functionality (Story 1.5 or later)
   - **Brainstorm** → Opens chat modal (Story 1.6)
5. User clicks "Back" → App navigates to Step 1 (currentStep = 1)
6. User clicks "Done" → Completes workflow (may return to Step 1)

**App.tsx Integration:**

```typescript
{currentStep === 2 && (
  <ReplacementPanel
    selectedHeadlines={selectedHeadlines.map(id =>
      performanceData?.lowPerformers.assets.find(h => h.id === id) ||
      performanceData?.highPerformers.assets.find(h => h.id === id)
    ).filter(Boolean)}
    suggestions={suggestions}
    loadingSuggestions={loadingSuggestions}
    onBack={() => goToStep(1)}
    onApply={(headlineId, suggestion) => {
      // Open confirmation modal (Story 1.5)
      openConfirmationModal('apply', suggestion);
    }}
    onCreateTest={(headlineId, suggestion) => {
      // Open confirmation modal (Story 1.5)
      openConfirmationModal('test', suggestion);
    }}
    onGenerateVariants={(headlineId) => {
      // Future: Generate variants (Story 1.5)
    }}
    onBrainstorm={(headlineId) => {
      // Open brainstorm chat (Story 1.6)
    }}
  />
)}
```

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
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { HeadlineData } from '@/types';
import { fetchSuggestion } from '@/api/client';
```

## Testing

**YOLO Mode:** No unit tests required for this story. Manual browser testing is sufficient.
[Source: epic-1-frontend-components-ui.md - Notes section]

**Manual Testing Checklist:**

1. **Component Rendering:**
   - ReplacementPanel displays correctly on Step 2
   - Two-column layout renders properly (desktop)
   - Panels stack correctly on mobile
   - All selected headlines appear in left panel
   - All suggestion rows appear in right panel

2. **Data Loading:**
   - Suggestions fetch on component mount
   - Loading skeletons display while fetching
   - Suggestions populate correctly after fetch completes
   - Multiple suggestions load in parallel (not sequential)

3. **Suggestion Display:**
   - Original headline text displays correctly
   - Suggested replacement displays correctly
   - Loading spinner/skeleton shows while suggestion generates
   - Error message displays if suggestion fetch fails

4. **Button States:**
   - All 4 action buttons display per suggestion
   - Buttons disabled while suggestion loading
   - Buttons enabled once suggestion loaded
   - Hover states work correctly
   - Disabled state visually distinct

5. **Action Handlers:**
   - Apply button triggers correct handler (placeholder for Story 1.5)
   - Create Test button triggers correct handler (placeholder for Story 1.5)
   - Generate Variants button triggers correct handler (placeholder)
   - Brainstorm button triggers correct handler (placeholder for Story 1.6)

6. **Navigation:**
   - Back button returns to Step 1 correctly
   - Done button completes workflow (or returns to Step 1)
   - State persists when navigating back to Step 1 and returning

7. **Error Handling:**
   - Network error displays error message
   - 400/500 errors display appropriate messages
   - Retry button (if implemented) re-fetches suggestion

8. **Responsive Design:**
   - Component works on desktop (1920x1080)
   - Component works on tablet (768x1024)
   - Component works on mobile (375x667)
   - Panels stack correctly on small screens

9. **Accessibility:**
   - All elements keyboard accessible (tab through components)
   - Buttons can be activated with Enter/Space
   - Loading states announced to screen readers
   - Focus indicators visible

**Testing Approach:**
- Run `npm run dev` in frontend directory
- Navigate to http://localhost:5173
- Complete Step 0 (Configure Thresholds) and Step 1 (Select Headlines)
- Proceed to Step 2 (Replacement Panel)
- Manually test all acceptance criteria above
- Test edge cases (no data, single item, many items, API errors)
- Verify API integration with backend running (requires backend from Epic 2)

**Mock Data for Testing (if backend not ready):**
- Create mock suggestions in component (hardcoded string)
- Use conditional logic to return mock data instead of API call
- Remove mock data once backend is available

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created | Bob (Scrum Master) |
| 2025-11-05 | 1.1 | Implementation completed - all tasks done | James (Dev Agent) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

None

### Completion Notes

- All acceptance criteria implemented successfully
- Component architecture follows established patterns from Story 1.3
- Responsive two-column layout with Tailwind CSS grid
- API integration ready for backend (POST /api/suggestions)
- Loading states managed with per-suggestion granularity
- All button handlers implemented with placeholders for Stories 1.5 and 1.6
- ESLint passing with no errors
- Dev server running successfully on http://localhost:5174

### File List

**Created Files:**
- frontend/src/components/ReplacementPanel.tsx
- frontend/src/components/SelectedHeadlinesPanel.tsx
- frontend/src/components/SuggestionsPanel.tsx
- frontend/src/components/SuggestionRow.tsx
- frontend/src/components/AppRouter.tsx
- frontend/src/components/ui/skeleton.tsx
- frontend/src/lib/utils.ts

**Modified Files:**
- frontend/src/api/client.ts (added fetchSuggestion function)
- frontend/src/App.tsx (simplified to wrapper component)
- frontend/vite.config.ts (added @ path alias)
- frontend/tsconfig.app.json (added @ path alias)
- frontend/package.json (added clsx and tailwind-merge dependencies)

## QA Results

_To be populated by QA agent_
