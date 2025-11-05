# Marin Software - Architecture Handoff
## Ad Copy Optimization Tool

**Handed Off:** 2025-11-04
**Status:** Ready for Technical Architecture Design
**Launch Date:** 2025-11-05 (YOLO Mode)

---

## 🎯 Your Mission

Create a comprehensive Technical Architecture document that will guide engineering through implementation. Focus on clarity and completeness—this is the blueprint for a 12-20 hour sprint.

---

## 📚 Required Reading (in order)

1. **Start:** `docs/prd/index.md` (Navigation overview)
2. **Foundation:** `docs/prd/goals-and-background-context.md` (Problem & solution)
3. **Requirements:** `docs/prd/requirements.md` (FR/NFR constraints)
4. **Tech Context:** `docs/prd/technical-assumptions.md` (Tech stack, architecture decisions)
5. **User Journey:** `docs/prd/user-interface-design-goals.md` (4-step flow, screens)
6. **Implementation:** `docs/prd/epic-details.md` (All 19 user stories with technical requirements embedded)
7. **Reference:** UX deliverables (wireframes, UX spec, design checklist) when available

---

## 📋 Deliverables

### 1. System Architecture Diagram
Create a high-level architecture diagram showing:

```
┌─────────────────────────────────────────────────┐
│                  Agentic Framework              │
│         ("Optimize my ads" button click)        │
└────────────────────┬────────────────────────────┘
                     │
        ┌────────────▼────────────┐
        │   Marin Optimization    │
        │    Tool (React + TS)    │
        │                         │
        │  • Step 2: Table        │
        │  • Step 3: Replacement  │
        │  • Step 4: Confirmation │
        │  • Path D: Chat         │
        └────────────┬────────────┘
                     │ REST API
        ┌────────────▼─────────────┐
        │   Express Backend        │
        │   (Node.js + TS)         │
        │                          │
        │ • GET /api/headlines     │
        │ • POST /api/suggestions  │
        │ • POST /api/variants     │
        │ • POST /api/brainstorm   │
        └────────────┬─────────────┘
                     │
        ┌────────────┴─────────────┐
        │                          │
   ┌────▼─────┐          ┌────────▼────┐
   │ Mock Data │          │ OpenAI API  │
   │(~1000     │          │ (GPT-4o)    │
   │headlines) │          └─────────────┘
   └──────────┘
```

Key points:
- Frontend communicates with backend via REST API
- Backend handles all OpenAI calls
- No real Google Ads API integration (mocked confirmations)
- Mock data in-memory or static file
- Streaming responses (SSE or chunked) for Path D

### 2. Component Hierarchy & Data Flow

**Frontend Component Structure:**
```
<App>
  ├── <ToolContext> (state management)
  │   ├── currentStep (2, 3, or 4)
  │   ├── allHeadlines (loaded from API)
  │   ├── selectedHeadlines (multi-select state)
  │   ├── suggestions (Map of headline → suggestion)
  │   ├── variants (Map of headline → variants[])
  │   └── confirmationData (for modals)
  │
  ├── <Step2_LowPerformers>
  │   ├── <HeadlineTable>
  │   │   ├── Multi-select checkboxes
  │   │   └── Sorted data
  │   └── <NextButton> (enabled when selections)
  │
  ├── <Step3_ReplaceHeadlines>
  │   ├── <LeftPanel> (selected losers)
  │   ├── <RightPanel>
  │   │   └── <ReplacementSuggestion> (for each loser)
  │   │       ├── Original | Suggested
  │   │       ├── <ApplyButton> (Path A)
  │   │       ├── <CreateTestsButton> (Path B)
  │   │       ├── <GenerateVariantsButton> (Path C)
  │   │       ├── <BrainstormButton> (Path D)
  │   │       └── {<VariantsList>} (conditional Path C)
  │   │           └── <VariantOption> (per variant)
  │   └── {<ConversationalChat>} (conditional Path D)
  │       ├── Chat history
  │       ├── User input + Send
  │       └── Suggestions list
  │
  └── <ConfirmationModal> (conditional)
      ├── Success message
      └── Continue button
```

