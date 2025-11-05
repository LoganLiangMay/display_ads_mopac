# Epic 1: Frontend Components & UI

**Status:** Ready for Development
**Sprint Duration:** 15-24 hours (parallel with other epics)
**Priority:** CRITICAL (needed for co-worker to start Epics 5 & 6)

---

## Epic Goal

Build all React components needed for the 4-step user flow: threshold configuration, tabbed performance report (with Category/Asset views), replacement panel, and brainstorm chat. This epic prioritizes getting the UI scaffolding to master so LLM integration work can proceed in parallel.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. This epic creates all UI components that will be populated with LLM-generated content in Epics 5 & 6. The goal is to get these components to master ASAP so your co-worker can integrate OpenAI functionality without blocking.

### What We're Building

- React 18+ project with TypeScript and Vite
- 6 main components: Configure Thresholds Form, Tabbed Report (TabGroup + SubtabGroup), Category View Table, Asset View Table, Replacement Panel, Confirmation Modal, Chat Interface
- Two-level tab navigation system (Primary: Low/High Performers; Secondary: Category/Asset View)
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
- Threshold configuration form validates inputs
- Tab navigation (2 levels) works correctly
- Category View displays aggregate read-only data
- Asset View supports multi-select with checkboxes
- Component structure supports future LLM integration
- Loading states and placeholders in place
- Chat UI ready for streaming response integration
- Code pushed to master for co-worker handoff

---

## Stories

### Story 1.1: Setup React Project & State Management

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
    thresholds: {
      lowPerformers: { minOpportunities: number, maxEfficiency: number },
      highPerformers: { minOpportunities: number, minEfficiency: number }
    },
    currentTab: 'lowPerformers' | 'highPerformers',
    currentView: 'category' | 'asset',
    selectedCategory: string | null,
    selectedHeadlines: string[],
    currentStep: 0 | 1 | 2 | 3,
    suggestions: Record<string, string>,
    conversationHistory: Message[]
  }
  ```
- Add .env for backend API URL (VITE_API_URL=http://localhost:3001)

**Estimated Effort:** 1-2 hours

---

### Story 1.2: Build Configure Thresholds Component (Step 0)

**As a** user,
**I want** to configure what "low" and "high" performance means,
**so that** the report shows headlines that match my criteria.

**Acceptance Criteria:**

1. Form displays 4 input fields with default values:
   - Low Performers: Min Opportunities (1000), Max Efficiency % (60)
   - High Performers: Min Opportunities (1000), Min Efficiency % (80)
2. Info box explains efficiency formula: `(Impressions / Opportunities) × 100`
3. Form validates inputs (positive integers, efficiency 0-100%)
4. "Generate Report" button disabled until all inputs valid
5. Button click stores thresholds in state and navigates to Step 1
6. Loading state shown while report is generating

**Technical Notes:**

- Use shadcn/ui Form components or React Hook Form
- Two sections: 🔴 Low Performers, 🟢 High Performers
- Input validation: min opportunities > 0, efficiency 0-100%
- Info box styled with light blue background (like wireframe)
- On submit:
  - Store thresholds in AppContext
  - Call POST /api/generate-report with thresholds
  - Navigate to Step 1 on success
- Show loading spinner during API call

**Component Structure:**

```typescript
<ConfigureThresholds
  defaultThresholds={defaultThresholds}
  onGenerateReport={(thresholds) => handleGenerateReport(thresholds)}
  loading={isLoading}
/>
```

**Estimated Effort:** 2-3 hours

---

### Story 1.3: Build Tabbed Report Component with Category & Asset Views (Step 1)

**As a** user,
**I want** to toggle between Low/High Performers and between Category/Asset views,
**so that** I can analyze performance strategically or select individual headlines tactically.

**Acceptance Criteria:**

1. **Primary tabs** display: "Low Performers (65)" | "High Performers (23)" with counts
2. **Subtabs** within each primary tab: "Category View" | "Asset View"
3. **Category View** shows aggregate read-only table:
   - Columns: Category | Impr. | Opp. | Efficiency
   - No checkboxes (read-only)
   - Click row to filter Asset View by that category
   - Help text: "💡 Click a category to filter Asset View..."
4. **Asset View** shows individual asset instance selection table:
   - Each row = one asset in one ad (granular ledger for surgical optimization)
   - Columns: Checkbox | Ad ID | Ad Group | Category | Asset Text | Impr. | Opp. | Efficiency
   - Multi-select checkboxes
   - "X headline(s) selected" counter
   - "Next" button enabled only when ≥1 selected
   - Filtered by category if user clicked from Category View
   - **Key differentiator:** Google doesn't provide this granular ad-level view
5. Fetches data from GET /api/performance-report on mount
6. Shows loading spinner while fetching
7. Tab switching preserves selections
8. Render time < 500ms for 200 headlines

**Technical Notes:**

- Use shadcn/ui Tabs component for primary + secondary tabs
- Tabs component structure:
  ```tsx
  <TabGroup activeTab={currentTab} onChange={(tab) => setCurrentTab(tab)}>
    <Tab label="Low Performers (65)" value="lowPerformers">
      <SubtabGroup
        activeSubtab={currentView}
        onChange={(view) => setCurrentView(view)}
      >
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
- Category View: Use read-only table, no checkboxes, clickable rows
- Asset View: Use table with checkboxes (Set<string> for IDs)
- Clicking category row:
  - Switches to Asset View subtab
  - Filters table to show only that category
  - Stores selectedCategory in state
- Fetch data once on mount, filter client-side
- Display loading skeleton while data loads

**Component Structure:**

```typescript
<TabbedPerformanceReport
  performanceData={performanceData}
  currentTab={currentTab}
  currentView={currentView}
  selectedCategory={selectedCategory}
  selectedHeadlines={selectedHeadlines}
  onTabChange={(tab) => dispatch({ type: "SET_TAB", tab })}
  onViewChange={(view) => dispatch({ type: "SET_VIEW", view })}
  onCategoryClick={(category) =>
    dispatch({ type: "FILTER_CATEGORY", category })
  }
  onSelectionChange={(ids) => dispatch({ type: "SET_SELECTED", ids })}
  onNext={() => dispatch({ type: "NEXT_STEP" })}
/>
```

**Estimated Effort:** 5-6 hours

---

### Story 1.4: Build Replacement Selection Panel (Step 2)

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
  onBack={() => dispatch({ type: "PREV_STEP" })}
/>
```

**Estimated Effort:** 3-4 hours

---

### Story 1.5: Build Confirmation Modal Component (Step 3)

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

### Story 1.6: Build Conversational Chat Component (Path D - Inline Panel)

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
- [ ] All 6 stories completed (Configure Thresholds, Tabbed Report, Replacement Panel, Confirmation Modal, Chat Panel)
- [ ] Threshold configuration form validates inputs correctly
- [ ] Two-level tab navigation works (Primary: Low/High; Secondary: Category/Asset)
- [ ] Category View displays aggregate read-only data, click-to-filter works
- [ ] Asset View supports multi-select with checkboxes
- [ ] TypeScript compilation passes with no errors
- [ ] Components accept props for future data integration
- [ ] Loading states and placeholders implemented
- [ ] Chat UI ready for streaming integration (inline panel, not modal)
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
**Last Updated:** 2025-11-05 (Redesigned with tabbed navigation and threshold configuration)
**Priority:** CRITICAL - Push to master ASAP for co-worker handoff
