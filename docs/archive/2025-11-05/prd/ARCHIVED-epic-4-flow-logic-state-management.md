# Epic 4: Flow Logic & State Management

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** Medium (can start after Epic 3 components are scaffolded)

---

## Epic Goal

Wire all components together into a seamless 4-step flow with proper state tracking and navigation. Implement multi-select persistence, suggestion fetching, and all user paths (Apply, Create Tests, Generate Variants, Brainstorm).

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. This epic connects the components built in Epic 3 into a cohesive user flow. It handles state management, navigation, data fetching, and user action handling across all 4 paths (A/B/C/D).

### What We're Building

- Multi-step flow state machine (Steps 2 → 3 → 4)
- Multi-select state tracking that persists across navigation
- Suggestion fetching and display logic for each selected headline
- Path A (Apply) and Path B (Create Tests) with confirmation modals
- Path C (Generate Variants) with selectable alternatives
- Path D (Brainstorm) integration with chat component

### Technology Stack

- **State Management:** React Context API + useReducer
- **Navigation:** Step-based state transitions
- **Data Fetching:** fetch() API or axios for backend calls
- **Type Safety:** TypeScript interfaces for actions and state

### Success Criteria

- Users can navigate smoothly between steps without losing selections
- Multi-select state persists when navigating back/forward
- Suggestions fetch automatically when entering Step 3
- All 4 paths (Apply/Test/Variants/Brainstorm) work end-to-end
- No console errors during flow execution
- Confirmation modals display correctly for all actions

---

## Stories

### Story 4.1: Implement Multi-Step Flow State Machine

**As a** frontend,
**I want** to manage the flow between steps (2 → 3 → 4),
**so that** users navigate smoothly through the optimization process.

**Acceptance Criteria:**

1. Step state tracked in React Context or top-level state
2. Current step: 2 (Low Performers), 3 (Replacements), 4 (Confirmation)
3. Navigation buttons work correctly: Next (2→3), Back (3→2), Done (exit)
4. Step transitions are smooth (no flashing, proper loading states)
5. No console errors

**Technical Notes:**

- Use useReducer with actions: NEXT_STEP, PREV_STEP, RESET_FLOW
- State shape: `{ currentStep: 2 | 3 | 4, ... }`
- Validate navigation rules: can't go to Step 3 without selections
- Consider using React Router for URL-based step tracking (optional)
- Handle edge cases: back button on Step 2, next without selections

**State Machine:**
```
Step 2 (Low Performers)
  → [Select ≥1] → Next
  → Step 3 (Replacements)
  → [Apply/Test/Variants/Brainstorm]
  → Step 4 (Confirmation)
  → Done

Step 3 ← Back ← Step 2
```

**Estimated Effort:** 2 hours

---

### Story 4.2: Implement Multi-Select State Tracking

**As a** user,
**I want** my headline selections to persist as I navigate,
**so that** I don't have to re-select after moving to the replacement screen.

**Acceptance Criteria:**

1. Selected headline IDs tracked in state across steps
2. Multi-select checkboxes reflect selected state
3. Editing selections on Step 2 updates state in real-time
4. Selected IDs passed to Step 3 component
5. Back button (Step 3→2) preserves selections

**Technical Notes:**

- Use Set<string> or string[] for selected IDs
- Actions: ADD_SELECTION, REMOVE_SELECTION, CLEAR_SELECTIONS, TOGGLE_SELECTION
- Sync checkbox state with global state via controlled inputs
- Pass selectedIds to both Table and Replacement Panel components
- Validate at least 1 selection before allowing Step 2→3 transition

**State Shape:**
```typescript
{
  selectedHeadlineIds: Set<string>,
  headlines: Headline[], // from Epic 1
  currentStep: number
}
```

**Estimated Effort:** 1-2 hours

---

### Story 4.3: Implement Suggestion Fetching & Display

**As a** user,
**I want** to see a suggestion for each selected headline,
**so that** I have at least one option to choose from.

**Acceptance Criteria:**