**Data Flow:**
1. On Step 2 mount → Fetch `GET /api/headlines?filter=low_performers`
2. User selects → Update `selectedHeadlines` in context
3. On Step 3 mount → Fetch `POST /api/suggestions` for each selected (parallel)
4. User clicks action → Update state (no API call for Apply/Create Tests)
5. Path C click → Fetch `POST /api/variants`
6. Path D click → Open modal, fetch `POST /api/brainstorm` with streaming
7. Confirmation → Show modal, return to Step 3

### 3. API Endpoint Specifications

**Full contract for all 4 endpoints:**

#### GET /api/headlines?filter=low_performers
```
Request:
  Query: filter=low_performers (required)

Response (200):
  {
    "headlines": [
      {
        "id": "h_001",
        "text": "Save 50% Now",
        "impressions": 1200,
        "impression_opportunities": 2000,
        "efficiency_metric": 45,
        "category": "CTA"
      },
      ... (all headlines with efficiency < 60%)
    ],
    "count": 198
  }

Error (400):
  {
    "error": "Invalid filter parameter"
  }

Latency: < 100ms
```

#### POST /api/suggestions
```
Request:
  {
    "original_headline": "Save 50% Now",
    "category": "CTA",
    "context": "E-commerce flash sale (optional)"
  }

Response (200):
  {
    "suggestion": "Limited Time: 50% Off Today"
  }

Error (500):
  {
    "error": "Failed to generate suggestion"
  }

Latency: < 5s
```

#### POST /api/variants
```
Request:
  {
    "original_headline": "Save 50% Now",
    "variants_count": 5
  }

Response (200):
  {
    "variants": [
      "Save Half Now",
      "50% Discount Today",
      "Half-Price Flash Sale",
      "Get 50% Off",
      "Save Big: 50% Off"
    ]
  }

Error (500):
  {
    "error": "Failed to generate variants"
  }

Latency: < 5s
```

#### POST /api/brainstorm (Streaming)
```
Request:
  {
    "conversation_history": [
      { "role": "user", "content": "..." },
      { "role": "assistant", "content": "..." }
    ],
    "user_message": "Give me 3 more options focusing on urgency"
  }

Response (200 - Server-Sent Events):
  data: {"content": "Here"}
  data: {"content": " are"}
  data: {"content": " 3"}
  ...
  data: {"final": true, "suggestions": ["...", "...", "..."], "follow_up_prompt": "..."}

Streaming:
  - Begins within 2s
  - Total response < 5s
  - Client parses SSE chunks in real-time

Error (500):
  {
    "error": "Failed to generate brainstorm suggestions"
  }
```

### 4. State Management Strategy

**React Context approach (recommended for YOLO MVP):**

```typescript
interface ToolState {
  currentStep: 2 | 3 | 4;
  allHeadlines: Headline[];
  selectedHeadlineIds: Set<string>;
  suggestions: Map<string, string>; // headline ID → suggestion
  variants: Map<string, string[]>; // headline ID → variants
  loading: {
    headlines: boolean;
    suggestions: Map<string, boolean>; // per headline
    variants: Map<string, boolean>; // per headline
    brainstorm: boolean;
  };
  errors: {
    headlines?: string;
    suggestions?: Map<string, string>; // per headline
    variants?: Map<string, string>; // per headline
    brainstorm?: string;
  };
  confirmationData?: {
    type: 'apply' | 'create_tests';
    headline: string;
  };
}

const ToolContext = React.createContext<{
  state: ToolState;
  dispatch: React.Dispatch<ToolAction>;
}>(null!);
```

**No persistence required** (YOLO mode, all in-memory)

### 5. OpenAI Integration

**Model Selection:**
- Model: GPT-4o (faster + cheaper than GPT-4, better than 3.5-turbo)
- Temperature: 0.7 (suggestions), 0.8 (variants, brainstorm)
- Max tokens: 50 (suggestions), 200 (variants), 400 (brainstorm)

