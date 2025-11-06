# Epic List

The following epics will be executed during the 12-20 hour sprint:

1. **Epic 1: Frontend Components & UI** ⭐ **PRIORITY** — Build React components for all 4 steps (table, replacement panel, confirmation modals, chat); push to master ASAP for co-worker handoff
2. **Epic 2: Mock Data & Infrastructure** — Generate and validate ~1000 mock headlines with realistic metrics; establish data loading mechanism
3. **Epic 3: Backend API Setup** — Scaffold Express server; implement 4 API endpoints (headlines, suggestions, variants, brainstorm)
4. **Epic 3.5: Failure Criteria Definition (Step 0)** — Build configuration UI for defining failure thresholds; system identifies headlines needing replacement based on user-defined criteria
5. **Epic 4: Flow Logic & State Management** — Implement multi-step flow, multi-select tracking, and data flow between components
6. **Epic 5: LLM Integration & Prompt Engineering** 🤖 **CO-WORKER** — Integrate OpenAI API; develop and test prompts for suggestions, variants, and brainstorm
7. **Epic 6: Brainstorm (Path D) Feature** 🤖 **CO-WORKER** — Build conversational chat component and backend streaming endpoint; integrate with overall flow

## Execution Strategy

**Phase 1 (Critical Path):**
- Epic 1 must be completed first and pushed to master
- This unblocks co-worker to start Epics 5 & 6 in parallel

**Phase 2 (Parallel Work):**
- You: Epics 2, 3, 4 (data + backend + flow integration)
- Co-worker: Epics 5, 6 (LLM integration + streaming)

**Phase 3 (Integration):**
- Merge all work and test end-to-end flow

---