1. On Step 3 mount: fetch POST /api/suggestions for each selected headline (parallel)
2. Show loading spinners for each suggestion while fetching
3. Display fetched suggestion next to original
4. Handle API errors gracefully (show "Failed to generate" message)
5. Retry button available on error

**Technical Notes:**

- Use Promise.all() to fetch suggestions for all selected headlines in parallel
- Store suggestions in state: `Record<headlineId, suggestion>`
- Show skeleton loader while fetching
- Action: SET_SUGGESTION, SET_SUGGESTION_ERROR
- Display error state with retry button that re-fetches
- Timeout after 10s if API doesn't respond

**Fetch Logic:**
```typescript
useEffect(() => {
  if (currentStep === 3) {
    const fetchSuggestions = async () => {
      const promises = selectedIds.map(id =>
        fetch('/api/suggestions', {
          method: 'POST',
          body: JSON.stringify({ original_headline: headlines[id].text })
        }).then(r => r.json())
      );
      const results = await Promise.all(promises);
      dispatch({ type: 'SET_SUGGESTIONS', results });
    };
    fetchSuggestions();
  }
}, [currentStep]);
```

**Estimated Effort:** 2-3 hours

---

### Story 4.4: Implement Path A (Apply) & Path B (Create Tests) Logic

**As a** user,
**I want** to apply or test a suggestion,
**so that** I can complete the optimization.

**Acceptance Criteria:**

1. Apply button click triggers confirmation modal (no actual API call, simulated)
2. Create Tests button click triggers confirmation modal with different text
3. Modal shows success message
4. After modal closes, return to Step 3 (ready for next headline)
5. Track applied/tested headlines (optional: show summary)

**Technical Notes:**

- Buttons in ReplacementPanel call onApply/onCreateTest handlers
- Handlers dispatch action to show modal with appropriate message
- Modal props: `{ type: 'apply' | 'test', headline: string }`
- No actual Google Ads API integration (simulated only)
- After modal close, remove processed headline from selection (optional)
- Display success toast notification (optional enhancement)

**Handler Logic:**
```typescript
const handleApply = (headlineId: string, suggestion: string) => {
  dispatch({
    type: 'SHOW_MODAL',
    payload: { type: 'apply', headline: suggestion }
  });
};

const handleCreateTest = (headlineId: string, suggestion: string) => {
  dispatch({
    type: 'SHOW_MODAL',
    payload: { type: 'test', headline: suggestion }
  });
};
```

**Estimated Effort:** 1-2 hours

---

### Story 4.5: Implement Path C (Generate Variants) Logic

**As a** user,
**I want** to see alternative headlines if I don't like the first suggestion,
**so that** I have more options to choose from.

**Acceptance Criteria:**

1. Generate Variants button click fetches POST /api/variants
2. Shows loading spinner while fetching
3. Displays 5 alternative headlines as selectable list
4. Each variant has Apply and Create Tests buttons
5. Clicking a variant's button applies/tests that variant

**Technical Notes:**

- Add variants state: `Record<headlineId, string[]>`
- Fetch variants on button click (not automatically)
- Display variants in expandable panel or modal
- Each variant is clickable to select it as the suggestion
- Variants share same Apply/Create Tests handlers as default suggestions
- Action: SET_VARIANTS, TOGGLE_VARIANTS_VIEW

**UI Flow:**
```
[Original Headline] → [Suggestion 1]
[Generate Variants] ← button
  ↓ (on click, show variants panel)
[Variant 1] [Apply] [Create Test]
[Variant 2] [Apply] [Create Test]
[Variant 3] [Apply] [Create Test]
[Variant 4] [Apply] [Create Test]
[Variant 5] [Apply] [Create Test]
```

**Estimated Effort:** 2-3 hours

---

### Story 4.6: Implement Path D (Brainstorm) Integration

**As a** user,
**I want** to brainstorm custom headlines via chat,
**so that** I can generate ideas tailored to my specific needs.

**Acceptance Criteria:**