**Prompts (reference, will be refined):**

**Suggestion Prompt (Path A):**
```
You are a Google Ads headline expert. Generate a single replacement headline.

Original: "{original}"
Category: {category}
Context: {context}

Requirements:
- Semantically related to original
- Max 30 characters
- Compelling, action-oriented
- Different from original

ONLY output the headline, no explanation.
```

**Variants Prompt (Path C):**
```
Generate 5 distinct alternative headlines for this Google Ads copy.

Original: "{original}"

Requirements:
- All distinct from each other
- Max 30 chars each
- Semantically related to original
- Diverse approaches (different tones/angles)

Output as JSON array: ["Option 1", "Option 2", ...]
```

**Brainstorm Prompt (Path D):**
```
You are a Google Ads headline brainstorm expert. Help users generate compelling headlines.

Guidelines:
- Generate 3-5 suggestions per user turn
- Keep suggestions concise (max 30 chars)
- Be conversational and encouraging
- Handle refinement requests ("shorter", "more casual", "urgent")
- Maintain conversation context across turns

User's latest request: "{user_message}"
```

### 6. Mock Data Schema & Generation

**Data Schema:**
```typescript
interface Headline {
  id: string; // "h_0001", "h_0002", etc.
  text: string; // Headline text
  impressions: number; // 50-5000
  impression_opportunities: number; // impressions * 1.2-2.5
  efficiency_metric: number; // 0-100 (%)
  category: string; // "CTA", "Offer", "Urgency", "Social Proof", "Value"
}
```

**Distribution:**
- Total: ~1000 headlines
- Low performers (< 60%): ~200 (20%)
- Medium (60-79%): ~500 (50%)
- High (> 80%): ~300 (30%)
- Categories: Balanced across 4-5 categories

**Generation Method:**
- Node.js script (TypeScript optional)
- Save as JSON file (`mock-headlines.json`) or hardcode in backend
- Load on startup (< 100ms latency)

**Example:**
```json
[
  {
    "id": "h_0001",
    "text": "Save 50% Now",
    "impressions": 1200,
    "impression_opportunities": 2000,
    "efficiency_metric": 60,
    "category": "Offer"
  },
  ...
]
```

### 7. Error Handling & Recovery

**Backend Error Handling Pattern:**
```typescript
// Validate input
if (!request.original_headline) {
  return res.status(400).json({ error: "original_headline required" });
}

// Call OpenAI with timeout
try {
  const response = await openai.createChatCompletion(
    { ... },
    { timeout: 10000 } // 10s timeout
  );
} catch (error) {
  if (error.response?.status === 401) {
    return res.status(401).json({ error: "OpenAI API key invalid" });
  }
  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({ error: "Service unavailable" });
  }
  return res.status(500).json({ error: "Failed to generate suggestion" });
}

// Log everything
console.log(`[${timestamp}] POST /api/suggestions - ${latency}ms - ${status}`);
```

**Frontend Error Handling:**
- Show error message in UI: "Failed to generate suggestion. Retry?"
- Retry button re-fetches from API
- Don't break the flow (user can still proceed)

### 8. Testing Strategy (YOLO Mode)

**No automated tests.** Manual testing only:

```
Manual Test Checklist:

Backend:
  [ ] GET /api/headlines returns 200 headlines (efficiency < 60%)
  [ ] POST /api/suggestions generates contextual headline < 5s
  [ ] POST /api/variants generates 5 distinct alternatives < 5s
  [ ] POST /api/brainstorm streams responses, allows multi-turn
  [ ] All endpoints handle errors gracefully

Frontend:
  [ ] Step 2: Table loads, multi-select works
  [ ] Step 3: Suggestions load for each headline
  [ ] Path A: Apply triggers confirmation modal
  [ ] Path B: Create Tests shows different modal
  [ ] Path C: Generate Variants shows 5 options
  [ ] Path D: Brainstorm opens chat, user can type, AI responds
  [ ] Navigation: Back/Next/Done buttons work
  [ ] No console errors

Full Flow:
  [ ] Load tool → See table → Multi-select → Proceed to replacements
  [ ] Test all 4 paths (A/B/C/D)
  [ ] Confirmation modals work correctly
  [ ] Can apply/test multiple headlines in sequence
```

