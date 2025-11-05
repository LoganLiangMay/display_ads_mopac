# Epic Details

## Epic 1: Mock Data & Infrastructure

**Goal:** Generate and load ~1000 realistic mock headlines with proper distribution to support demo; establish data loading mechanism so backend can serve headlines quickly.

### Story 1.1: Generate Mock Data

**As a** backend engineer,
**I want** to generate ~1000 mock headlines with realistic metrics,
**so that** the demo has sufficient data to identify diverse low performers and suggest replacements.

**Acceptance Criteria:**

1. Generated dataset includes ~1000 headlines across 4-5 categories (e.g., CTA, Offer, Urgency, Social Proof, Value)
2. Each headline has: id, text, impressions, impression_opportunities, efficiency_metric, category
3. Efficiency distribution: 20% < 60% (low), 50% 60-79% (medium), 20% > 80% (high)
4. Impressions range 50-5000; impression_opportunities calculated as impressions × 1.2-2.5
5. No duplicate headlines
6. Data is saved as JSON file or in-memory accessible to backend

### Story 1.2: Validate and Load Mock Data

**As a** backend engineer,
**I want** to validate the generated data and establish a data loading mechanism,
**so that** the backend can reliably serve headlines without data corruption.

**Acceptance Criteria:**

1. Validation script confirms: all 1000 records present, all required fields populated, distribution correct
2. Backend can load data on startup with < 100ms latency
3. GET /api/headlines returns data without errors
4. Data file is versioned (can iterate on data if needed)

---

## Epic 2: Backend API Setup

**Goal:** Build Express API with 4 endpoints supporting headline optimization (retrieve low performers, generate suggestions/variants, enable brainstorm conversation).

### Story 2.1: Scaffold Backend & Environment

**As a** backend engineer,
**I want** to scaffold the Express.js project with proper environment configuration,
**so that** the API is ready for endpoint implementation.

**Acceptance Criteria:**

1. Express server starts without errors on `http://localhost:3001`
2. OpenAI API key is loaded from `.env` and validated on startup
3. Error handler middleware is in place for all endpoints
4. Logging is configured (console for MVP)
5. Server responds to health check request (GET /health returns 200)

### Story 2.2: Implement GET /api/headlines Endpoint

**As a** frontend,
**I want** to retrieve low-performing headlines,
**so that** I can display them in the results table.

**Acceptance Criteria:**

1. GET /api/headlines?filter=low_performers returns filtered data
2. Response includes headlines with efficiency < 60%, sorted by efficiency ascending
3. Response format: `{ headlines: [...], count: N }`
4. Returns < 100ms latency
5. Handles invalid filter parameter with 400 error

### Story 2.3: Implement POST /api/suggestions Endpoint

**As a** frontend (Path A),
**I want** to generate a single replacement headline,
**so that** users can quickly accept an AI suggestion.

**Acceptance Criteria:**

1. POST /api/suggestions accepts: original_headline, category, context (optional)
2. Calls OpenAI API to generate contextually relevant replacement
3. Response: `{ suggestion: "New Headline" }`
4. Latency < 5s
5. Handles OpenAI API errors with 500 response and user-friendly error message

### Story 2.4: Implement POST /api/variants Endpoint

**As a** frontend (Path C),
**I want** to generate 5 alternative headlines,
**so that** users can explore different options if they don't like the first suggestion.

**Acceptance Criteria:**

1. POST /api/variants accepts: original_headline, variants_count (default 5)
2. Calls OpenAI API to generate 5 distinct alternatives
3. Response: `{ variants: ["Option 1", "Option 2", ...] }`
4. All variants are semantically related to original but distinct from each other
5. Latency < 5s

### Story 2.5: Implement POST /api/brainstorm Endpoint (Streaming)

**As a** frontend (Path D),
**I want** to engage in multi-turn conversational brainstorming,
**so that** users can iteratively refine headline ideas via dialogue.

**Acceptance Criteria:**

1. POST /api/brainstorm accepts: conversation_history (array of messages), user_message (string)
2. Streams responses from OpenAI API using Server-Sent Events (SSE) or chunked encoding
3. Stream begins within 2s; total response < 5s
4. Response includes: streamed content chunks + final JSON with suggestions array
5. Handles conversation context (multi-turn) correctly
6. See `docs/architecture/brainstorm-endpoint.md` for detailed streaming spec

---

## Epic 3: Frontend Components & UI

**Goal:** Build all React components needed for the 4-step user flow: low-performer table, replacement panel, modals, and brainstorm chat.

### Story 3.1: Setup React Project & State Management

**As a** frontend engineer,
**I want** to scaffold the React project with TypeScript and basic state management,
**so that** component development can begin.

**Acceptance Criteria:**