1. Brainstorm button opens conversational chat modal
2. Chat sends user message to POST /api/brainstorm (with conversation history)
3. AI response streams in and displays in chat
4. Suggestions extracted from response and shown as selectable list
5. User can refine with follow-ups (e.g., "Make it shorter")
6. Clicking a suggestion's Apply/Create Tests button works same as Paths A/B
7. Done button closes chat and returns to replacement panel

**Technical Notes:**

- Use ChatModal component from Epic 3, Story 3.5
- Maintain conversation_history in state: `Message[]`
- Action: ADD_MESSAGE, SET_BRAINSTORM_SUGGESTIONS, CLEAR_CONVERSATION
- Use EventSource or fetch with ReadableStream for SSE
- Stream chunks update AI message in real-time
- Extract suggestions from final message (assume JSON in response)
- Suggestions display below chat with Apply/Test buttons

**SSE Integration:**
```typescript
const handleBrainstorm = async (userMessage: string) => {
  dispatch({ type: 'ADD_MESSAGE', message: { role: 'user', content: userMessage } });

  const eventSource = new EventSource(`/api/brainstorm?message=${userMessage}`);

  eventSource.onmessage = (event) => {
    const chunk = JSON.parse(event.data);
    dispatch({ type: 'APPEND_AI_MESSAGE', content: chunk.content });
  };

  eventSource.addEventListener('suggestions', (event) => {
    const suggestions = JSON.parse(event.data);
    dispatch({ type: 'SET_BRAINSTORM_SUGGESTIONS', suggestions });
  });
};
```

**Estimated Effort:** 3-4 hours

---

## Dependencies

**Blocks:**
- None (this is the final integration epic)

**Blocked By:**
- Epic 3 (Frontend Components) - needs components to wire together
- Epic 2 (Backend API) - needs endpoints for data fetching

**Works In Parallel With:**
- Epic 5 (LLM Integration) - can wire up handlers while prompts are being tuned
- Epic 6 (Brainstorm Feature) - streaming logic can be integrated once available

---

## Risk Mitigation

**Primary Risk:** State management becomes complex and causes re-render loops or stale state.

**Mitigation:**
- Use useReducer for predictable state updates
- Memoize expensive computations with useMemo
- Use useCallback for event handlers to prevent re-renders
- Add React DevTools Profiler to identify performance issues
- Keep actions pure and side-effect free

**Rollback Plan:**
- If Context becomes too complex, refactor to Zustand or Jotai
- Break down large reducers into smaller feature-specific reducers
- Use React Query for server state (suggestions, variants)

---

## Definition of Done

- [ ] Multi-step flow works smoothly (2 → 3 → 4)
- [ ] Multi-select state persists across navigation
- [ ] Suggestions fetch automatically on Step 3 mount
- [ ] All 4 paths (Apply/Test/Variants/Brainstorm) functional end-to-end
- [ ] Confirmation modals display for Apply and Create Tests
- [ ] Variants panel shows 5 alternatives with action buttons
- [ ] Chat modal integrates with brainstorm endpoint
- [ ] No console errors or warnings
- [ ] Loading states display during async operations
- [ ] Error states handled gracefully with retry options
- [ ] TypeScript compilation passes
- [ ] Manual testing confirms all flows work

---

## Integration Points

**Connects To:**
- Epic 1: Uses mock headlines data
- Epic 2: Calls all 4 API endpoints (headlines, suggestions, variants, brainstorm)
- Epic 3: Wires together all UI components
- Epic 5: Uses LLM-generated suggestions/variants
- Epic 6: Integrates streaming brainstorm responses

---

## Notes

- This is a greenfield project, no existing flow to integrate with
- YOLO mode: no unit tests required, manual browser testing sufficient
- Focus on user experience: smooth transitions, clear loading states
- Keep state updates predictable and debuggable
- Use TypeScript to catch state shape errors early
- See `docs/architecture/state-management.md` for Context patterns
- See `docs/architecture/component-hierarchy.md` for data flow

---

**Epic Owner:** Frontend Engineer
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
