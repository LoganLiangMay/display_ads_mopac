# Technical Assumptions

## Repository Structure

**Monorepo** — Both frontend (React) and backend (Express) in same Git repository under `/frontend` and `/backend` subdirectories (or `src/` structure per team preference).

## Service Architecture

**Monolith with API Layer:**
- Single Express backend serving REST API endpoints
- React frontend consuming those endpoints
- No microservices; no serverless functions (keep it simple for MVP)
- OpenAI API called directly from backend endpoints

## Testing Requirements

**Manual testing only (YOLO mode).** No unit tests, integration tests, or E2E tests required. QA will manually test the 5 core scenarios before demo.

## Additional Technical Assumptions and Requests

- **Frontend:** React 18+ with TypeScript; state management via React Context or useState (minimal)
- **Backend:** Express.js with Node 18+; TypeScript recommended
- **UI Library:** shadcn/ui or Material-UI for rapid component prototyping; Tailwind CSS for styling
- **LLM Integration:** OpenAI API (direct calls); GPT-4o recommended
- **Streaming:** Path D (Brainstorm) requires streaming responses; can use Vercel AI SDK or raw fetch with ReadableStream
- **Mock Data:** ~1000 headlines generated programmatically (Node script) or hardcoded; stored as JSON file or in-memory
- **Deployment:** Not required for MVP (local/demo only); deployment TBD post-launch
- **Environment Variables:** `.env` file for `OPENAI_API_KEY`, model selection, port configuration
- **Performance:** Latency target < 5s per API request; streaming should begin within 2s

---
