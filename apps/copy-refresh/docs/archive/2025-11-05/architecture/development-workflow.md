# Development Workflow

## Day 1: Sprint Start (2025-11-04 Evening)

**Parallel Tracks:**

### Track 1: Backend Setup (2-3 hours)
1. Scaffold Express project with TypeScript
2. Generate mock data (1000 headlines)
3. Implement GET /headlines endpoint
4. Set up OpenAI client
5. Implement POST /suggestions endpoint
6. Test all endpoints with Postman/curl

### Track 2: Frontend Setup (2-3 hours)
1. Scaffold React + Vite + TypeScript project
2. Install shadcn/ui + Tailwind CSS
3. Set up React Context (AppContext)
4. Build LowPerformersTable component
5. Test data fetching and display

## Day 2: Sprint Main Build (2025-11-05 Morning)

**Epic 2: Backend API** (4-5 hours)
- Implement POST /variants endpoint
- Implement POST /brainstorm (SSE streaming)
- Refine prompts (test with sample headlines)

**Epic 3 & 4: Frontend Components & Flow** (6-8 hours)
- Build ReplacementPanel component
- Wire up Path A (Apply) and Path B (Test)
- Build ConfirmationModal
- Implement multi-step flow navigation

**Epic 5: LLM Integration** (2-3 hours)
- Prompt engineering for all 3 endpoints
- Test with diverse headlines
- Optimize for quality and latency

**Epic 6: Brainstorm Feature** (3-4 hours)
- Build BrainstormChat component
- Implement SSE client (EventSource or fetch streaming)
- Wire up Path D integration
- Test multi-turn conversation

## Day 2: Sprint Finish (2025-11-05 Afternoon)

**Integration Testing** (2-3 hours)
- Manually test all 5 user flows (Paths A, B, C, D, back navigation)
- Fix bugs
- Polish UI (loading states, error messages)

**Demo Prep** (1 hour)
- Prepare demo script
- Ensure data is realistic
- Clean up console logs

---