### 9. Deployment & Environment

**For MVP Demo (local):**
- Frontend: `npm run dev` (Vite) → `http://localhost:3173`
- Backend: `npm run dev` (ts-node) → `http://localhost:3001`
- Both serve locally, communicate via localhost

**Environment Variables (.env):**
```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o
BACKEND_PORT=3001
FRONTEND_PORT=3173
NODE_ENV=development
```

**No real deployment required** (local demo only; deployment TBD post-launch)

---

## 🎯 Key Constraints & Decisions

| Constraint | Decision | Rationale |
|-----------|----------|-----------|
| **Time** | 12-20 hours | YOLO sprint, no margin |
| **Testing** | Manual only | No time for unit tests |
| **APIs** | Mock confirmations | No real Google Ads integration needed for demo |
| **Data** | In-memory or JSON | No database required |
| **Streaming** | SSE or chunked | Path D requires live feel |
| **State** | React Context | Simple, no Redux overhead |
| **Errors** | Graceful with messaging | Don't break the flow |
| **Mobile** | Not supported | Desktop-first only |
| **Auth** | None | Single-user demo |

---

## 💭 Architecture Questions to Consider

1. **API Response Caching:** Should we cache suggestions for identical headlines? (Saves API costs)
2. **Streaming Implementation:** SSE vs. chunked transfer encoding? (Both work, SSE slightly cleaner)
3. **Error Retry Logic:** Auto-retry or manual? (Manual "Retry" button is simpler for YOLO)
4. **Brainstorm State:** How many conversation turns to keep? (All turns, for full context)
5. **Component Splitting:** How granular should components be? (Functional enough for one engineer to build)

---

## 📞 Handoff Instructions

1. **Read the PRD** — Especially `technical-assumptions.md` and `epic-details.md`
2. **Create architecture diagram** — System overview with frontend/backend/OpenAI
3. **Document component hierarchy** — React component tree with data flow
4. **Specify all API endpoints** — Full request/response contracts
5. **Define state management** — React Context structure
6. **Detail OpenAI integration** — Model, prompts, streaming
7. **Specify mock data** — Schema, distribution, generation
8. **Document error handling** — Backend patterns, frontend recovery
9. **Create deployment guide** — Local development setup
10. **Hand off to Engineering** — They'll implement based on your architecture

---

## 📋 Architecture Deliverables Checklist

- [ ] System architecture diagram (ASCII or visual)
- [ ] Component hierarchy with data flow
- [ ] API endpoint specifications (full contracts)
- [ ] State management design (React Context or equivalent)
- [ ] OpenAI integration plan (model, prompts, streaming)
- [ ] Mock data schema & generation logic
- [ ] Error handling strategy (backend & frontend)
- [ ] Manual testing checklist (YOLO approach)
- [ ] Deployment/local setup guide
- [ ] Technology decisions documented with rationale

---

## 🎬 Success Criteria

✅ Architecture is clear enough for engineers to implement without questions
✅ All 4 API endpoints fully specified
✅ Data flow from UI → Backend → OpenAI → UI documented
✅ State management strategy chosen & documented
✅ Error handling strategy prevents demo breakage
✅ Mock data generation plan is actionable
✅ Testing approach (manual) is clear
✅ Deployment instructions are concise

---

## 📞 Handoff Contact

**From:** John (PM)
**To:** Architect / Technical Lead
**Status:** Ready for architecture design
**Timeline:** Architecture should be complete by EOD, so engineers can start 2025-11-05 morning

---

**Next:** After architecture is complete, hand off to Engineering for implementation.