1. React 18+ project created (Vite recommended)
2. TypeScript configured
3. React Context or hooks-based state management established for tool state
4. Basic folder structure: components/, hooks/, types/, api/
5. App runs without errors: `npm run dev` → http://localhost:3173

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

### Story 3.4: Build Confirmation Modal Component

**As a** user,
**I want** to see confirmation when I apply or test a headline,
**so that** I know the action succeeded.

**Acceptance Criteria:**

1. Modal displays on Apply or Create Tests click
2. Shows success message: "Applied 'New Headline'" or "Test created for 'New Headline'"
3. Continue button closes modal and returns to replacement panel
4. Modal is dismissable (escape key, close button)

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
7. See `docs/architecture/brainstorm-component.md` for UI spec

---

## Epic 4: Flow Logic & State Management

**Goal:** Wire all components together into a seamless 4-step flow with proper state tracking and navigation.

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

---

## Epic 5: LLM Integration & Prompt Engineering

**Goal:** Integrate OpenAI API and develop prompts that generate high-quality, contextually relevant headline suggestions across all paths (A/C/D).

### Story 5.1: Set Up OpenAI API Client

**As a** backend,
**I want** to have a configured OpenAI client,
**so that** I can call the API from endpoints.

**Acceptance Criteria:**

1. OpenAI API key loaded from .env on startup
2. API key validated (not empty, correctly formatted)
3. Client configured to use GPT-4o (or specified model)
4. Error handling for invalid key
5. Can make test request and receive response

### Story 5.2: Develop & Test Suggestion Prompt (Path A)

**As a** backend,
**I want** a prompt that generates contextually relevant replacement headlines,
**so that** users trust the AI suggestions.

**Acceptance Criteria:**

1. Prompt accepts: original headline, category, context
2. Generates 1 headline that is:
   - Semantically related to original (same ad intent)
   - Concise (max 30 chars for Google Ads format)
   - Compelling and distinct from original
3. Tested with 10+ sample headlines; quality acceptable for demo
4. Response latency < 5s

### Story 5.3: Develop & Test Variants Prompt (Path C)

**As a** backend,
**I want** a prompt that generates 5 diverse alternative headlines,
**so that** users have multiple options to choose from.

**Acceptance Criteria:**

1. Prompt accepts: original headline
2. Generates 5 headlines that are:
   - All distinct from each other
   - Semantically related to original
   - Concise (max 30 chars)
   - Diverse in approach (e.g., different tones, angles)
3. Tested with 10+ samples; no duplicates, good variety
4. Response latency < 5s

### Story 5.4: Develop & Test Brainstorm Prompt (Path D)

**As a** backend,
**I want** a system prompt that enables conversational brainstorming,
**so that** users can iteratively refine headline ideas.

**Acceptance Criteria:**

1. System prompt defines conversational AI as "headline brainstorm expert"
2. Generates 3-5 suggestions per user turn
3. Handles refinement requests ("Make shorter", "More casual", "Add urgency")
4. Maintains conversation context across turns
5. Tested with 5+ conversation flows; feels natural and responsive
6. Streaming works smoothly (text appears incrementally)

---

## Epic 6: Brainstorm (Path D) Feature

**Goal:** Fully implement the conversational brainstorm flow with streaming responses, multi-turn support, and seamless UI integration.

### Story 6.1: Implement Backend Streaming Endpoint

**As a** frontend (Path D),
**I want** to receive headline suggestions as a stream,
**so that** the conversation feels responsive and live.

**Acceptance Criteria:**

1. POST /api/brainstorm endpoint accepts conversation_history + user_message
2. Streams OpenAI response using Server-Sent Events (SSE) or chunked transfer encoding
3. Streaming begins within 2s
4. Client can parse streamed chunks and display incrementally
5. Final response includes JSON with suggestions array extracted
6. Handles errors during streaming gracefully

### Story 6.2: Implement Frontend Chat UI

**As a** user,
**I want** to see a chat interface where I can brainstorm with AI,
**so that** I can explore custom headline ideas.

**Acceptance Criteria:**

1. Chat modal displays conversation history (user/AI messages)
2. User input field and Send button
3. AI responses stream in (text appears incrementally, not all at once)
4. Loading state ("AI is thinking...") shown while awaiting response
5. Suggestions list appears below chat with selectable options
6. Done/Close button returns to replacement panel

### Story 6.3: Integrate Brainstorm with Replacement Flow

**As a** user,
**I want** suggestions from brainstorm to work like suggestions from Paths A/C,
**so that** I can apply or test brainstormed headlines.

**Acceptance Criteria:**

1. Each brainstorm suggestion has Apply and Create Tests buttons
2. Clicking buttons triggers same confirmation modal as Paths A/B
3. After confirmation, user returns to replacement panel (ready for next headline)
4. Brainstorm suggestions can be applied/tested multiple times if refined

---
