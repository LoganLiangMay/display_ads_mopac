# Epic 3: Frontend Components & UI

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** CRITICAL (needed for co-worker to start Epics 5 & 6)

---

## Epic Goal

Build all React components needed for the 4-step user flow: low-performer table, replacement panel, modals, and brainstorm chat. This epic prioritizes getting the UI scaffolding to master so LLM integration work can proceed in parallel.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. This epic creates all UI components that will be populated with LLM-generated content in Epics 5 & 6. The goal is to get these components to master ASAP so your co-worker can integrate OpenAI functionality without blocking.

### What We're Building

- React 18+ project with TypeScript and Vite
- 4 main components: Low-Performers Table, Replacement Panel, Confirmation Modal, Chat Interface
- Basic state management (React Context or hooks)
- UI framework (shadcn/ui or Material-UI + Tailwind CSS)
- Component scaffolding with placeholder data/loading states

### Technology Stack

- **Frontend:** React 18.3+, TypeScript 5.3+, Vite 5.x
- **UI Library:** shadcn/ui or Material-UI
- **Styling:** Tailwind CSS 3.4+
- **State Management:** React Context API + useReducer
- **Build Tool:** Vite (dev server on http://localhost:5173)

### Success Criteria

- All components render without errors
- Component structure supports future LLM integration
- Loading states and placeholders in place
- Multi-select table functional with mock data
- Chat UI ready for streaming response integration
- Code pushed to master for co-worker handoff

---

## Stories

### Story 3.1: Setup React Project & State Management

**As a** frontend engineer,
**I want** to scaffold the React project with TypeScript and basic state management,
**so that** component development can begin.

**Acceptance Criteria:**

1. React 18+ project created (Vite recommended)
2. TypeScript configured
3. React Context or hooks-based state management established for tool state
4. Basic folder structure: components/, hooks/, types/, api/
5. App runs without errors: `npm run dev` → http://localhost:5173

**Technical Notes:**

- Use `npm create vite@latest frontend -- --template react-ts`
- Install dependencies: react, react-dom, typescript, tailwindcss
- Setup Tailwind CSS according to official docs
- Create AppContext with initial state shape:
  ```typescript
  {
    selectedHeadlines: string[],
    currentStep: 2 | 3 | 4,
    suggestions: Record<string, string>,
    conversationHistory: Message[]
  }
  ```
- Add .env for backend API URL (VITE_API_URL=http://localhost:3001)

**Estimated Effort:** 1-2 hours

---

### Story 3.2: Build Low-Performers Table Component

**As a** user,
**I want** to see a table of underperforming headlines,
**so that** I can quickly identify which ones to replace.

**Acceptance Criteria:**

1. Table displays: [Checkbox] | Asset Text | Impressions | Opportunities | Efficiency (%)
2. Fetches data from GET /api/headlines on mount
3. Shows loading spinner while fetching
4. Sorts by efficiency ascending (worst first)
5. Multi-select checkboxes work correctly
6. "Next" button enabled only when ≥1 headline selected
7. Render time < 500ms for 200 headlines

**Technical Notes:**

- Use shadcn/ui Table component or Material-UI DataGrid
- Implement checkbox state with Set<string> for selected IDs
- Fetch data using fetch() or axios in useEffect
- Display loading skeleton while data loads
- Style table for readability (zebra striping, fixed header)
- Add "Select All" checkbox in header (optional enhancement)

**Component Structure:**
```typescript
<LowPerformersTable
  headlines={headlines}
  selectedIds={selectedHeadlines}
  onSelectionChange={(ids) => dispatch({type: 'SET_SELECTED', ids})}
  onNext={() => dispatch({type: 'NEXT_STEP'})}
/>
```

**Estimated Effort:** 2-3 hours

---

### Story 3.3: Build Replacement Selection Panel

**As a** user,
**I want** to see suggested replacements for selected losers,
**so that** I can choose how to replace them.

**Acceptance Criteria:**

1. Left panel shows selected losers (read-only)
2. Right panel shows: Original | Suggested Replacement for each loser
3. Suggestions fetched from POST /api/suggestions (show loading spinner)
4. 4 action buttons visible: Apply, Create Tests, Generate Variants, Brainstorm
5. Back/Done buttons for navigation
6. All button states handled (disabled during API calls)

**Technical Notes:**

- Use two-column layout (Tailwind grid or flexbox)
- Left panel: Read-only list of selected headlines with efficiency badges
- Right panel: Editable area showing original → suggestion mapping
- Buttons should have loading states (spinner + disabled)
- Placeholder for suggestions: "Generating suggestion..." skeleton
- Apply/Create Tests buttons trigger modal (see Story 3.4)
- Generate Variants/Brainstorm buttons open respective views

**Component Structure:**
```typescript
<ReplacementPanel
  selectedHeadlines={selectedHeadlines}
  suggestions={suggestions}
  onApply={(headlineId, suggestion) => handleApply()}
  onCreateTest={(headlineId, suggestion) => handleCreateTest()}
  onGenerateVariants={(headlineId) => handleVariants()}
  onBrainstorm={(headlineId) => handleBrainstorm()}
  onBack={() => dispatch({type: 'PREV_STEP'})}
/>
```

**Estimated Effort:** 3-4 hours

---

### Story 3.4: Build Confirmation Modal Component

**As a** user,
**I want** to see confirmation when I apply or test a headline,
**so that** I know the action succeeded.

**Acceptance Criteria:**

1. Modal displays on Apply or Create Tests click
2. Shows success message: "Applied 'New Headline'" or "Test created for 'New Headline'"
3. Continue button closes modal and returns to replacement panel
4. Modal is dismissable (escape key, close button)

**Technical Notes:**

- Use shadcn/ui Dialog or Material-UI Modal
- Accept props: isOpen, onClose, message, headline
- Display success icon (checkmark) with message
- Continue button closes modal (calls onClose)
- Handle keyboard events (Escape to close)
- Animate modal entrance/exit (fade + scale)

**Component Structure:**
```typescript
<ConfirmationModal
  isOpen={isModalOpen}
  onClose={() => setModalOpen(false)}
  type="apply" | "test"
  headline="New Headline Text"
/>
```

**Estimated Effort:** 1-2 hours

---

### Story 3.5: Build Conversational Chat Component (Path D)

**As a** user,
**I want** to describe what I need in a headline via chat,
**so that** I can brainstorm custom ideas without predefined suggestions.

**Acceptance Criteria:**

1. Chat modal opens on "Brainstorm from Scratch" click
2. Displays conversation history (user messages + AI responses)
3. User input field and Send button
4. Streams AI responses in real-time (shows text appearing as it comes in)
5. Suggestions appear as list below chat (can click to apply)
6. Done/Exit button returns to replacement panel
7. See `docs/architecture/streaming-implementation.md` for UI spec

**Technical Notes:**

- Build chat UI with message list (scrollable) + input field at bottom
- User messages: right-aligned, blue background
- AI messages: left-aligned, gray background, streaming text animation
- Use EventSource API or fetch with ReadableStream for SSE
- Display suggestions as selectable cards below chat
- Each suggestion has Apply/Create Tests buttons
- Auto-scroll to bottom on new messages
- Show "AI is thinking..." loading indicator while waiting

**Component Structure:**
```typescript
<ChatModal
  isOpen={isChatOpen}
  onClose={() => setChatOpen(false)}
  conversationHistory={conversationHistory}
  onSendMessage={(message) => handleBrainstorm(message)}
  suggestions={brainstormSuggestions}
  onApplySuggestion={(suggestion) => handleApply()}
/>
```

**Estimated Effort:** 4-5 hours

---

## Dependencies

**Blocks:**
- Epic 4 (Flow Logic) - needs components to wire together
- Epic 5 (LLM Integration) - co-worker needs components to integrate prompts
- Epic 6 (Brainstorm Feature) - needs chat component for streaming

**Blocked By:**
- Epic 1 (Mock Data) - needs data to display in table
- Epic 2 (Backend API) - needs endpoints to fetch from

**Works In Parallel With:**
- Epic 5 & 6 can start once components are scaffolded and pushed to master

---

## Risk Mitigation

**Primary Risk:** Component structure doesn't support streaming/LLM integration, requiring refactor.

**Mitigation:**
- Design components with props for async data loading
- Include loading states and error boundaries
- Use callback props for actions (onApply, onSendMessage) to allow future integration
- Add placeholder data/mocks to verify component structure
- Review component API with co-worker before pushing to master

**Rollback Plan:**
- Components are stateless and composable, easy to refactor if needed
- Use feature branches for complex components, merge incrementally

---

## Definition of Done

- [ ] React project scaffolded and running on port 5173
- [ ] All 5 components built and rendering without errors
- [ ] TypeScript compilation passes with no errors
- [ ] Components accept props for future data integration
- [ ] Loading states and placeholders implemented
- [ ] Multi-select table functional with mock data
- [ ] Chat UI ready for streaming integration
- [ ] Code formatted and linted (ESLint + Prettier)
- [ ] Components pushed to master branch
- [ ] README updated with dev setup instructions
- [ ] Co-worker can clone and run `npm install && npm run dev` successfully

---

## Integration Points

**Connects To:**
- Epic 1: Table displays mock headlines data
- Epic 2: Components call API endpoints for data
- Epic 4: Components wired together in multi-step flow
- Epic 5: Suggestion/variants buttons trigger LLM calls
- Epic 6: Chat component streams brainstorm responses

---

## Handoff Notes for Co-Worker (Epics 5 & 6)

When components are pushed to master, your co-worker can:

1. **Epic 5 (LLM Integration):**
   - Integrate OpenAI calls in `ReplacementPanel` component
   - Wire up `onApply`, `onGenerateVariants` handlers to API endpoints
   - Test prompt quality with actual UI

2. **Epic 6 (Brainstorm Feature):**
   - Implement streaming logic in `ChatModal` component
   - Connect `onSendMessage` to POST /api/brainstorm endpoint
   - Handle SSE chunks and update conversation history

**Component Props to Use:**
- `onApply(headlineId, suggestion)` - ready for API integration
- `onSendMessage(message)` - ready for streaming
- `suggestions` prop - populate with LLM responses

---

## Notes

- This is a greenfield project, no existing frontend to integrate with
- YOLO mode: no unit tests required, manual browser testing sufficient
- Prioritize getting components to master over perfecting styling
- Use Tailwind utility classes for rapid prototyping
- shadcn/ui components are copy-paste ready (no npm install needed)
- See `docs/architecture/component-hierarchy.md` for component tree
- See `docs/architecture/state-management.md` for Context API patterns

---

**Epic Owner:** Frontend Engineer
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
**Priority:** CRITICAL - Push to master ASAP for co-worker handoff
