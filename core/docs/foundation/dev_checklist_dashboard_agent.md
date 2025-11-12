# Marketing Co-Pilot UI - Development Checklist

**Version:** 1.0  
**Date:** November 9, 2025  
**Team:** Frontend (Matt - Dashboard/Agent, Kieran - Auth, Claudia - Components)  
**Deadline:** Wednesday Nov 13 (MVP Demo) | Friday Nov 15 (Integration)  
**Related Documents:** 
- PRD: `/docs/foundation/prd_dashboard_agent.md`
- Project Overview: `/docs/foundation/project_overview_dashboard_agent.md`

---

## Overview

This checklist translates the PRD into concrete, testable tasks organized by supermodule. **All tasks are numbered sequentially for easy tracking during one-shot parallel development.**

**Scope:** MVP frontend development for Marketing Co-Pilot **dashboard/agent UI only** (Matt's responsibility)  
**Note:** Auth tasks (Cognito, LoginPage, ProtectedRoute, useAuthStore) are handled by Kieran separately

**Development Approach:** **One-Shot Parallel Development**
- Multiple supermodules can be developed simultaneously
- Dependencies on Kiran's auth work are clearly marked (assumes auth exists)
- Tasks are numbered sequentially (1, 2, 3...) for easy reference during development

**Total Tasks:** 305 tasks across 20 supermodules (auth removed)  
**Estimated Duration:** 5 days (Monday-Friday) for MVP, then ongoing UI enhancements  
**Success Criteria:** All 6 user stories functional, zero crashes, ready for customer onboarding

### Parallel Work Streams

**Monday Morning (can work in parallel):**
- **Claudia:** Tasks 1-11 (Environment) → Tasks 46-59 (Design Tokens & Common Components)
- **Matt:** Tasks 1-11 (Environment) → Tasks 12-45 (Routing, Stores & API Layer)

**Monday Afternoon - Tuesday (can work in parallel):**
- **Claudia:** Tasks 46-59 (Common Components) → Continue component work
- **Matt:** Tasks 12-45 (Routing, Stores & API) → Tasks 60-82 (Dashboard)

**Wednesday - Friday (can work in parallel):**
- **All:** Tasks 83-150 (Agent Chat, Reports, Copy Refresh, Error Handling, Polish, Integration)

**Key Principle:** Work on tasks in parallel where dependencies allow. Auth components (ProtectedRoute, useAuthStore) are assumed to exist from Kiran's work.

---

## Structure (Supermodule Overview)

1. **Environment & Setup** - Project initialization, dependencies, configuration
2. **Routing Configuration** - Route definitions, layouts, navigation (assumes auth exists from Kiran)
3. **State Management & API Layer** - Zustand stores (excluding auth store), API client, MSW mocks
4. **Common Components & Design System** - Reusable UI components, design tokens
5. **Dashboard & Campaign Management** - Campaign table, CRUD operations, sync status
6. **Agent Chat & AI Integration** - Chat UI, agent execution, tool call display
7. **Copy Refresh Module** - Copy optimization UI and workflows
8. **Reports Module** - Report generation and display
9. **Ad Fraud Module** - Fraud detection UI (if in MVP)
10. **Error Handling & Polish** - Error boundaries, loading states, UX refinements
11. **Integration & Deployment** - Real API integration, testing, deployment
12. **UI Redesign - Figma Implementation** - Visual polish and professional appearance
13. **Priority 1 UI Tasks** - Alert system, date range picker, bulk actions, column features
14. **Priority 2 UI Tasks** - Saved views, delta columns, infinite scroll, column chooser
15. **Priority 3 UI Tasks** - Recommendations panel, workflow builder, custom prompt editor
16. **UI Polish & Error Handling** - Service-specific loading states, error boundaries, empty states, data freshness

**Note:** Auth-related supermodule removed. Auth components (ProtectedRoute, useAuthStore, LoginPage, CognitoConfig) are provided by Kiran.

---

## Supermodule 1: Environment & Setup

**Owner:** All team members  
**Can Start:** Monday 9 AM  
**Parallel Work:** Yes - all team members can work on different tasks simultaneously  
**Dependencies:** None (foundational tasks)

### Module 1.1: Project Initialization

- [ ] **Task 1** **[Plan]** Review PRD and architecture documents
  - **Acceptance:** Team understands project scope and structure
  - **Dependencies:** None
  - **Testing:** Team discussion confirmation

- [ ] **Task 2** **[Build]** Initialize Vite + React project
  - **Acceptance:** `npm run dev` starts dev server on port 5173
  - **Dependencies:** Task 1 (understanding), Node 20+, npm 10+
  - **Testing:** Server starts without errors, React app renders

- [ ] **Task 3** **[Build]** Install core dependencies
  - **Acceptance:** All packages from PRD installed with exact versions
  - **Dependencies:** Task 2 (project initialized)
  - **Testing:** `package.json` matches PRD dependency list

- [ ] **Task 4** **[Build]** Configure Tailwind CSS
  - **Acceptance:** Tailwind compiles, utility classes work
  - **Dependencies:** Task 2 (Vite project initialized)
  - **Testing:** Create test component with Tailwind classes, verify styling

- [ ] **Task 5** **[Build]** Set up project directory structure
  - **Acceptance:** All directories from PRD exist (`/src/auth`, `/src/common`, `/src/stores`, etc.)
  - **Dependencies:** Task 2 (project initialized)
  - **Testing:** Directory structure matches PRD specification

- [ ] **Task 6** **[Build]** Create `.env.example` file
  - **Acceptance:** Template includes all required environment variables
  - **Dependencies:** None (can be done in parallel)
  - **Testing:** File exists with correct variable names

- [ ] **Task 7** **[Build]** Add `npm run setup` script to `package.json`
  - **Acceptance:** Running `npm run setup` installs deps and creates `.env`
  - **Dependencies:** Task 2 (project initialized), Task 6 (.env.example)
  - **Testing:** New developer can run setup script successfully

### Module 1.2: Development Tooling

- [ ] **Task 8** **[Build]** Configure ESLint
  - **Acceptance:** ESLint runs without errors on existing code
  - **Dependencies:** Task 2 (project initialized)
  - **Testing:** Run `npm run lint`, no errors

- [ ] **Task 9** **[Build]** Configure Prettier (optional)
  - **Acceptance:** Code formatting works consistently
  - **Dependencies:** Task 2 (project initialized)
  - **Testing:** Run `npm run format`, code formats correctly

- [ ] **Task 10** **[Build]** Set up path aliases (`@/` for `src/`)
  - **Acceptance:** Imports using `@/` resolve correctly
  - **Dependencies:** Task 2 (Vite configured)
  - **Testing:** Create test import using alias, verify it works

- [ ] **Task 11** **[Build]** Configure MSW for browser
  - **Acceptance:** MSW worker initializes in browser console
  - **Dependencies:** Task 3 (MSW installed)
  - **Testing:** Check browser console for MSW initialization message

---

## Supermodule 2: Routing Configuration

**Owner:** Matt  
**Can Start:** Monday 10 AM (after Tasks 1-11)  
**Parallel Work:** Yes - Routing can be developed in parallel with stores/API after initial setup  
**Dependencies:** Tasks 1-11 (environment setup)  
**Note:** Assumes ProtectedRoute component exists from Kiran's auth work

- [ ] **Task 12** **[Build]** Install and configure React Router
  - **Acceptance:** Router installed, basic routing works
  - **Dependencies:** Task 2 (React project initialized)
  - **Testing:** Can navigate between routes

- [ ] **Task 13** **[Build]** Create `routes/index.jsx` with route definitions
  - **Acceptance:** All routes from PRD defined (dashboard, campaigns, copy-refresh, etc.)
  - **Dependencies:** Task 12 (React Router installed)
  - **Testing:** All routes accessible (with auth), 404 redirects work

- [ ] **Task 14** **[Build]** Create `layouts/AppLayout.jsx`
  - **Acceptance:** Layout includes nav sidebar, main content area, agent sidebar
  - **Dependencies:** Task 13 (routes defined)
  - **Testing:** Layout renders on protected routes

- [ ] **Task 15** **[Build]** Create `layouts/AuthLayout.jsx`
  - **Acceptance:** Layout for login/signup pages
  - **Dependencies:** Task 13 (routes defined)
  - **Testing:** Auth pages use correct layout

- [ ] **Task 16** **[Build]** Implement navigation component
  - **Acceptance:** Nav shows all menu items, highlights active route
  - **Dependencies:** Task 13 (routes), Task 14 (layout)
  - **Testing:** Click nav items, verify navigation and active state

- [ ] **Task 17** **[Build]** Create `utils/useQueryParams.js` hook
  - **Acceptance:** Hook provides `getParam`, `setParam`, `removeParam`
  - **Dependencies:** Task 12 (React Router installed)
  - **Testing:** Can read/write query params in components

- [ ] **Task 18** **[Build]** Implement route guards (protected routes)
  - **Acceptance:** Protected routes require auth, redirect if not authenticated
  - **Dependencies:** ProtectedRoute component (provided by Kiran), Task 13 (routes)
  - **Testing:** Try accessing protected route without auth, verify redirect

- [ ] **Task 19** **[Validate]** Test all routes and navigation
  - **Acceptance:** All routes accessible, navigation works, guards function
  - **Dependencies:** Tasks 12-18 (all routing components complete), ProtectedRoute from Kiran
  - **Testing:** Navigate through all routes, verify behavior

---

## Supermodule 3: State Management & API Layer

**Owner:** Matt  
**Can Start:** Monday 10 AM (parallel with Routing after Tasks 1-11)  
**Parallel Work:** Yes - Stores and API layer can be developed in parallel with Routing  
**Dependencies:** Tasks 1-11 (environment setup), Task 3 (Zustand installed)  
**Note:** useAuthStore is provided by Kiran's auth work

### Module 3.1: Zustand Stores

- [ ] **Task 20** **[Build]** Create `stores/useCampaignStore.js`
  - **Acceptance:** Store manages campaigns array, loading, error, sync status
  - **Dependencies:** Task 3 (Zustand installed)
  - **Testing:** Can add/update/remove campaigns, sync status updates

- [ ] **Task 21** **[Build]** Implement optimistic update functions in campaign store
  - **Acceptance:** `addCampaign` adds with `_syncStatus: 'optimistic'`
  - **Dependencies:** Task 20 (campaign store created)
  - **Testing:** Add campaign, verify optimistic state

- [ ] **Task 22** **[Build]** Create `stores/useAgentStore.js`
  - **Acceptance:** Store manages chat history, processing state, recent actions
  - **Dependencies:** Task 3 (Zustand installed)
  - **Testing:** Can add messages, toggle processing state

- [ ] **Task 23** **[Build]** Create `stores/useUIStore.js` with persistence
  - **Acceptance:** Store manages active tab, sidebar state, persists to localStorage
  - **Dependencies:** Task 3 (Zustand installed)
  - **Testing:** State persists across page reloads

- [ ] **Task 24** **[Build]** Create `stores/useFilterStore.js` with persistence
  - **Acceptance:** Store manages filters (date range, status, sort), persists (except search)
  - **Dependencies:** Task 3 (Zustand installed)
  - **Testing:** Filters persist, search term doesn't persist

- [ ] **Task 25** **[Validate]** Test all stores independently
  - **Acceptance:** Each store works in isolation, state updates correctly
  - **Dependencies:** Tasks 20-24 (all stores created)
  - **Testing:** Use Zustand DevTools to verify state changes

### Module 3.2: API Client Layer

- [ ] **Task 26** **[Build]** Create `api/client.js` base client
  - **Acceptance:** Client handles auth headers (assumes useAuthStore from Kiran), error parsing, base URL
  - **Dependencies:** None (can start immediately), useAuthStore provided by Kiran
  - **Testing:** Can make API calls, errors parsed correctly

- [ ] **Task 27** **[Build]** Create `api/campaigns.js` endpoints
  - **Acceptance:** All campaign endpoints implemented (list, getById, create, update, delete)
  - **Dependencies:** Task 26 (base client complete)
  - **Testing:** Each endpoint function exists and returns promise

- [ ] **Task 28** **[Build]** Create `api/agent.js` endpoints
  - **Acceptance:** `execute` and `getLogs` functions implemented
  - **Dependencies:** Task 26 (base client complete)
  - **Testing:** Functions exist and accept correct parameters

- [ ] **Task 29** **[Build]** Create `api/reports.js` endpoints
  - **Acceptance:** `generate` function implemented
  - **Dependencies:** Task 26 (base client complete)
  - **Testing:** Function exists and accepts date range

- [ ] **Task 30** **[Build]** Create `api/copyRefresh.js` endpoints
  - **Acceptance:** `list` and `optimize` functions implemented
  - **Dependencies:** Task 26 (base client complete)
  - **Testing:** Functions exist and accept correct parameters

- [ ] **Task 31** **[Build]** Create `api/adFraud.js` endpoints
  - **Acceptance:** `list` function implemented
  - **Dependencies:** Task 26 (base client complete)
  - **Testing:** Function exists

- [ ] **Task 32** **[Build]** Create `api/endpoints.js` constants file
  - **Acceptance:** All API paths defined as constants
  - **Dependencies:** None (can be done in parallel)
  - **Testing:** Constants can be imported and used

- [ ] **Task 33** **[Validate]** Test API client with MSW mocks
  - **Acceptance:** All API calls work with mock handlers
  - **Dependencies:** Tasks 26-32 (API client), Tasks 34-45 (MSW handlers)
  - **Testing:** Make API calls, verify responses match expected format

### Module 3.3: MSW Mock Handlers

- [ ] **Task 34** **[Build]** Create `mocks/browser.js` setup
  - **Acceptance:** MSW worker initializes in browser
  - **Dependencies:** Task 11 (MSW configured)
  - **Testing:** Browser console shows MSW initialization

- [ ] **Task 35** **[Build]** Create `mocks/data.js` with 13+ campaigns
  - **Acceptance:** Mock data includes all edge cases (optimistic, syncing, failed, stale, etc.)
  - **Dependencies:** None (can be done in parallel)
  - **Testing:** Data can be imported, all campaigns have required fields

- [ ] **Task 36** **[Build]** Implement GET `/api/campaigns` handler
  - **Acceptance:** Returns mock campaigns array
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** API call returns campaigns, Network tab shows "mocked"

- [ ] **Task 37** **[Build]** Implement GET `/api/campaigns/:id` handler
  - **Acceptance:** Returns single campaign or 404
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** Valid ID returns campaign, invalid returns 404

- [ ] **Task 38** **[Build]** Implement POST `/api/campaigns` handler
  - **Acceptance:** Creates new campaign, returns 201 with campaign object
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** POST creates campaign, response includes all fields

- [ ] **Task 39** **[Build]** Implement PATCH `/api/campaigns/:id` handler
  - **Acceptance:** Updates campaign, returns updated object
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** PATCH updates campaign, response reflects changes

- [ ] **Task 40** **[Build]** Implement DELETE `/api/campaigns/:id` handler
  - **Acceptance:** Returns success message
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** DELETE returns success response

- [ ] **Task 41** **[Build]** Implement POST `/api/agent/execute` handler
  - **Acceptance:** Parses prompt, returns agent response with tool calls
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** Agent handler returns correct response format

- [ ] **Task 42** **[Build]** Implement POST `/api/reports/generate` handler
  - **Acceptance:** Returns report with metrics and top/bottom campaigns
  - **Dependencies:** Task 35 (mock data created)
  - **Testing:** Report generation returns correct structure

- [ ] **Task 43** **[Build]** Implement error scenario handlers
  - **Acceptance:** Can toggle error scenarios via localStorage
  - **Dependencies:** Tasks 36-42 (all handlers created)
  - **Testing:** Set error scenario, refresh, verify error responses

- [ ] **Task 44** **[Build]** Create `mocks/errorScenarios.js` utility
  - **Acceptance:** `setErrorScenario` function available in browser console
  - **Dependencies:** Task 43 (error handlers created)
  - **Testing:** Can enable/disable error scenarios via console

- [ ] **Task 45** **[Validate]** Test all MSW handlers
  - **Acceptance:** All endpoints mocked, error scenarios work
  - **Dependencies:** Tasks 34-44 (all handlers complete)
  - **Testing:** Test each endpoint, verify mock responses

---

## Supermodule 4: Common Components & Design System

**Owner:** Claudia (primary), All (usage)  
**Can Start:** Monday 10 AM (parallel with Stores/API/Routing after Tasks 1-11)  
**Parallel Work:** Yes - Components can be built in parallel with other modules  
**Dependencies:** Tasks 1-11 (environment setup), Task 4 (Tailwind configured)

### Module 4.1: Design Tokens

- [ ] **Task 46** **[Build]** Create `design/tokens.js` with color palette
  - **Acceptance:** Colors defined (primary, secondary, accent, etc.)
  - **Dependencies:** Brand colors from Tom (Monday 8 AM)
  - **Testing:** Colors can be imported and used

- [ ] **Task 47** **[Build]** Configure Tailwind with design tokens
  - **Acceptance:** Tailwind config uses design tokens
  - **Dependencies:** Task 46 (design tokens created), Task 4 (Tailwind configured)
  - **Testing:** Tailwind classes use correct colors

### Module 4.2: Primitive Components

- [ ] **Task 48** **[Build]** Create `common/Button.jsx`
  - **Acceptance:** Button component with variants (primary, secondary, outline)
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Button renders, variants work, click handler fires

- [ ] **Task 49** **[Build]** Create `common/Input.jsx`
  - **Acceptance:** Input component with label, error state, validation styling
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Input renders, error state shows, value updates

- [ ] **Task 50** **[Build]** Create `common/TextArea.jsx`
  - **Acceptance:** TextArea component with same features as Input
  - **Dependencies:** Task 49 (Input component created)
  - **Testing:** TextArea renders, multiline works

- [ ] **Task 51** **[Build]** Create `common/Modal.jsx`
  - **Acceptance:** Modal component with open/close, backdrop, ESC key support
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Modal opens/closes, backdrop click works, ESC closes

- [ ] **Task 52** **[Build]** Create `common/Spinner.jsx`
  - **Acceptance:** Loading spinner component
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Spinner renders and animates

- [ ] **Task 53** **[Build]** Create `common/Alert.jsx`
  - **Acceptance:** Alert component with variants (success, error, warning, info)
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** All variants render correctly

- [ ] **Task 54** **[Build]** Create `common/Badge.jsx`
  - **Acceptance:** Badge component for status indicators
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Badge renders with different colors

- [ ] **Task 55** **[Build]** Create `common/Card.jsx`
  - **Acceptance:** Card component for content containers
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Card renders with padding and shadow

- [ ] **Task 56** **[Build]** Create `common/StateIndicator.jsx`
  - **Acceptance:** Shows sync status icons (optimistic, syncing, synced, failed, stale)
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** All states render with correct icons and animations

- [ ] **Task 57** **[Build]** Create `common/DataTable.jsx`
  - **Acceptance:** Generic table component with sorting, loading, error states
  - **Dependencies:** Task 3 (@tanstack/react-table installed)
  - **Testing:** Table renders data, sorting works, loading/error states show

- [ ] **Task 58** **[Build]** Create `common/Toast.jsx` notification system
  - **Acceptance:** Toast notifications appear and auto-dismiss
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Can show success/error toasts, auto-dismiss works

- [ ] **Task 59** **[Validate]** Test all common components
  - **Acceptance:** All components render correctly, props work, no console errors
  - **Dependencies:** Tasks 48-58 (all components created)
  - **Testing:** Create test page with all components, verify functionality

---

## Supermodule 5: Dashboard & Campaign Management

**Owner:** Matt  
**Can Start:** Monday afternoon / Tuesday morning (after Tasks 20-59)  
**Parallel Work:** Yes - Can start dashboard once stores/API/components are ready  
**Dependencies:** Tasks 20-21 (campaign store), Tasks 27-28 (API client), Tasks 57-58 (common components), Task 13 (routing)

### Module 5.1: Dashboard Page

- [ ] **Task 60** **[Build]** Create `manual/dashboard/DashboardPage.jsx`
  - **Acceptance:** Page renders, fetches campaigns on mount
  - **Dependencies:** Task 20 (campaign store), Task 27 (API client), Task 13 (routing)
  - **Testing:** Page loads, campaigns fetched, displayed

- [ ] **Task 61** **[Build]** Create `manual/dashboard/MetricsOverview.jsx`
  - **Acceptance:** Shows aggregate metrics (total spend, conversions, ROAS)
  - **Dependencies:** Task 20 (campaign store)
  - **Testing:** Metrics calculate correctly from campaign data

- [ ] **Task 62** **[Build]** Create `manual/dashboard/CampaignTable.jsx`
  - **Acceptance:** Table displays campaigns with all columns, sorting works
  - **Dependencies:** Task 57 (DataTable component), Task 20 (campaign store)
  - **Testing:** Table shows campaigns, columns sort, sync indicators show

- [ ] **Task 63** **[Build]** Implement campaign table columns
  - **Acceptance:** All columns render (name, budget, status, spend, impressions, clicks, CTR, ROAS)
  - **Dependencies:** Task 62 (CampaignTable created)
  - **Testing:** All columns visible, data formatted correctly

- [ ] **Task 64** **[Build]** Implement row click handler
  - **Acceptance:** Clicking row navigates to campaign detail page
  - **Dependencies:** Task 62 (CampaignTable), Task 13 (routing)
  - **Testing:** Click row, verify navigation

- [ ] **Task 65** **[Build]** Implement sync status indicators in table
  - **Acceptance:** Each row shows sync status icon, animations work
  - **Dependencies:** Task 56 (StateIndicator component)
  - **Testing:** All sync states visible, animations work

- [ ] **Task 66** **[Build]** Implement retry functionality for failed syncs
  - **Acceptance:** Click failed sync icon triggers retry
  - **Dependencies:** Task 62 (CampaignTable), Task 27 (API client)
  - **Testing:** Click retry, verify API call made

- [ ] **Task 67** **[Build]** Add loading state to dashboard
  - **Acceptance:** Loading spinner shows while fetching campaigns
  - **Dependencies:** Task 60 (Dashboard page), Task 52 (Spinner component)
  - **Testing:** Loading state shows during fetch

- [ ] **Task 68** **[Build]** Add error state to dashboard
  - **Acceptance:** Error message shows if fetch fails
  - **Dependencies:** Task 60 (Dashboard page), Task 53 (Alert component)
  - **Testing:** Simulate error, verify error message

- [ ] **Task 69** **[Build]** Add empty state to dashboard
  - **Acceptance:** "No campaigns" message shows when array empty
  - **Dependencies:** Task 60 (Dashboard page)
  - **Testing:** Empty campaigns array, verify empty state

### Module 5.2: Campaign Creation

- [ ] **Task 70** **[Build]** Create `manual/dashboard/CreateCampaignModal.jsx`
  - **Acceptance:** Modal opens/closes, form renders
  - **Dependencies:** Task 51 (Modal component), form validation schema
  - **Testing:** Modal opens, form fields visible

- [ ] **Task 71** **[Build]** Implement campaign form fields
  - **Acceptance:** All fields render (name, budget.daily, budget.total, status, targeting)
  - **Dependencies:** Task 70 (CreateCampaignModal), Tasks 49-50 (Input components)
  - **Testing:** All fields visible, can type in them

- [ ] **Task 72** **[Build]** Implement form validation
  - **Acceptance:** Validation rules from PRD enforced, error messages show
  - **Dependencies:** Validation schema (from PRD), Task 71 (form fields)
  - **Testing:** Submit invalid data, verify error messages

- [ ] **Task 73** **[Build]** Implement form submission
  - **Acceptance:** Submit creates campaign, modal closes, table updates
  - **Dependencies:** Task 72 (form validation), Task 27 (API client), Task 20 (campaign store)
  - **Testing:** Submit valid form, verify campaign created

- [ ] **Task 74** **[Build]** Implement optimistic update on create
  - **Acceptance:** Campaign appears in table immediately with optimistic status
  - **Dependencies:** Task 20 (campaign store), Task 73 (form submission)
  - **Testing:** Create campaign, verify optimistic state in table

- [ ] **Task 75** **[Build]** Implement verification after create
  - **Acceptance:** After 10s, campaign verified, sync status updated
  - **Dependencies:** Task 74 (optimistic update), Task 27 (API client)
  - **Testing:** Wait 10s, verify sync status changes to 'synced'

- [ ] **Task 76** **[Validate]** Test complete campaign creation flow
  - **Acceptance:** User can create campaign end-to-end
  - **Dependencies:** Tasks 70-75 (all creation components complete)
  - **Testing:** E2E test: open modal → fill form → submit → verify in table

### Module 5.3: Campaign Editing & Management

- [ ] **Task 77** **[Build]** Create `manual/dashboard/EditCampaignModal.jsx`
  - **Acceptance:** Modal opens with pre-filled form data
  - **Dependencies:** Task 70 (CreateCampaignModal - reuse logic)
  - **Testing:** Modal opens, form pre-filled, can edit

- [ ] **Task 78** **[Build]** Implement campaign update API call
  - **Acceptance:** PATCH request updates campaign
  - **Dependencies:** Task 27 (API client), Task 20 (campaign store)
  - **Testing:** Update campaign, verify changes reflected

- [ ] **Task 79** **[Build]** Implement campaign delete functionality
  - **Acceptance:** Delete removes campaign from table
  - **Dependencies:** Task 27 (API client), Task 20 (campaign store)
  - **Testing:** Delete campaign, verify removed from table

- [ ] **Task 80** **[Build]** Implement campaign status toggle (pause/resume)
  - **Acceptance:** Can pause/resume campaigns
  - **Dependencies:** Task 78 (campaign update)
  - **Testing:** Toggle status, verify status changes

- [ ] **Task 81** **[Build]** Implement campaign detail page (`/campaigns/:id`)
  - **Acceptance:** Page shows campaign details, can edit
  - **Dependencies:** Task 13 (routing), Task 20 (campaign store)
  - **Testing:** Navigate to detail page, verify data displays

- [ ] **Task 82** **[Validate]** Test campaign CRUD operations
  - **Acceptance:** Create, read, update, delete all work
  - **Dependencies:** Tasks 70-81 (all CRUD components complete)
  - **Testing:** E2E test of all operations

---

## Supermodule 6: Agent Chat & AI Integration

**Owner:** Matt  
**Can Start:** Tuesday afternoon / Wednesday morning (after Tasks 60-82)  
**Parallel Work:** Yes - Can start once dashboard and API layer are ready  
**Dependencies:** Tasks 22-24 (stores), Tasks 28-29 (API client), Task 14 (layout), Task 60 (dashboard)

### Module 6.1: Chat UI Components

- [ ] **Task 83** **[Build]** Create `chat/ChatSidebar.jsx`
  - **Acceptance:** Sidebar renders, shows chat history, input bar
  - **Dependencies:** Task 14 (layout), Task 22 (agent store)
  - **Testing:** Sidebar visible, chat history renders

- [ ] **Task 84** **[Build]** Create `chat/MessageList.jsx`
  - **Acceptance:** Displays messages, scrolls to bottom on new message
  - **Dependencies:** Task 22 (agent store)
  - **Testing:** Messages render, scrolling works

- [ ] **Task 85** **[Build]** Create `chat/Message.jsx` component
  - **Acceptance:** Renders user/assistant/error messages with correct styling
  - **Dependencies:** Task 84 (MessageList)
  - **Testing:** All message types render correctly

- [ ] **Task 86** **[Build]** Create `chat/InputBar.jsx`
  - **Acceptance:** Input field, send button, disabled during processing
  - **Dependencies:** Task 83 (ChatSidebar), Task 22 (agent store)
  - **Testing:** Can type, send message, input disabled during processing

- [ ] **Task 87** **[Build]** Create `chat/QuickActions.jsx`
  - **Acceptance:** Shows quick action buttons (Create Campaign, View Reports, etc.)
  - **Dependencies:** Task 83 (ChatSidebar)
  - **Testing:** Quick actions visible, clicking fills input

- [ ] **Task 88** **[Build]** Implement message sending
  - **Acceptance:** User message added to chat, API called
  - **Dependencies:** Task 86 (InputBar), Task 28 (API client), Task 22 (agent store)
  - **Testing:** Send message, verify added to chat, API called

- [ ] **Task 89** **[Build]** Implement typing indicator
  - **Acceptance:** Shows "Agent is typing..." during processing
  - **Dependencies:** Task 22 (agent store), Task 84 (MessageList)
  - **Testing:** Processing state shows typing indicator

### Module 6.2: Agent Execution & Tool Calls

- [ ] **Task 90** **[Build]** Create `chat/ToolCallDisplay.jsx`
  - **Acceptance:** Displays tool calls with expandable JSON
  - **Dependencies:** Task 85 (Message component)
  - **Testing:** Tool calls render, can expand/collapse

- [ ] **Task 91** **[Build]** Implement agent response handling
  - **Acceptance:** Agent response parsed, tool calls displayed, campaign created if applicable
  - **Dependencies:** Task 28 (API client), Task 22 (agent store), Task 20 (campaign store)
  - **Testing:** Agent response shows in chat, tool calls visible

- [ ] **Task 92** **[Build]** Implement campaign creation from agent
  - **Acceptance:** Agent-created campaigns appear in table with optimistic status
  - **Dependencies:** Task 91 (agent response handling), Task 20 (campaign store)
  - **Testing:** Agent creates campaign, verify in table

- [ ] **Task 93** **[Build]** Implement agent error handling
  - **Acceptance:** Agent errors show in chat with retry option
  - **Dependencies:** Task 91 (agent response handling)
  - **Testing:** Simulate agent error, verify error message

- [ ] **Task 94** **[Build]** Implement chat history persistence
  - **Acceptance:** Chat history persists across page reloads
  - **Dependencies:** Task 22 (agent store with persistence)
  - **Testing:** Reload page, verify chat history persists

- [ ] **Task 95** **[Validate]** Test complete agent flow
  - **Acceptance:** User can chat with agent, agent creates campaigns
  - **Dependencies:** Tasks 83-94 (all agent components complete)
  - **Testing:** E2E test: send message → agent responds → campaign created

---

## Supermodule 7: Copy Refresh Module

**Owner:** Matt  
**Can Start:** Wednesday afternoon / Thursday morning (after Tasks 60-82)  
**Parallel Work:** Yes - Can be developed in parallel with Agent Chat  
**Dependencies:** Task 13 (routing), Task 30 (copyRefresh API), Task 20 (campaign store)

### Module 7.1: Copy Refresh UI

- [ ] **Task 96** **[Build]** Create `manual/copy-refresh/CopyRefreshPage.jsx`
  - **Acceptance:** Page renders, fetches campaigns with copy performance
  - **Dependencies:** Task 13 (routing), Task 30 (API client)
  - **Testing:** Page loads, campaigns fetched

- [ ] **Task 97** **[Build]** Create `manual/copy-refresh/CopyVariants.jsx`
  - **Acceptance:** Displays current copy and optimized variants with scores
  - **Dependencies:** Task 96 (CopyRefreshPage), Task 30 (API client)
  - **Testing:** Variants render, scores visible

- [ ] **Task 98** **[Build]** Implement copy optimization trigger
  - **Acceptance:** Clicking "Optimize" calls API, shows variants
  - **Dependencies:** Task 97 (CopyVariants), Task 30 (API client)
  - **Testing:** Click optimize, verify API called, variants shown

- [ ] **Task 99** **[Build]** Implement variant selection and approval
  - **Acceptance:** User can select variant, approve updates campaign
  - **Dependencies:** Task 97 (CopyVariants), Task 30 (API client), Task 20 (campaign store)
  - **Testing:** Select variant, approve, verify campaign updated

- [ ] **Task 100** **[Validate]** Test copy refresh flow
  - **Acceptance:** User can optimize copy and apply variants
  - **Dependencies:** Tasks 96-99 (all copy refresh components complete)
  - **Testing:** E2E test: navigate → optimize → select → approve

---

## Supermodule 8: Reports Module

**Owner:** Matt  
**Can Start:** Wednesday afternoon / Thursday morning (after Tasks 60-82)  
**Parallel Work:** Yes - Can be developed in parallel with other modules  
**Dependencies:** Task 13 (routing), Task 29 (reports API), Task 20 (campaign store)

### Module 8.1: Reports UI

- [ ] **Task 101** **[Build]** Create `manual/reports/ReportsPage.jsx`
  - **Acceptance:** Page renders, shows report generation UI
  - **Dependencies:** Task 13 (routing), Task 29 (API client)
  - **Testing:** Page loads

- [ ] **Task 102** **[Build]** Create `manual/reports/ReportGenerator.jsx`
  - **Acceptance:** Form for date range selection, generate button
  - **Dependencies:** Task 101 (ReportsPage), Tasks 49-50 (Input components)
  - **Testing:** Form renders, can select date range

- [ ] **Task 103** **[Build]** Create `manual/reports/ReportViewer.jsx`
  - **Acceptance:** Displays report with metrics, top/bottom campaigns
  - **Dependencies:** Task 101 (ReportsPage), Task 29 (API client)
  - **Testing:** Report data renders correctly

- [ ] **Task 104** **[Build]** Implement report generation
  - **Acceptance:** Clicking generate calls API, shows loading, displays report
  - **Dependencies:** Task 102 (ReportGenerator), Task 29 (API client), Task 103 (ReportViewer)
  - **Testing:** Generate report, verify loading state, report displays

- [ ] **Task 105** **[Build]** Add loading state to report generation
  - **Acceptance:** Loading spinner shows during generation
  - **Dependencies:** Task 102 (ReportGenerator), Task 52 (Spinner component)
  - **Testing:** Generate report, verify loading state

- [ ] **Task 106** **[Validate]** Test report generation flow
  - **Acceptance:** User can generate and view reports
  - **Dependencies:** Tasks 101-105 (all report components complete)
  - **Testing:** E2E test: select dates → generate → view report

---

## Supermodule 9: Ad Fraud Module

**Owner:** Matt  
**Can Start:** Thursday afternoon (if in MVP scope)  
**Parallel Work:** Yes - Can be developed in parallel  
**Dependencies:** Task 13 (routing), Task 31 (adFraud API)

### Module 9.1: Ad Fraud UI

- [ ] **Task 107** **[Plan]** Confirm if Ad Fraud is in MVP scope
  - **Acceptance:** Decision made on inclusion
  - **Dependencies:** None
  - **Testing:** Decision documented

- [ ] **Task 108** **[Build]** Create `manual/ad-fraud/AdFraudPage.jsx` (if in scope)
  - **Acceptance:** Page renders, fetches fraud data
  - **Dependencies:** Task 13 (routing), Task 31 (API client)
  - **Testing:** Page loads, data fetched

- [ ] **Task 109** **[Build]** Create `manual/ad-fraud/FraudMetrics.jsx` (if in scope)
  - **Acceptance:** Displays fraud metrics for campaigns
  - **Dependencies:** Task 108 (AdFraudPage), Task 31 (API client)
  - **Testing:** Metrics render correctly

- [ ] **Task 110** **[Validate]** Test ad fraud flow (if in scope)
  - **Acceptance:** User can view fraud analysis
  - **Dependencies:** Tasks 108-109 (all ad fraud components complete)
  - **Testing:** E2E test of fraud viewing

---

## Supermodule 10: Error Handling & Polish

**Owner:** All  
**Can Start:** Thursday afternoon / Friday morning (ongoing throughout development)  
**Parallel Work:** Yes - Can be done incrementally as features are built  
**Dependencies:** Various (can start error boundaries immediately)

### Module 10.1: Error Boundaries & Recovery

- [ ] **Task 111** **[Build]** Create ErrorBoundary component
  - **Acceptance:** Catches React errors, shows error UI
  - **Dependencies:** None (can start immediately)
  - **Testing:** Throw error in component, verify boundary catches

- [ ] **Task 112** **[Build]** Wrap app in ErrorBoundary
  - **Acceptance:** App wrapped, errors caught
  - **Dependencies:** Task 111 (ErrorBoundary created)
  - **Testing:** Error in app shows error UI

- [ ] **Task 113** **[Build]** Implement network error handling
  - **Acceptance:** Network errors show user-friendly message
  - **Dependencies:** Task 26 (API client)
  - **Testing:** Simulate network error, verify message

- [ ] **Task 114** **[Build]** Implement retry logic for failed requests
  - **Acceptance:** Failed requests can be retried
  - **Dependencies:** Task 113 (error handling)
  - **Testing:** Fail request, click retry, verify retry

- [ ] **Task 115** **[Build]** Implement error logging
  - **Acceptance:** Errors logged to console (or error tracking service)
  - **Dependencies:** Task 113 (error handling)
  - **Testing:** Trigger error, verify logged

### Module 10.2: Loading States & UX Polish

- [ ] **Task 116** **[Build]** Add loading states to all async operations
  - **Acceptance:** All API calls show loading indicators
  - **Dependencies:** Task 52 (Spinner component)
  - **Testing:** Trigger API calls, verify loading states

- [ ] **Task 117** **[Build]** Implement skeleton loaders for data tables
  - **Acceptance:** Skeleton shows while data loads
  - **Dependencies:** Task 116 (loading states)
  - **Testing:** Slow API, verify skeleton

- [ ] **Task 118** **[Build]** Add success/error toast notifications
  - **Acceptance:** Toasts show on success/error actions
  - **Dependencies:** Task 58 (Toast component)
  - **Testing:** Trigger actions, verify toasts

- [ ] **Task 119** **[Build]** Implement stale data indicator
  - **Acceptance:** Shows warning if data >5 min old
  - **Dependencies:** Task 20 (campaign store), Task 56 (StateIndicator)
  - **Testing:** Set stale data, verify indicator

- [ ] **Task 120** **[Build]** Add refresh button for stale data
  - **Acceptance:** Clicking refresh refetches data
  - **Dependencies:** Task 119 (stale data indicator)
  - **Testing:** Click refresh, verify refetch

- [ ] **Task 121** **[Build]** Implement optimistic UI updates everywhere
  - **Acceptance:** All mutations show optimistic updates
  - **Dependencies:** Tasks 20-24 (stores)
  - **Testing:** All mutations show immediate UI updates

- [ ] **Task 122** **[Build]** Add keyboard shortcuts (optional)
  - **Acceptance:** Common actions have keyboard shortcuts
  - **Dependencies:** None (can be done anytime)
  - **Testing:** Use shortcuts, verify actions

- [ ] **Task 123** **[Build]** Implement responsive design (desktop-first)
  - **Acceptance:** UI works on tablet/mobile
  - **Dependencies:** Tasks 48-58 (all components complete)
  - **Testing:** Resize browser, verify responsive behavior

### Module 10.3: Accessibility

- [ ] **Task 124** **[Build]** Add ARIA labels to all interactive elements
  - **Acceptance:** All buttons, inputs, tables have ARIA labels
  - **Dependencies:** Tasks 48-58 (all components complete)
  - **Testing:** Screen reader test, verify labels

- [ ] **Task 125** **[Build]** Implement keyboard navigation
  - **Acceptance:** All functionality accessible via keyboard
  - **Dependencies:** Tasks 48-58 (all components complete)
  - **Testing:** Navigate with keyboard, verify functionality

- [ ] **Task 126** **[Build]** Add focus indicators
  - **Acceptance:** Focus visible on all interactive elements
  - **Dependencies:** Tasks 48-58 (all components complete)
  - **Testing:** Tab through UI, verify focus indicators

- [ ] **Task 127** **[Validate]** Accessibility audit
  - **Acceptance:** No accessibility violations
  - **Dependencies:** Tasks 124-126 (all accessibility tasks complete)
  - **Testing:** Run accessibility audit tool

---

## Supermodule 11: Integration & Deployment

**Owner:** All  
**Can Start:** Friday 9 AM (after core features complete)  
**Parallel Work:** Yes - Integration tasks can be done in parallel  
**Dependencies:** Tasks 60-110 (all core features complete)

### Module 11.1: Real API Integration

- [ ] **Task 128** **[Plan]** Coordinate with backend team on API readiness
  - **Acceptance:** Backend APIs ready, contracts validated
  - **Dependencies:** Backend team (Tuesday EOD)
  - **Testing:** API contracts match PRD spec

- [ ] **Task 129** **[Build]** Update API base URL to staging
  - **Acceptance:** `VITE_API_BASE` points to staging URL
  - **Dependencies:** Staging URL from Jason
  - **Testing:** API calls go to staging

- [ ] **Task 130** **[Build]** Disable MSW mocks for real API
  - **Acceptance:** `VITE_USE_MOCKS=false` uses real API
  - **Dependencies:** Task 129 (real API ready)
  - **Testing:** Toggle mocks, verify real API calls

- [ ] **Task 131** **[Build]** Test all endpoints with real API
  - **Acceptance:** All endpoints work with real backend
  - **Dependencies:** Task 130 (real API ready)
  - **Testing:** Test each endpoint, verify responses

- [ ] **Task 132** **[Build]** Handle API response format differences
  - **Acceptance:** Frontend handles any API format differences
  - **Dependencies:** Task 131 (real API tested)
  - **Testing:** Verify all data displays correctly

- [ ] **Task 133** **[Build]** Implement error handling for real API errors
  - **Acceptance:** Real API errors handled gracefully
  - **Dependencies:** Task 131 (real API integration)
  - **Testing:** Trigger real errors, verify handling

### Module 11.2: Testing & Validation

- [ ] **Task 134** **[Validate]** Test all 6 user stories end-to-end
  - **Acceptance:** All user stories work with real API
  - **Dependencies:** Task 131 (real API integration)
  - **Testing:** E2E test of all 6 stories

- [ ] **Task 135** **[Validate]** Test agent creates real campaigns
  - **Acceptance:** Agent can create campaigns via Google Ads API
  - **Dependencies:** Task 131 (real API integration)
  - **Testing:** Agent creates campaign, verify in Google Ads

- [ ] **Task 136** **[Validate]** Test optimistic updates with real API
  - **Acceptance:** Optimistic updates verify correctly
  - **Dependencies:** Task 131 (real API integration)
  - **Testing:** Create campaign, verify sync after delay

- [ ] **Task 137** **[Validate]** Test error scenarios with real API
  - **Acceptance:** Error handling works with real errors
  - **Dependencies:** Task 131 (real API integration)
  - **Testing:** Trigger real errors, verify handling

- [ ] **Task 138** **[Debug]** Fix any integration bugs
  - **Acceptance:** No critical bugs remain
  - **Dependencies:** Tasks 134-137 (integration testing)
  - **Testing:** All tests pass

### Module 11.3: Performance & Optimization

- [ ] **Task 139** **[Build]** Implement code splitting
  - **Acceptance:** Routes lazy-loaded, bundle size reduced
  - **Dependencies:** Task 13 (all routes complete)
  - **Testing:** Check bundle size, verify lazy loading

- [ ] **Task 140** **[Build]** Add memoization to expensive components
  - **Acceptance:** Table and list components memoized
  - **Dependencies:** Tasks 48-58 (all components complete)
  - **Testing:** Verify re-renders minimized

- [ ] **Task 141** **[Validate]** Performance audit
  - **Acceptance:** Dashboard loads <3s, API responses <500ms
  - **Dependencies:** Tasks 60-110 (all features complete)
  - **Testing:** Measure load times, verify targets met

### Module 11.4: Deployment

- [ ] **Task 142** **[Build]** Configure production build
  - **Acceptance:** `npm run build` creates production bundle
  - **Dependencies:** Tasks 60-110 (all code complete)
  - **Testing:** Build succeeds, bundle optimized

- [ ] **Task 143** **[Build]** Set up deployment pipeline (if applicable)
  - **Acceptance:** Deployment automated or documented
  - **Dependencies:** Task 142 (production build)
  - **Testing:** Deploy to staging, verify works

- [ ] **Task 144** **[Build]** Update environment variables for production
  - **Acceptance:** Production env vars configured
  - **Dependencies:** Task 143 (deployment setup)
  - **Testing:** Production app uses correct env vars

- [ ] **Task 145** **[Validate]** Production smoke test
  - **Acceptance:** Production app works end-to-end
  - **Dependencies:** Task 143 (deployment complete)
  - **Testing:** Test production app, verify functionality

---

## Cross-Module & Shared Tasks

### Documentation

- [ ] **Task 146** **[Build]** Document component usage examples
  - **Acceptance:** Common components have usage docs
  - **Dependencies:** Tasks 48-58 (components complete)
  - **Testing:** Docs accurate, examples work

- [ ] **Task 147** **[Build]** Create README with setup instructions
  - **Acceptance:** README includes setup, running, testing
  - **Dependencies:** Tasks 1-11 (project setup complete)
  - **Testing:** New developer can follow README

### Code Quality

- [ ] **Task 148** **[Debug]** Fix all ESLint errors
  - **Acceptance:** No ESLint errors or warnings
  - **Dependencies:** Tasks 60-110 (all code written)
  - **Testing:** `npm run lint` passes

- [ ] **Task 149** **[Debug]** Remove console.logs and debug code
  - **Acceptance:** No debug code in production
  - **Dependencies:** Tasks 60-110 (all features complete)
  - **Testing:** Code review, no debug statements

- [ ] **Task 150** **[Build]** Add JSDoc comments to key functions
  - **Acceptance:** Key functions documented
  - **Dependencies:** Tasks 60-110 (all code written)
  - **Testing:** JSDoc comments present

---

## Testing Coverage Map

### Unit Tests (Post-MVP)
- Store functions (Zustand)
- Utility functions
- Validation functions
- Format functions

### Integration Tests (Post-MVP)
- API client with MSW
- Store updates with API calls
- Component integration

### E2E Tests (Manual for MVP)
- All 6 user stories
- Agent campaign creation
- Error scenarios
- Optimistic updates

**Note:** Comprehensive test suite deferred to post-MVP. MVP uses manual testing and MSW mocks.

---

## Validation Mapping

| Task | User Story | Test Type | Status |
|------|-----------|-----------|--------|
| Login via Cognito | Story 1 | E2E Manual | ☐ (Kiran's work - not in this checklist) |
| View Campaigns Dashboard | Story 2 | E2E Manual | ☐ |
| Create Campaign Manually | Story 3 | E2E Manual | ☐ |
| Create Campaign via Agent | Story 4 | E2E Manual | ☐ |
| Optimize Copy | Story 5 | E2E Manual | ☐ |
| Generate Report | Story 6 | E2E Manual | ☐ |
| Optimistic Updates | All Stories | Integration | ☐ |
| Error Handling | All Stories | E2E Manual | ☐ |
| Sync Status Indicators | Story 2, 3, 4 | Visual | ☐ |

---

## Completion Definition

### MVP Demo (Wednesday)
- ✅ All 6 user stories functional
- ✅ Zero crashes during demo
- ✅ Professional UI (not wireframes)
- ✅ Optimistic updates working
- ✅ Agent creates campaigns
- ✅ MSW mocks functional

### Integration (Friday)
- ✅ Real API integrated
- ✅ All endpoints working
- ✅ Agent creates real campaigns
- ✅ Ready for customer onboarding
- ✅ No critical bugs
- ✅ Performance targets met

### Quality Goals
- Zero console errors
- Smooth UX (no janky animations)
- Clear error messages
- Professional appearance
- Responsive design (desktop-first acceptable)

---

## Daily Milestones

### Monday (Day 1)
- ✅ Environment setup complete
- ✅ Common components built
- ✅ Stores set up (excluding auth store - Kiran's work)
- ✅ MSW mocks functional
- ✅ Routing configured (assumes ProtectedRoute from Kiran)

### Tuesday (Day 2)
- ✅ Dashboard + table working
- ✅ Manual campaign creation working
- ✅ Optimistic updates working

### Wednesday (Day 3)
- ✅ Agent chat UI complete
- ✅ Agent creates campaigns
- ✅ **MVP DEMO TO ASH** (10:59 AM)
- ✅ Copy Refresh tab renders
- ✅ Reports tab renders
- ✅ Logs tab shows actions

### Thursday (Day 4)
- ✅ Polish and bug fixes
- ✅ Error handling complete
- ✅ Loading states everywhere
- ✅ Design refinements

### Friday (Day 5)
- ✅ Real API integration
- ✅ All endpoints tested
- ✅ Deployment ready
- ✅ Customer onboarding prep

---

## Supermodule 12: UI Redesign - Figma Implementation

**Owner:** Frontend Team (Matt, Claudia)  
**Can Start:** After MVP completion  
**Parallel Work:** Yes - can work on different components simultaneously  
**Dependencies:** Tasks 1-150 (MVP must be functional first)  
**Priority:** High - Visual polish and professional appearance  
**Note:** This supermodule updates UI to match Figma design. Agent functionality remains unchanged.

### Module 12.1: Top Bar & Header (Priority 1 - Blocks Navigation)

- [ ] **Task 151** **[Build]** Create TopBar component structure
  - **Acceptance:** TopBar renders with proper layout (logo left, tabs center, actions right)
  - **Dependencies:** Task 150 (MVP complete)
  - **Testing:** Component renders without errors, responsive layout
  - **Estimate:** 2 hours
  - **File:** `src/layouts/TopBar.jsx`

- [ ] **Task 152** **[Build]** Add AdsPro logo component (placeholder icon)
  - **Acceptance:** Logo displays in top-left, clickable, uses placeholder icon (Lucide React)
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Logo visible, clickable, icon renders correctly
  - **Estimate:** 1 hour
  - **File:** `src/common/Logo.jsx`
  - **Question:** Do we have AdsPro logo SVG? If not, use placeholder icon temporarily

- [ ] **Task 153** **[Build]** Implement account selector dropdown
  - **Acceptance:** Dropdown shows "Acme Corp" (mock data), opens/closes on click
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Dropdown opens, shows account name, closes on outside click
  - **Estimate:** 2 hours
  - **File:** `src/common/AccountSelector.jsx`
  - **Question:** Should we implement account switching logic now or defer to Week 2?

- [ ] **Task 154** **[Build]** Create horizontal tab navigation component
  - **Acceptance:** Tabs render (Main, Campaigns, Ad Fraud, Reports), active tab highlighted
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Tabs render, active state works, navigation works
  - **Estimate:** 2 hours
  - **File:** `src/common/TabNavigation.jsx`
  - **Question:** Should tabs replace left sidebar or work alongside it? (Assumption: alongside)

- [ ] **Task 155** **[Build]** Add date range selector dropdown
  - **Acceptance:** Shows "Last 30 days", opens dropdown with options (7d, 30d, 90d, Custom)
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Dropdown opens, options selectable, displays selected range
  - **Estimate:** 2 hours
  - **File:** `src/common/DateRangeSelector.jsx`

- [ ] **Task 156** **[Build]** Add search icon button to top-right
  - **Acceptance:** Search icon visible, clickable, opens search modal (placeholder)
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Icon renders, click opens modal
  - **Estimate:** 1 hour

- [ ] **Task 157** **[Build]** Add notifications bell with badge
  - **Acceptance:** Bell icon with red badge showing count (mock: 1), clickable
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Icon renders, badge shows count, click opens notifications panel
  - **Estimate:** 1.5 hours
  - **File:** `src/common/NotificationsBell.jsx`

- [ ] **Task 158** **[Build]** Add user avatar menu dropdown
  - **Acceptance:** Avatar icon visible, click opens dropdown menu (Settings, Logout)
  - **Dependencies:** Task 151 (TopBar structure)
  - **Testing:** Avatar renders, dropdown opens/closes, menu items clickable
  - **Estimate:** 2 hours
  - **File:** `src/common/UserMenu.jsx`

- [ ] **Task 159** **[Build]** Integrate TopBar into AppLayout
  - **Acceptance:** TopBar renders above main content, spans full width
  - **Dependencies:** Tasks 151-158 (all TopBar components)
  - **Testing:** TopBar visible, layout correct, all components functional
  - **Estimate:** 1 hour
  - **File:** `src/layouts/AppLayout.jsx`

### Module 12.2: Left Sidebar Redesign (Priority 1 - Blocks Navigation)

- [ ] **Task 160** **[Build]** Redesign sidebar with proper icon components
  - **Acceptance:** Sidebar uses Lucide React icons instead of emojis
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Icons render correctly, match Figma design
  - **Estimate:** 2 hours
  - **File:** `src/common/Nav.jsx`

- [ ] **Task 161** **[Build]** Add "+ Create" prominent button at top of sidebar
  - **Acceptance:** Blue button at top, opens create campaign modal
  - **Dependencies:** Task 160 (sidebar redesigned)
  - **Testing:** Button visible, clickable, opens modal
  - **Estimate:** 1 hour
  - **File:** `src/common/Nav.jsx`

- [ ] **Task 162** **[Build]** Group navigation items into sections
  - **Acceptance:** Sections: "Overview", "Insights & Reports", "Campaigns", "Tools", "Admin"
  - **Dependencies:** Task 160 (sidebar redesigned)
  - **Testing:** Sections render, items grouped correctly
  - **Estimate:** 2 hours
  - **File:** `src/common/Nav.jsx`

- [ ] **Task 163** **[Build]** Update active state styling for sidebar items
  - **Acceptance:** Active items match Figma (blue background, proper contrast)
  - **Dependencies:** Task 160 (sidebar redesigned)
  - **Testing:** Active state visible, matches design
  - **Estimate:** 1 hour
  - **File:** `src/common/Nav.jsx`

### Module 12.3: Dashboard Metrics Enhancement (Priority 2 - High Visibility)

- [ ] **Task 164** **[Build]** Create enhanced MetricCard component with comparison
  - **Acceptance:** Card shows value, percentage change, trend arrow, "vs last period" label
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Card renders with all elements, styling matches Figma
  - **Estimate:** 3 hours
  - **File:** `src/common/MetricCard.jsx`

- [ ] **Task 165** **[Build]** Add percentage change calculation logic
  - **Acceptance:** Calculates change vs previous period (mock data for now)
  - **Dependencies:** Task 164 (MetricCard component)
  - **Testing:** Calculations correct, handles edge cases (no previous data)
  - **Estimate:** 2 hours
  - **File:** `src/utils/metrics.js`

- [ ] **Task 166** **[Build]** Add trend indicators (up/down arrows) to MetricCard
  - **Acceptance:** Green up arrow for positive, red down arrow for negative
  - **Dependencies:** Task 164 (MetricCard component)
  - **Testing:** Arrows render correctly, colors match design
  - **Estimate:** 1 hour
  - **File:** `src/common/MetricCard.jsx`

- [ ] **Task 167** **[Build]** Update MetricsOverview to use enhanced MetricCard
  - **Acceptance:** All 4 metrics show comparison data, proper styling
  - **Dependencies:** Tasks 164-166 (MetricCard complete)
  - **Testing:** Metrics display correctly, calculations work
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/MetricsOverview.jsx`

- [ ] **Task 168** **[Build]** Update metric cards to match Figma layout
  - **Acceptance:** Cards match Figma spacing, typography, shadows
  - **Dependencies:** Task 167 (MetricsOverview updated)
  - **Testing:** Visual match verified
  - **Estimate:** 1 hour

### Module 12.4: Filter Pills Component (Priority 2 - High Visibility)

- [ ] **Task 169** **[Build]** Create FilterPills component
  - **Acceptance:** Pills render horizontally, active pill highlighted (blue background)
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Pills render, active state works, clickable
  - **Estimate:** 2 hours
  - **File:** `src/common/FilterPills.jsx`

- [ ] **Task 170** **[Build]** Implement filter options (All Campaigns, Active Only, Paused, High ROAS)
  - **Acceptance:** All 4 filter options render, active state works
  - **Dependencies:** Task 169 (FilterPills component)
  - **Testing:** Filters render, active state correct
  - **Estimate:** 1 hour
  - **File:** `src/common/FilterPills.jsx`

- [ ] **Task 171** **[Build]** Wire up filter logic to campaign table
  - **Acceptance:** Selecting filter updates table data, filters work correctly
  - **Dependencies:** Task 170 (filter options), Task 175 (campaign table enhanced)
  - **Testing:** Filters work, table updates correctly
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/DashboardPage.jsx`, `src/manual/dashboard/CampaignsPage.jsx`

- [ ] **Task 172** **[Build]** Add FilterPills to Dashboard and Campaigns pages
  - **Acceptance:** Filter pills appear below metrics, above table
  - **Dependencies:** Task 171 (filter logic wired)
  - **Testing:** Pills visible, positioned correctly
  - **Estimate:** 1 hour

### Module 12.5: Campaign Table Enhancement (Priority 2 - Key Functionality)

- [ ] **Task 173** **[Build]** Add checkboxes for bulk selection
  - **Acceptance:** Checkbox column added, select all checkbox in header
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Checkboxes render, select all works, individual selection works
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

- [ ] **Task 174** **[Build]** Create StatusDot component (colored dots)
  - **Acceptance:** Green dot for Active, gray dot for Paused, red for Ended
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Dots render correctly, colors match design
  - **Estimate:** 1 hour
  - **File:** `src/common/StatusDot.jsx`

- [ ] **Task 175** **[Build]** Replace status badges with StatusDot in table
  - **Acceptance:** Table shows colored dots instead of text badges
  - **Dependencies:** Task 174 (StatusDot component)
  - **Testing:** Dots render, colors correct
  - **Estimate:** 1 hour
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

- [ ] **Task 176** **[Build]** Add sortable column indicators (arrows)
  - **Acceptance:** Sortable columns show arrow icon, indicates sort direction
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Arrows render, sort direction indicated
  - **Estimate:** 2 hours
  - **File:** `src/common/DataTable.jsx`

- [ ] **Task 177** **[Build]** Create ActionMenu component (three-dot dropdown)
  - **Acceptance:** Three-dot menu renders, opens dropdown with actions (Edit, Delete, etc.)
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Menu renders, dropdown opens, actions clickable
  - **Estimate:** 2 hours
  - **File:** `src/common/ActionMenu.jsx`

- [ ] **Task 178** **[Build]** Add ActionMenu to each campaign table row
  - **Acceptance:** Each row has three-dot menu, actions work correctly
  - **Dependencies:** Task 177 (ActionMenu component)
  - **Testing:** Menus render, actions execute correctly
  - **Estimate:** 1 hour
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

- [ ] **Task 179** **[Build]** Create Pagination component
  - **Acceptance:** Shows "Showing X-Y of Z campaigns", Previous/Next buttons, page numbers
  - **Dependencies:** Task 159 (TopBar integrated)
  - **Testing:** Pagination renders, navigation works
  - **Estimate:** 3 hours
  - **File:** `src/common/Pagination.jsx`

- [ ] **Task 180** **[Build]** Integrate Pagination into CampaignTable
  - **Acceptance:** Pagination appears below table, controls table data
  - **Dependencies:** Task 179 (Pagination component)
  - **Testing:** Pagination works, table updates correctly
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

- [ ] **Task 181** **[Build]** Update table styling to match Figma
  - **Acceptance:** Spacing, typography, borders match design
  - **Dependencies:** Tasks 173-180 (all table enhancements)
  - **Testing:** Visual match verified
  - **Estimate:** 2 hours

### Module 12.6: Color Palette & Styling Updates (Priority 3 - Polish)

- [ ] **Task 182** **[Build]** Update Tailwind config with Figma color palette
  - **Acceptance:** Colors match Figma (brand-blue, success-green, error-red, etc.)
  - **Dependencies:** None (can be done in parallel)
  - **Testing:** Colors available in Tailwind classes
  - **Estimate:** 1 hour
  - **File:** `tailwind.config.js`

- [ ] **Task 183** **[Build]** Add consistent shadow utilities
  - **Acceptance:** Shadow classes match Figma (subtle shadows for cards, buttons)
  - **Dependencies:** Task 182 (color palette)
  - **Testing:** Shadows render correctly
  - **Estimate:** 1 hour
  - **File:** `tailwind.config.js`

- [ ] **Task 184** **[Build]** Update border-radius values to match Figma
  - **Acceptance:** Consistent border-radius throughout (cards, buttons, inputs)
  - **Dependencies:** Task 182 (color palette)
  - **Testing:** Border-radius consistent
  - **Estimate:** 1 hour
  - **File:** `tailwind.config.js`

- [ ] **Task 185** **[Build]** Improve typography hierarchy
  - **Acceptance:** Font sizes, weights, line heights match Figma
  - **Dependencies:** Task 182 (color palette)
  - **Testing:** Typography consistent
  - **Estimate:** 2 hours
  - **File:** `src/index.css`, `tailwind.config.js`

- [ ] **Task 186** **[Build]** Add consistent spacing throughout app
  - **Acceptance:** Spacing matches Figma (padding, margins, gaps)
  - **Dependencies:** Task 182 (color palette)
  - **Testing:** Spacing consistent
  - **Estimate:** 2 hours

### Module 12.7: Integration & Testing (Priority 3 - Final Polish)

- [ ] **Task 187** **[Validate]** Test all navigation flows with new UI
  - **Acceptance:** All navigation works (tabs, sidebar, breadcrumbs)
  - **Dependencies:** Tasks 151-186 (all UI components)
  - **Testing:** Navigation tested, no broken links
  - **Estimate:** 2 hours

- [ ] **Task 188** **[Validate]** Verify responsive design
  - **Acceptance:** UI works on mobile, tablet, desktop breakpoints
  - **Dependencies:** Tasks 151-186 (all UI components)
  - **Testing:** Responsive breakpoints tested
  - **Estimate:** 2 hours

- [ ] **Task 189** **[Validate]** Visual regression testing
  - **Acceptance:** UI matches Figma design, no visual bugs
  - **Dependencies:** Tasks 151-186 (all UI components)
  - **Testing:** Visual comparison with Figma
  - **Estimate:** 2 hours

- [ ] **Task 190** **[Debug]** Fix any styling inconsistencies
  - **Acceptance:** All components match design system
  - **Dependencies:** Task 189 (visual regression)
  - **Testing:** All inconsistencies fixed
  - **Estimate:** 3 hours

---

## Supermodule 13: Priority 1 UI Tasks - Alert System & Table Enhancements

**Owner:** Frontend Team (Matt)  
**Can Start:** Immediately  
**Parallel Work:** Yes - Can work on different components simultaneously  
**Dependencies:** Tasks 20-24 (stores), Tasks 27-28 (API client), Tasks 57-58 (common components)  
**Priority:** Priority 1 - Critical features for immediate implementation  
**Note:** All components use shadcn/ui + Tailwind. Common components in `/src/common`, feature-specific in `/src/manual/[feature]`. All stores use Zustand with persist where appropriate.

### Module 13.1: Alert System

- [ ] **Task 191** **[Build]** Create AlertBanner component (`/src/common/AlertBanner.jsx`)
  - **Acceptance:** Component renders with props: `alert`, `onDismiss`, `onExecute`. Three severity levels with color coding (error, warning, info). Action + dismiss buttons visible and functional.
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Component renders, all severity levels display correctly, buttons work
  - **Implementation Notes:** Use shadcn/ui Alert component pattern. Color coding: red (error), yellow (warning), blue (info). Action button executes alert action, dismiss button removes alert.

- [ ] **Task 192** **[Build]** Add MOCK_ALERTS data (`/mocks/data.js`)
  - **Acceptance:** 3-5 realistic alert scenarios included. Each alert includes action objects with `type` and `params` properties.
  - **Dependencies:** Task 35 (mock data structure exists)
  - **Testing:** Mock alerts can be imported, all have required fields
  - **Implementation Notes:** Include scenarios like: low ROAS campaign, budget threshold exceeded, sync failure, optimization opportunity.

- [ ] **Task 193** **[Build]** Create useAlertStore (`/src/stores/useAlertStore.js`)
  - **Acceptance:** Store manages `alerts` array, `loading`, `error` state. Actions: `fetchAlerts()`, `dismissAlert(id)`, `executeAlert(id)`. Persists dismissed alerts to localStorage.
  - **Dependencies:** Task 3 (Zustand installed)
  - **Testing:** Store updates correctly, actions work, persistence functions
  - **Implementation Notes:** Use Zustand with persist middleware. Store structure: `{ alerts: [], loading: false, error: null }`.

- [ ] **Task 194** **[Build]** Add alert API endpoints (`/src/api/agent.js`)
  - **Acceptance:** Functions implemented: `getAlerts()`, `executeAction(actionId, params)`, `dismissAlert(alertId)`. All return promises.
  - **Dependencies:** Task 26 (base client), Task 28 (agent API exists)
  - **Testing:** Functions exist, accept correct parameters, return promises
  - **Implementation Notes:** Endpoints: `GET /api/agent/alerts`, `POST /api/agent/execute-action`, `DELETE /api/agent/alerts/:id`.

- [ ] **Task 195** **[Build]** Add alert MSW handlers (`/mocks/handlers.js`)
  - **Acceptance:** Handlers implemented: `GET /api/agent/alerts`, `POST /api/agent/execute-action`, `DELETE /api/agent/alerts/:id`. Return appropriate mock responses.
  - **Dependencies:** Task 34 (MSW setup), Task 192 (MOCK_ALERTS data)
  - **Testing:** Handlers return correct data, Network tab shows "mocked"
  - **Implementation Notes:** GET returns MOCK_ALERTS array. POST executes action and returns success. DELETE removes alert and returns success.

- [ ] **Task 196** **[Build]** Update DashboardPage to show alerts
  - **Acceptance:** Dashboard fetches alerts on mount. AlertBanner components displayed at top of page. Execute and dismiss actions handled correctly.
  - **Dependencies:** Task 60 (DashboardPage), Task 191 (AlertBanner), Task 193 (useAlertStore)
  - **Testing:** Alerts fetch on mount, banners display, actions work
  - **Implementation Notes:** Fetch alerts in `useEffect` on mount. Display alerts above metrics section. Handle execute action by calling agent API, updating campaign store if needed, then dismissing alert.

### Module 13.2: Date Range Picker

- [ ] **Task 197** **[Build]** Create DateRangePicker component (`/src/common/DateRangePicker.jsx`)
  - **Acceptance:** Component shows presets: Today, Last 7 days, Last 30 days, Custom. Custom opens date picker. Position near grid level (not top nav).
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Component renders, presets work, custom date picker opens
  - **Implementation Notes:** Use shadcn/ui DatePicker pattern. Position below filter pills, above table. Integrate with useFilterStore for date range state.

### Module 13.3: Bulk Actions & Row Selection

- [ ] **Task 198** **[Build]** Add bulk actions toolbar to CampaignTable
  - **Acceptance:** Toolbar shows Pause, Resume, Delete buttons. Buttons grayed out when no selection. Shows count when rows selected (e.g., "3 selected").
  - **Dependencies:** Task 62 (CampaignTable), Task 199 (row selection)
  - **Testing:** Toolbar renders, buttons disabled when no selection, count shows correctly
  - **Implementation Notes:** Position toolbar above table, below filters. Buttons call bulk action functions from useCampaignStore.

- [ ] **Task 199** **[Build]** Add row selection to CampaignTable
  - **Acceptance:** Checkbox on each row. Select all checkbox in header. Selected IDs tracked in state.
  - **Dependencies:** Task 62 (CampaignTable), Task 200 (selection state in store)
  - **Testing:** Checkboxes render, selection works, select all works
  - **Implementation Notes:** Use @tanstack/react-table selection feature. Visual feedback for selected rows.

- [ ] **Task 200** **[Build]** Update useCampaignStore with selection state
  - **Acceptance:** Store includes `selectedCampaignIds` array. Actions: `selectCampaign(id)`, `deselectCampaign(id)`, `selectAll(ids)`, `deselectAll()`.
  - **Dependencies:** Task 20 (campaign store exists)
  - **Testing:** Selection state updates correctly, actions work
  - **Implementation Notes:** Add to existing store. Selection state doesn't need persistence.

### Module 13.4: Column Features (Demo Day)

- [ ] **Task 201** **[Build]** Create ColumnReorderWrapper for DataTable
  - **Acceptance:** Drag and drop column headers works. Visual grab handle appears on hover. Column order persists to useUIStore.
  - **Dependencies:** Task 57 (DataTable), Task 23 (useUIStore)
  - **Testing:** Columns can be reordered, order persists, grab handle visible
  - **Implementation Notes:** Use @dnd-kit/core for drag and drop. Save order to useUIStore with persistence.

- [ ] **Task 202** **[Build]** Create ColumnFilterMenu component (`/src/common/ColumnFilterMenu.jsx`)
  - **Acceptance:** Dropdown appears on column header hover. Type-specific inputs: number (min/max), string (search), enum (checkboxes). Apply/clear functionality works.
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Menu opens on hover, inputs render correctly, apply/clear work
  - **Implementation Notes:** Use shadcn/ui DropdownMenu pattern. Detect column type and show appropriate input. Apply updates filter state, clear resets.

- [ ] **Task 203** **[Build]** Enhance DataTable empty and error states
  - **Acceptance:** Better empty state messaging with actionable content. Error states show retry button and clear error message.
  - **Dependencies:** Task 57 (DataTable)
  - **Testing:** Empty state shows helpful message, error state shows retry
  - **Implementation Notes:** Empty state: "No campaigns found. Create your first campaign to get started." Error state: Show error message + retry button.

- [ ] **Task 204** **[Build]** Add filter icons to DataTable column headers
  - **Acceptance:** Funnel icon shows on column header hover. Clicking icon opens ColumnFilterMenu.
  - **Dependencies:** Task 57 (DataTable), Task 202 (ColumnFilterMenu)
  - **Testing:** Icon appears on hover, click opens menu
  - **Implementation Notes:** Use Lucide React Funnel icon. Position icon to the right of column header text.

---

## Supermodule 14: Priority 2 UI Tasks - Saved Views & Advanced Table Features

**Owner:** Frontend Team (Matt)  
**Can Start:** After Priority 1 tasks complete  
**Parallel Work:** Yes - Can work on different components simultaneously  
**Dependencies:** Tasks 191-204 (Priority 1 tasks), Tasks 20-24 (stores), Tasks 57-58 (common components)  
**Priority:** Priority 2 - Enhanced features for Week 2  
**Note:** All components use shadcn/ui + Tailwind. Responsive design: desktop-first, mobile breakpoints at 768px (tablet), 1024px (desktop).

### Module 14.1: Saved Views

- [ ] **Task 205** **[Build]** Create SavedViewsDropdown component (`/src/common/SavedViewsDropdown.jsx`)
  - **Acceptance:** View selector dropdown shows saved views. "Save current view" button visible. Clicking save opens name/delete view modal.
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind), Task 206 (saved views in store)
  - **Testing:** Dropdown renders, views list, save button opens modal
  - **Implementation Notes:** Use shadcn/ui DropdownMenu pattern. Modal for saving includes name input and delete option for existing views.

- [ ] **Task 206** **[Build]** Update useUIStore with saved views
  - **Acceptance:** Store includes `savedViews` array and `currentView` object. Actions: `saveView(name, config)`, `loadView(name)`, `deleteView(name)`. Persists to localStorage.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Views save/load/delete correctly, persistence works
  - **Implementation Notes:** View config includes: filters, column order, column visibility, sort order. Use Zustand persist middleware.

### Module 14.2: Delta Columns

- [ ] **Task 207** **[Build]** Create DeltaColumn component (`/src/common/DeltaColumn.jsx`)
  - **Acceptance:** Component shows value + percentage change. Up/down arrows with color coding (green up, red down). Used in table cells.
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind), Task 208 (formatDelta utility)
  - **Testing:** Component renders value and delta, arrows show correctly, colors match
  - **Implementation Notes:** Props: `current`, `previous`, `format` (currency, number, percentage). Arrow icons from Lucide React.

- [ ] **Task 208** **[Build]** Add formatDelta utility functions (`/src/utils/format.js`)
  - **Acceptance:** Functions implemented: `formatDelta(current, previous)` returns formatted delta string, `getDeltaColor(delta)` returns color class.
  - **Dependencies:** Task 35 (format utilities may exist)
  - **Testing:** Functions calculate correctly, handle edge cases (zero, negative, no previous)
  - **Implementation Notes:** `formatDelta` calculates percentage change: `((current - previous) / previous) * 100`. `getDeltaColor` returns 'text-green-600' for positive, 'text-red-600' for negative.

- [ ] **Task 209** **[Build]** Add spendLastWeek to MOCK_CAMPAIGNS for delta testing
  - **Acceptance:** Mock campaigns include `spendLastWeek` field for week-over-week comparison.
  - **Dependencies:** Task 35 (MOCK_CAMPAIGNS exists)
  - **Testing:** Mock data includes spendLastWeek, can calculate deltas
  - **Implementation Notes:** Add historical data for 3-5 campaigns to test delta display.

### Module 14.3: Infinite Scroll Table

- [ ] **Task 210** **[Build]** Replace pagination with InfiniteScrollTable
  - **Acceptance:** Virtual scrolling implemented for 1000+ rows. Uses @tanstack/react-virtual. Loading indicator shows at bottom when loading more.
  - **Dependencies:** Task 57 (DataTable), Task 3 (@tanstack/react-virtual installed)
  - **Testing:** Table scrolls smoothly, loads more on scroll, loading indicator shows
  - **Implementation Notes:** Replace Pagination component. Use `useVirtualizer` from @tanstack/react-virtual. Implement infinite scroll with intersection observer or scroll event.

### Module 14.4: Column Chooser

- [ ] **Task 211** **[Build]** Create ColumnChooserModal component (`/src/common/ColumnChooserModal.jsx`)
  - **Acceptance:** Modal shows searchable column list. Show/hide checkboxes for each column. Drag to reorder columns. Reset to defaults button.
  - **Dependencies:** Task 51 (Modal component), Task 46 (design tokens)
  - **Testing:** Modal opens, columns list, checkboxes work, drag reorder works, reset works
  - **Implementation Notes:** Use shadcn/ui Dialog pattern. Search filters column list. Drag and drop uses @dnd-kit/core. Save visibility and order to useUIStore.

---

## Supermodule 15: Priority 3 UI Tasks - Advanced Features

**Owner:** Frontend Team (Matt)  
**Can Start:** After Priority 2 tasks complete  
**Parallel Work:** Yes - Can work on different components simultaneously  
**Dependencies:** Tasks 205-211 (Priority 2 tasks), Tasks 20-24 (stores)  
**Priority:** Priority 3 - Advanced features for Weeks 3-4  
**Note:** All components use shadcn/ui + Tailwind. Accessibility: All interactive elements keyboard accessible, ARIA labels on buttons/inputs, color not sole indicator (use icons + text), focus states visible.

### Module 15.1: Recommendations Panel

- [ ] **Task 212** **[Build]** Create RecommendationsPanel component (`/src/manual/dashboard/RecommendationsPanel.jsx`)
  - **Acceptance:** Separate view for all recommendations. Groups by type: alerts, opportunities, suggestions. Quick actions and dismiss/snooze functionality.
  - **Dependencies:** Task 191 (AlertBanner), Task 193 (useAlertStore)
  - **Testing:** Panel renders, recommendations grouped, actions work
  - **Implementation Notes:** Create new route/page for recommendations. Use tabs or sections to group by type. Each recommendation shows action buttons and dismiss/snooze options.

### Module 15.2: Workflow Builder

- [ ] **Task 213** **[Build]** Create WorkflowBuilder component (`/src/manual/workflows/WorkflowBuilder.jsx`)
  - **Acceptance:** Visual workflow editor renders. Can add steps: filter, action, notify. Can save and schedule workflows.
  - **Dependencies:** Task 46 (design tokens), Task 4 (Tailwind)
  - **Testing:** Editor renders, can add steps, save works, scheduling works
  - **Implementation Notes:** Use visual node-based editor (consider react-flow or similar). Steps: filter (conditions), action (what to do), notify (who to notify). Save workflow config to backend/store.

### Module 15.3: Custom Prompt Editor

- [ ] **Task 214** **[Build]** Create CustomPromptEditor component (`/src/settings/CustomPromptEditor.jsx`)
  - **Acceptance:** Textarea for custom rules. Preview functionality shows formatted output. Save functionality persists rules. Version history available.
  - **Dependencies:** Task 50 (TextArea component), Task 46 (design tokens)
  - **Testing:** Editor renders, preview works, save works, version history shows
  - **Implementation Notes:** Create settings page/route. Textarea for editing custom prompt rules. Preview shows how rules will be applied. Save to backend/store. Version history shows previous versions with timestamps.

---

## Supermodule 16: Dashboard UI Updates - Recommendations Table & Navigation

**Owner:** Frontend Team (Matt)  
**Can Start:** Immediately  
**Parallel Work:** No - Sequential updates  
**Dependencies:** Tasks 191-196 (Alert system), Task 14 (AppLayout)  
**Priority:** High - UI matching updated design

### Module 16.1: Recommendations Table

- [x] **Task 215** **[Build]** Create RecommendationsTable component (`/src/manual/dashboard/RecommendationsTable.jsx`)
  - **Acceptance:** Table format with columns: Item, Status, Issue, Action. Checkboxes on each row. Sort by newest first (createdAt). Rows are clickable. Delete button on top toolbar. "Queue Job" button at bottom.
  - **Dependencies:** Task 191 (AlertBanner), Task 193 (useAlertStore)
  - **Testing:** Table renders, sorting works, checkboxes work, delete works, queue job works
  - **Implementation Notes:** Replace AlertBanner list with table. Use DataTable component. Status badges: Warning (orange), Critical (red), Optimize (blue). Default sort by createdAt descending.

- [x] **Task 216** **[Build]** Add job queue functionality to RecommendationsTable
  - **Acceptance:** "Queue Job" button queues selected recommendations. Shows plan breakdown in agent sidebar. Waits for user review before starting.
  - **Dependencies:** Task 215 (RecommendationsTable), Task 22 (useAgentStore)
  - **Testing:** Queue job shows plan, user can review, execution waits for approval
  - **Implementation Notes:** When queued, update useAgentStore with plan breakdown. Show in ChatSidebar. Add "Approve" and "Cancel" buttons.

### Module 16.2: Navigation Updates

- [x] **Task 217** **[Build]** Move top navigation tabs inside DashboardPage
  - **Acceptance:** Tabs (Main, Campaigns, Ad Fraud, Reports, Log) visible only on dashboard/overview page. Removed from TopBar.
  - **Dependencies:** Task 14 (AppLayout), Task 60 (DashboardPage)
  - **Testing:** Tabs visible on dashboard, hidden on other pages
  - **Implementation Notes:** Create TabNavigation component inside DashboardPage. Remove tabs from TopBar.

- [x] **Task 218** **[Build]** Move DateRangePicker closer to table
  - **Acceptance:** DateRangePicker positioned below filter pills, above CampaignTable. Not in top nav.
  - **Dependencies:** Task 197 (DateRangePicker), Task 60 (DashboardPage)
  - **Testing:** Date picker in correct position, works correctly
  - **Implementation Notes:** Move DateRangePicker from TopBar to DashboardPage, position between FilterPills and CampaignTable.

---

## Supermodule 17: Activity Logs Feature

**Owner:** Frontend Team (Matt)  
**Can Start:** Immediately  
**Parallel Work:** No - Sequential implementation  
**Dependencies:** Tasks 191-196 (Alert system), Task 22 (useAgentStore)  
**Priority:** High - New feature for transparency and trust

### Module 17.1: Logs Core Components

- [x] **Task 219** **[Build]** Create LogsPage component (`/src/manual/logs/LogsPage.jsx`)
  - **Acceptance:** Timeline view showing chronological list of all actions. Shows actor (Agent/User), timestamp, action summary. Filters by actor and action type. Expandable entries.
  - **Dependencies:** Task 60 (DashboardPage), Task 14 (AppLayout)
  - **Testing:** Page renders, timeline shows entries, filters work, expand/collapse works
  - **Implementation Notes:** Create new route `/logs`. Use timeline layout with cards for each entry. Show relative timestamps ("2 hours ago"). Add filters at top.

- [x] **Task 220** **[Build]** Create LogEntry component (`/src/manual/logs/LogEntry.jsx`)
  - **Acceptance:** Displays single log entry with actor avatar, timestamp, action summary, reasoning (for AI), before/after changes, action buttons.
  - **Dependencies:** Task 219 (LogsPage)
  - **Testing:** Entry renders correctly, shows all fields, expand/collapse works
  - **Implementation Notes:** Card-based design. Show 🤖 for agent, 👤 for user. Collapsible details section. Action buttons: View Subject, Undo (if undoable), Details.

- [x] **Task 221** **[Build]** Create LogFilters component (`/src/manual/logs/LogFilters.jsx`)
  - **Acceptance:** Filter by actor (All/Agent/User), action type, date range. Clear filters button.
  - **Dependencies:** Task 219 (LogsPage), Task 197 (DateRangePicker)
  - **Testing:** Filters work, date range works, clear resets all
  - **Implementation Notes:** Use FilterPills for actor/action type. Use DateRangePicker for dates. Store filter state in useFilterStore or local state.

### Module 17.2: Logs Data & API

- [x] **Task 222** **[Build]** Create useLogsStore (`/src/stores/useLogsStore.js`)
  - **Acceptance:** Zustand store for logs state. Fetch logs, filter logs, undo action. Persist dismissed/read logs.
  - **Dependencies:** Task 10 (Zustand setup)
  - **Testing:** Store works, fetch works, filters work, undo works
  - **Implementation Notes:** Similar to useAlertStore. Include fetchLogs, filterLogs, undoAction actions. Persist read/unread state.

- [x] **Task 223** **[Build]** Add logs API endpoints (`/src/api/logs.js`)
  - **Acceptance:** getLogs(), undoLogAction(logId), exportLogs(filters). Returns LogEntry[].
  - **Dependencies:** Task 8 (API client)
  - **Testing:** API calls work, endpoints return correct data
  - **Implementation Notes:** Create new API file. Define endpoints in endpoints.js. Add MSW handlers.

- [x] **Task 224** **[Build]** Add mock logs data (`/src/mocks/data.js`)
  - **Acceptance:** MOCK_LOGS array with 10+ realistic log entries. Mix of agent and user actions. Include reasoning, outcomes, undo data.
  - **Dependencies:** Task 223 (Logs API)
  - **Testing:** Mock data realistic, covers all action types
  - **Implementation Notes:** Create diverse set: AI paused campaign (with reasoning), user changed budget, AI optimized copy (with outcome), etc.

- [x] **Task 225** **[Build]** Add MSW handlers for logs (`/src/mocks/handlers.js`)
  - **Acceptance:** GET /api/logs returns filtered logs. POST /api/logs/undo reverts action. GET /api/logs/export returns CSV.
  - **Dependencies:** Task 224 (Mock data)
  - **Testing:** Handlers work, filtering works, undo works
  - **Implementation Notes:** Filter by account ID, actor, action type, date range. Undo handler updates campaign state.

### Module 17.3: Logs Advanced Features

- [ ] **Task 226** **[Build]** Implement undo functionality
  - **Acceptance:** Undo button on undoable entries. Confirmation modal. Reverts action and updates campaign state. Shows success toast.
  - **Dependencies:** Task 220 (LogEntry), Task 222 (useLogsStore), Task 223 (Logs API)
  - **Testing:** Undo works, confirmation shows, state updates, toast appears
  - **Implementation Notes:** Call undo API, update campaign store, add "undone" badge to log entry, show success message.

- [ ] **Task 227** **[Build]** Add outcome tracking display
  - **Acceptance:** Shows "Actual Outcome" section for entries with outcome data. Shows status badge (improved/neutral/worsened). Displays metrics comparison.
  - **Dependencies:** Task 220 (LogEntry)
  - **Testing:** Outcome displays correctly, badges show right color, metrics compare correctly
  - **Implementation Notes:** Add outcome section to LogEntry. Use Badge component for status. Show before/after metrics.

- [ ] **Task 228** **[Build]** Add export functionality
  - **Acceptance:** Export button exports filtered logs to CSV. Includes all fields. Properly formatted.
  - **Dependencies:** Task 221 (LogFilters), Task 223 (Logs API)
  - **Testing:** Export works, CSV format correct, includes filtered data only
  - **Implementation Notes:** Use csv-export library or manual CSV generation. Trigger download. Include current filters in filename.

- [ ] **Task 229** **[Build]** Add search functionality
  - **Acceptance:** Search input filters logs by text. Searches action summary, reasoning, subject name. Highlights matches.
  - **Dependencies:** Task 219 (LogsPage)
  - **Testing:** Search works, highlights matches, clears correctly
  - **Implementation Notes:** Add search input to LogFilters. Filter logs array by search term. Highlight matches in LogEntry.

### Module 17.4: Logs Integration

- [ ] **Task 230** **[Build]** Integrate logging into campaign actions
  - **Acceptance:** All campaign create/update/delete actions create log entries. Agent actions include reasoning. User actions show attribution.
  - **Dependencies:** Task 222 (useLogsStore), Task 60 (DashboardPage)
  - **Testing:** Actions create logs, reasoning included, attribution correct
  - **Implementation Notes:** Update campaign store actions to create logs. Update agent store to log actions with reasoning. Include user context.

- [x] **Task 231** **[Build]** Add logs route to navigation
  - **Acceptance:** "Log" tab in TabNavigation links to /logs. Route added to router. Page accessible.
  - **Dependencies:** Task 219 (LogsPage), Task 14 (AppLayout)
  - **Testing:** Route works, navigation works, page accessible
  - **Implementation Notes:** Add route constant. Add to TabNavigation. Add route to router config.

---

## Supermodule 19: UI Customization Features

**Owner:** Frontend Team (Matt)  
**Can Start:** After MVP completion (Week 2+)  
**Parallel Work:** Yes - Can work on different customization features simultaneously  
**Dependencies:** Tasks 60-110 (Core features complete), Tasks 191-204 (Priority 1 UI tasks)  
**Priority:** High - Critical for power users and agency workflows  
**Note:** This supermodule implements the UI Customization Architecture from the PRD. Features are prioritized by implementation phase.

### Module 19.1: Phase 1 - Foundation (Quick Wins)

#### Customizable Table Columns

- [ ] **Task 246** **[Build]** Enhance ColumnChooserModal with show/hide functionality
  - **Acceptance:** Modal shows all available columns with checkboxes. Can show/hide columns. Order persists.
  - **Dependencies:** Task 211 (ColumnChooserModal exists)
  - **Testing:** Columns can be shown/hidden, order persists, changes reflect in table
  - **Estimate:** 3 hours
  - **File:** `src/common/ColumnChooserModal.jsx`

- [ ] **Task 247** **[Build]** Add column visibility state to useUIStore
  - **Acceptance:** Store tracks visible columns per view. Persists to localStorage.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Visibility state persists, updates correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 248** **[Build]** Wire column visibility to CampaignTable
  - **Acceptance:** Table respects visible columns from store. Updates when visibility changes.
  - **Dependencies:** Task 247 (column visibility state), Task 62 (CampaignTable)
  - **Testing:** Table shows/hides columns correctly, updates dynamically
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

#### Saved Views

- [ ] **Task 249** **[Build]** Enhance SavedViewsDropdown with save functionality
  - **Acceptance:** Dropdown shows saved views. "Save current view" button opens modal. Can delete views.
  - **Dependencies:** Task 205 (SavedViewsDropdown exists)
  - **Testing:** Views save/load/delete correctly, modal works
  - **Estimate:** 3 hours
  - **File:** `src/common/SavedViewsDropdown.jsx`

- [ ] **Task 250** **[Build]** Create SaveViewModal component
  - **Acceptance:** Modal for saving current view. Includes name input, delete option for existing views.
  - **Dependencies:** Task 51 (Modal component)
  - **Testing:** Modal opens, saves view, deletes view
  - **Estimate:** 2 hours
  - **File:** `src/common/SaveViewModal.jsx`

- [ ] **Task 251** **[Build]** Update useUIStore with saved views implementation
  - **Acceptance:** Store includes `savedViews` array and `currentView`. Actions: `saveView(name, config)`, `loadView(name)`, `deleteView(name)`. Persists to localStorage.
  - **Dependencies:** Task 206 (saved views structure exists)
  - **Testing:** Views save/load/delete correctly, persistence works
  - **Estimate:** 3 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 252** **[Build]** Wire saved views to DashboardPage
  - **Acceptance:** Loading saved view applies filters, columns, sort. Saving captures current state.
  - **Dependencies:** Task 251 (saved views store), Task 60 (DashboardPage)
  - **Testing:** Views load correctly, save captures state
  - **Estimate:** 3 hours
  - **File:** `src/manual/dashboard/DashboardPage.jsx`

#### Dashboard Widget Rearrangement

- [ ] **Task 253** **[Build]** Install and configure react-grid-layout
  - **Acceptance:** react-grid-layout installed, basic grid works
  - **Dependencies:** Task 3 (dependencies installed)
  - **Testing:** Grid renders, can drag widgets
  - **Estimate:** 1 hour
  - **File:** `package.json`

- [ ] **Task 254** **[Build]** Create DashboardEditor component
  - **Acceptance:** Edit mode enables drag-and-drop. Shows "+ Add Widget" button. Save button persists layout.
  - **Dependencies:** Task 253 (react-grid-layout), Task 60 (DashboardPage)
  - **Testing:** Edit mode works, drag-and-drop works, save persists
  - **Estimate:** 4 hours
  - **File:** `src/manual/dashboard/DashboardEditor.jsx`

- [ ] **Task 255** **[Build]** Create WidgetLibrary component
  - **Acceptance:** Shows available widgets. Can add widget to dashboard.
  - **Dependencies:** Task 254 (DashboardEditor)
  - **Testing:** Widget library shows, can add widgets
  - **Estimate:** 2 hours
  - **File:** `src/manual/dashboard/WidgetLibrary.jsx`

- [ ] **Task 256** **[Build]** Add dashboard widget state to useUIStore
  - **Acceptance:** Store tracks dashboard widgets and positions. Persists to localStorage.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Widget state persists, updates correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 257** **[Build]** Create DashboardWidget component wrapper
  - **Acceptance:** Wrapper component for all widget types. Handles configuration modal.
  - **Dependencies:** Task 254 (DashboardEditor)
  - **Testing:** Widget wrapper renders, config modal works
  - **Estimate:** 3 hours
  - **File:** `src/common/DashboardWidget.jsx`

- [ ] **Task 258** **[Build]** Wire dashboard widgets to DashboardPage
  - **Acceptance:** Dashboard renders widgets from store. Edit mode enables rearrangement.
  - **Dependencies:** Task 256 (widget state), Task 254 (DashboardEditor), Task 60 (DashboardPage)
  - **Testing:** Widgets render, edit mode works, layout persists
  - **Estimate:** 3 hours
  - **File:** `src/manual/dashboard/DashboardPage.jsx`

### Module 19.2: Phase 2 - Power Features (Week 2-3)

#### Custom Metrics Builder

- [ ] **Task 259** **[Build]** Create CustomMetricBuilder component
  - **Acceptance:** Form for creating custom metrics. Includes name, formula editor, format selector, preview.
  - **Dependencies:** Task 50 (TextArea component), Task 46 (design tokens)
  - **Testing:** Form renders, formula editor works, preview calculates
  - **Estimate:** 4 hours
  - **File:** `src/manual/customization/CustomMetricBuilder.jsx`

- [ ] **Task 260** **[Build]** Create MetricFormulaEditor component
  - **Acceptance:** Code editor for writing formulas. Shows available fields. Syntax highlighting.
  - **Dependencies:** Task 259 (CustomMetricBuilder)
  - **Testing:** Editor works, fields shown, syntax highlighting works
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/MetricFormulaEditor.jsx`

- [ ] **Task 261** **[Build]** Create metric calculation engine
  - **Acceptance:** Safely evaluates formulas with data context. Handles errors gracefully.
  - **Dependencies:** Task 259 (CustomMetricBuilder)
  - **Testing:** Formulas calculate correctly, errors handled
  - **Estimate:** 4 hours
  - **File:** `src/utils/metricCalculator.js`

- [ ] **Task 262** **[Build]** Add custom metrics to useUIStore
  - **Acceptance:** Store tracks custom metrics. Actions: `createMetric`, `updateMetric`, `deleteMetric`. Persists to localStorage.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Metrics save/update/delete correctly, persistence works
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 263** **[Build]** Add custom metrics API endpoints
  - **Acceptance:** API functions: `getCustomMetrics()`, `createMetric()`, `updateMetric()`, `deleteMetric()`.
  - **Dependencies:** Task 26 (base client)
  - **Testing:** API calls work, endpoints return correct data
  - **Estimate:** 2 hours
  - **File:** `src/api/customization.js`

- [ ] **Task 264** **[Build]** Wire custom metrics to CampaignTable
  - **Acceptance:** Custom metrics appear as columns in table. Calculated values display correctly.
  - **Dependencies:** Task 262 (custom metrics store), Task 62 (CampaignTable)
  - **Testing:** Custom metrics show in table, calculations correct
  - **Estimate:** 3 hours
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

#### Template System

- [ ] **Task 265** **[Build]** Create TemplateLibrary component
  - **Acceptance:** Shows list of templates. Can create, edit, delete templates. Shows last used date.
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Library renders, CRUD operations work
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/TemplateLibrary.jsx`

- [ ] **Task 266** **[Build]** Create TemplateEditor component
  - **Acceptance:** Form for editing template. Includes name, description, campaign config, transform rules.
  - **Dependencies:** Task 265 (TemplateLibrary)
  - **Testing:** Editor works, saves template
  - **Estimate:** 4 hours
  - **File:** `src/manual/customization/TemplateEditor.jsx`

- [ ] **Task 267** **[Build]** Create CreateFromTemplate wizard
  - **Acceptance:** Wizard for creating campaign from template. Shows preview. Applies transformations.
  - **Dependencies:** Task 265 (TemplateLibrary)
  - **Testing:** Wizard works, transformations apply, campaign created
  - **Estimate:** 5 hours
  - **File:** `src/manual/customization/CreateFromTemplate.jsx`

- [ ] **Task 268** **[Build]** Add templates to useUIStore
  - **Acceptance:** Store tracks templates. Actions: `createTemplate`, `updateTemplate`, `deleteTemplate`, `useTemplate`.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Templates save/update/delete correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 269** **[Build]** Add templates API endpoints
  - **Acceptance:** API functions: `getTemplates()`, `createTemplate()`, `updateTemplate()`, `deleteTemplate()`.
  - **Dependencies:** Task 26 (base client)
  - **Testing:** API calls work, endpoints return correct data
  - **Estimate:** 2 hours
  - **File:** `src/api/customization.js`

- [ ] **Task 270** **[Build]** Implement transform rules engine
  - **Acceptance:** Applies transformations (text replace, budget multiply, etc.) to template.
  - **Dependencies:** Task 267 (CreateFromTemplate wizard)
  - **Testing:** Transformations apply correctly
  - **Estimate:** 4 hours
  - **File:** `src/utils/templateTransformer.js`

#### Workflow Automations

- [ ] **Task 271** **[Build]** Create WorkflowBuilder component
  - **Acceptance:** Visual workflow editor. Can add steps: filter, action, notify. Can save and schedule workflows.
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Editor renders, can add steps, save works
  - **Estimate:** 6 hours
  - **File:** `src/manual/customization/WorkflowBuilder.jsx`

- [ ] **Task 272** **[Build]** Create WorkflowStep component
  - **Acceptance:** Individual step component. Shows step type, configuration, can edit/delete.
  - **Dependencies:** Task 271 (WorkflowBuilder)
  - **Testing:** Step renders, edit/delete works
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/WorkflowStep.jsx`

- [ ] **Task 273** **[Build]** Create WorkflowTrigger component
  - **Acceptance:** Trigger configuration UI. Shows available events, conditions.
  - **Dependencies:** Task 271 (WorkflowBuilder)
  - **Testing:** Trigger config works, events selectable
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/WorkflowTrigger.jsx`

- [ ] **Task 274** **[Build]** Create WorkflowAction component
  - **Acceptance:** Action configuration UI. Shows available actions, parameters.
  - **Dependencies:** Task 271 (WorkflowBuilder)
  - **Testing:** Action config works, actions selectable
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/WorkflowAction.jsx`

- [ ] **Task 275** **[Build]** Add workflows to useUIStore
  - **Acceptance:** Store tracks workflows. Actions: `createWorkflow`, `updateWorkflow`, `deleteWorkflow`, `activateWorkflow`.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Workflows save/update/delete correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 276** **[Build]** Add workflows API endpoints
  - **Acceptance:** API functions: `getWorkflows()`, `createWorkflow()`, `updateWorkflow()`, `deleteWorkflow()`, `executeWorkflow()`.
  - **Dependencies:** Task 26 (base client)
  - **Testing:** API calls work, endpoints return correct data
  - **Estimate:** 3 hours
  - **File:** `src/api/customization.js`

- [ ] **Task 277** **[Build]** Implement workflow execution engine
  - **Acceptance:** Executes workflows when triggers fire. Handles conditions, actions, delays.
  - **Dependencies:** Task 275 (workflows store)
  - **Testing:** Workflows execute correctly, conditions work, actions execute
  - **Estimate:** 5 hours
  - **File:** `src/utils/workflowExecutor.js`

### Module 19.3: Phase 3 - Advanced Features (Month 2)

#### Command Palette

- [ ] **Task 278** **[Build]** Create CommandPalette component
  - **Acceptance:** Modal with search. Shows available commands. Keyboard navigation.
  - **Dependencies:** Task 51 (Modal component)
  - **Testing:** Palette opens with Cmd+K, search works, commands execute
  - **Estimate:** 4 hours
  - **File:** `src/common/CommandPalette.jsx`

- [ ] **Task 279** **[Build]** Create CommandRegistry
  - **Acceptance:** Registry of available commands. Includes command name, description, handler.
  - **Dependencies:** Task 278 (CommandPalette)
  - **Testing:** Commands register correctly, handlers execute
  - **Estimate:** 3 hours
  - **File:** `src/utils/commandRegistry.js`

- [ ] **Task 280** **[Build]** Implement command parsing
  - **Acceptance:** Parses command strings (e.g., "create campaign Summer Sale"). Extracts parameters.
  - **Dependencies:** Task 279 (CommandRegistry)
  - **Testing:** Commands parse correctly, parameters extracted
  - **Estimate:** 3 hours
  - **File:** `src/utils/commandParser.js`

- [ ] **Task 281** **[Build]** Wire command palette to app
  - **Acceptance:** Cmd+K opens palette globally. Commands execute correctly.
  - **Dependencies:** Task 278 (CommandPalette)
  - **Testing:** Palette opens globally, commands work
  - **Estimate:** 2 hours
  - **File:** `src/App.jsx`

#### AI Prompt Library

- [ ] **Task 282** **[Build]** Create PromptLibrary component
  - **Acceptance:** Shows list of saved prompts. Can create, edit, delete prompts.
  - **Dependencies:** Task 46 (design tokens)
  - **Testing:** Library renders, CRUD operations work
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/PromptLibrary.jsx`

- [ ] **Task 283** **[Build]** Create PromptEditor component
  - **Acceptance:** Form for editing prompt. Includes name, prompt text, variables, description.
  - **Dependencies:** Task 282 (PromptLibrary)
  - **Testing:** Editor works, saves prompt
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/PromptEditor.jsx`

- [ ] **Task 284** **[Build]** Create PromptExecutor component
  - **Acceptance:** Executes prompt with variable substitution. Shows filled prompt before execution.
  - **Dependencies:** Task 282 (PromptLibrary)
  - **Testing:** Executor works, variables substituted, prompt executes
  - **Estimate:** 3 hours
  - **File:** `src/manual/customization/PromptExecutor.jsx`

- [ ] **Task 285** **[Build]** Add saved prompts to useUIStore
  - **Acceptance:** Store tracks saved prompts. Actions: `createPrompt`, `updatePrompt`, `deletePrompt`, `executePrompt`.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Prompts save/update/delete correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 286** **[Build]** Wire prompt library to ChatSidebar
  - **Acceptance:** Prompts appear in chat sidebar. Can select and execute prompts.
  - **Dependencies:** Task 285 (saved prompts store), Task 83 (ChatSidebar)
  - **Testing:** Prompts show in sidebar, execution works
  - **Estimate:** 3 hours
  - **File:** `src/chat/ChatSidebar.jsx`

### Module 19.4: Custom Table Columns (Enhanced)

- [ ] **Task 287** **[Build]** Create CustomColumnBuilder component
  - **Acceptance:** Form for creating custom columns. Includes name, formula, format, decimals.
  - **Dependencies:** Task 211 (ColumnChooserModal)
  - **Testing:** Builder works, saves column
  - **Estimate:** 3 hours
  - **File:** `src/common/CustomColumnBuilder.jsx`

- [ ] **Task 288** **[Build]** Add custom columns to useUIStore
  - **Acceptance:** Store tracks custom columns. Actions: `createColumn`, `updateColumn`, `deleteColumn`.
  - **Dependencies:** Task 23 (useUIStore exists)
  - **Testing:** Columns save/update/delete correctly
  - **Estimate:** 2 hours
  - **File:** `src/stores/useUIStore.js`

- [ ] **Task 289** **[Build]** Wire custom columns to CampaignTable
  - **Acceptance:** Custom columns appear in table. Calculated values display correctly.
  - **Dependencies:** Task 288 (custom columns store), Task 62 (CampaignTable)
  - **Testing:** Custom columns show in table, calculations correct
  - **Estimate:** 3 hours
  - **File:** `src/manual/dashboard/CampaignTable.jsx`

### Module 19.5: Backend Integration & Sync

- [ ] **Task 290** **[Build]** Create preferences API endpoints
  - **Acceptance:** API functions: `getPreferences()`, `updatePreferences()`, `syncPreferences()`.
  - **Dependencies:** Task 26 (base client)
  - **Testing:** API calls work, endpoints return correct data
  - **Estimate:** 3 hours
  - **File:** `src/api/preferences.js`

- [ ] **Task 291** **[Build]** Implement preferences sync logic
  - **Acceptance:** Syncs preferences between localStorage and backend. Handles conflicts.
  - **Dependencies:** Task 290 (preferences API)
  - **Testing:** Sync works, conflicts resolved correctly
  - **Estimate:** 4 hours
  - **File:** `src/utils/preferencesSync.js`

- [ ] **Task 292** **[Build]** Add MSW handlers for customization endpoints
  - **Acceptance:** Mock handlers for all customization endpoints. Returns realistic data.
  - **Dependencies:** Task 34 (MSW setup)
  - **Testing:** Handlers work, return correct data
  - **Estimate:** 3 hours
  - **File:** `src/mocks/handlers.js`

---

## References

- **PRD:** `/docs/foundation/prd_dashboard_agent.md`
- **Project Overview:** `/docs/foundation/project_overview_dashboard_agent.md`
- **Architecture:** `/docs/foundation/architecture.md` (if exists)
- **Regression Manifest:** `/docs/foundation/00_master_regression_manifest.md` (if exists)
- **UI Redesign Spec:** `/docs/foundation/ui_redesign_spec.md` (NEW)

---

## Notes

- Tasks marked with `[Plan]`, `[Build]`, `[Debug]`, `[Validate]` indicate phase
- Dependencies should be checked before starting each task
- Testing expectations should be met before marking task complete
- Daily standups at 9 AM to track progress
- Escalate blockers immediately (don't wait >1 hour)
- **UI Redesign Note:** Agent functionality remains unchanged - only UI updates

---

**Document Version:** 1.3  
**Last Updated:** November 2024  
**Status:** Ready for Execution  
**Next Phase:** Complete MVP (Tasks 1-150), then begin UI Redesign (Tasks 151-190), then Priority 1-3 UI Tasks (Tasks 191-214), then Dashboard UI Updates (Tasks 215-218), then Activity Logs Feature (Tasks 219-231), then Performance Optimizations (Tasks 232-245), then Campaign Builder Wizard (Tasks 246-290), then UI Polish & Error Handling (Tasks 291-305) ✅ IN PROGRESS

---

## Supermodule 18: Performance Optimizations

**Owner:** Frontend Team (Matt)  
**Can Start:** Immediately  
**Parallel Work:** Yes - Can work in parallel with other features  
**Dependencies:** Tasks 60-110 (Core features complete)  
**Priority:** Critical - Required for scalability (1000+ campaigns)

### Module 18.1: Critical Performance Fixes

- [x] **Task 232** **[Build]** Implement server-side pagination for campaigns
  - **Acceptance:** Campaigns API supports pagination (page, limit, cursor). CampaignTable uses paginated API. Loads 50 items at a time.
  - **Dependencies:** Task 60 (CampaignTable), Task 8 (API client)
  - **Testing:** Test with 1000+ campaigns, verify pagination works, verify performance
  - **Implementation Notes:** Update `campaignAPI.getAll()` to accept pagination params. Update CampaignTable to use paginated API. Add "Load More" button or infinite scroll.

- [x] **Task 233** **[Build]** Implement virtual scrolling for CampaignTable
  - **Acceptance:** Uses `@tanstack/react-virtual` or similar. Only renders visible rows. Smooth scrolling with 1000+ campaigns.
  - **Dependencies:** Task 232 (Server-side pagination), Task 48 (DataTable)
  - **Testing:** Test with 1000+ campaigns, verify smooth scrolling, verify DOM node count
  - **Implementation Notes:** Install `@tanstack/react-virtual`. Wrap DataTable rows with virtual scrolling. Calculate row heights.

- [x] **Task 234** **[Build]** Add request debouncing for filters
  - **Acceptance:** Filter changes debounced 200ms. Search input debounced 300ms. No API spam on rapid changes.
  - **Dependencies:** Task 221 (LogFilters), Task 60 (DashboardPage)
  - **Testing:** Rapid filter changes, verify debouncing works, verify API call count
  - **Implementation Notes:** Create `useDebounce` hook. Apply to filter state changes. Apply to search input.

- [ ] **Task 235** **[Build]** Implement server-side filtering for logs
  - **Acceptance:** Logs API supports filter params. Filtering done server-side for >500 items. Client-side for <500 items.
  - **Dependencies:** Task 223 (Logs API), Task 219 (LogsPage)
  - **Testing:** Test with 1000+ logs, verify server-side filtering, verify performance
  - **Implementation Notes:** Update `logsAPI.getAll()` to accept filter params. Update LogsPage to use server-side filtering when needed.

### Module 18.2: High Priority Optimizations

- [x] **Task 236** **[Build]** Add React.memo to expensive components
  - **Acceptance:** CampaignTable, LogEntry, RecommendationsTable, MetricsOverview memoized. Re-renders minimized.
  - **Dependencies:** Tasks 48-58 (All components)
  - **Testing:** Verify re-renders reduced, verify performance improved
  - **Implementation Notes:** Wrap components with `React.memo`. Add proper prop comparison functions where needed.

- [x] **Task 237** **[Build]** Implement request deduplication
  - **Acceptance:** Duplicate API calls prevented. In-flight requests cached. Request keys used to identify duplicates.
  - **Dependencies:** Task 8 (API client)
  - **Testing:** Trigger duplicate requests, verify deduplication works, verify API call count
  - **Implementation Notes:** Create request cache in API client. Track in-flight requests. Return same promise for duplicate requests.

- [x] **Task 238** **[Build]** Cache account ID (don't read localStorage every time)
  - **Acceptance:** Account ID cached in memory. Only reads localStorage on mount or account change. No blocking reads.
  - **Dependencies:** Task 8 (API client), Task 14 (AppLayout)
  - **Testing:** Verify localStorage reads reduced, verify performance improved
  - **Implementation Notes:** Cache account ID in module-level variable. Update cache on account change. Use cache in `getCurrentAccountId()`.

- [x] **Task 239** **[Build]** Implement code splitting for routes
  - **Acceptance:** Routes lazy-loaded with `React.lazy()`. Initial bundle size reduced. Faster initial load.
  - **Dependencies:** Task 13 (All routes)
  - **Testing:** Verify bundle size reduced, verify lazy loading works, verify initial load faster
  - **Implementation Notes:** Convert route imports to `React.lazy()`. Add Suspense boundaries. Test loading states.

### Module 18.3: Additional Optimizations

- [ ] **Task 240** **[Build]** Optimize filter operations (use Web Workers if needed)
  - **Acceptance:** Complex filters run efficiently. No blocking main thread. Filter response < 50ms for 5K items.
  - **Dependencies:** Task 234 (Debouncing), Task 235 (Server-side filtering)
  - **Testing:** Test filter performance with 5K items, verify no blocking, verify response time
  - **Implementation Notes:** Consider Web Workers for heavy filtering. Or optimize filter algorithms. Use server-side filtering when possible.

- [x] **Task 241** **[Build]** Add request batching for account switches
  - **Acceptance:** Account switch triggers batched refetch. Multiple API calls batched into single request or parallel requests.
  - **Dependencies:** Task 14 (AppLayout), Task 8 (API client)
  - **Testing:** Switch accounts, verify batching works, verify performance improved
  - **Implementation Notes:** Batch campaigns and alerts fetch. Use Promise.all for parallel requests. Optimize account switch flow.

- [ ] **Task 242** **[Build]** Implement incremental metrics updates
  - **Acceptance:** Metrics update incrementally. No full recalculation on every campaign change. Performance improved.
  - **Dependencies:** Task 60 (DashboardPage), Task 48 (MetricsOverview)
  - **Testing:** Verify incremental updates work, verify performance improved, verify accuracy
  - **Implementation Notes:** Update metrics incrementally when campaigns change. Only recalculate affected metrics.

- [ ] **Task 243** **[Build]** Add performance monitoring
  - **Acceptance:** Web Vitals tracked. API response times tracked. Memory usage tracked. Performance dashboard or logs.
  - **Dependencies:** All performance tasks
  - **Testing:** Verify monitoring works, verify metrics collected, verify dashboard/logs show data
  - **Implementation Notes:** Add Web Vitals library. Track API response times. Track memory usage. Log or display metrics.

### Module 18.4: Testing & Validation

- [ ] **Task 244** **[Validate]** Load testing with large datasets
  - **Acceptance:** Tested with 100, 500, 1000, 5000 campaigns. Performance metrics measured. All targets met.
  - **Dependencies:** Tasks 232-243 (All performance optimizations)
  - **Testing:** Load test with various dataset sizes, measure performance, verify targets met
  - **Implementation Notes:** Create test datasets. Measure render time, memory usage, API calls. Document results.

- [ ] **Task 245** **[Validate]** Performance audit and optimization review
  - **Acceptance:** Performance audit completed. All critical issues resolved. Performance targets met. Documentation updated.
  - **Dependencies:** Task 244 (Load testing)
  - **Testing:** Complete performance audit, verify all targets met, update documentation
  - **Implementation Notes:** Run Lighthouse audit. Check Web Vitals. Review performance evaluation document. Update with results.

---

## References

