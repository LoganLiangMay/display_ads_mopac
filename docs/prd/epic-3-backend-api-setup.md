# Epic 3: Backend API Setup

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** High (blocking dependency for frontend)

---

## Epic Goal

Build Express API with 4 endpoints supporting headline optimization (retrieve low performers, generate suggestions/variants, enable brainstorm conversation).

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. This epic establishes the backend API infrastructure that will serve data to the frontend and integrate with OpenAI for headline generation.

### What We're Building

- Express.js server with TypeScript
- 5 REST API endpoints: generate-report (POST), performance-report (GET), suggestions (POST), variants (POST), brainstorm (POST with streaming)
- Environment configuration for OpenAI API key
- Error handling and logging middleware
- Support for tabbed navigation with category and asset-level data aggregation

### Technology Stack

- **Backend:** Express.js 4.x, Node.js 18+ LTS, TypeScript 5.3+
- **LLM Integration:** OpenAI API (direct calls, GPT-4o)
- **Streaming:** Server-Sent Events (SSE) for brainstorm endpoint
- **Environment:** dotenv for configuration

### Success Criteria

- Express server runs on http://localhost:3001
- All 5 endpoints functional with proper error handling
- POST /api/generate-report accepts threshold configuration and returns filtered datasets
- GET /api/performance-report returns both category-level and asset-level data
- OpenAI API key validated on startup
- Response times meet requirements (< 5s per request, streaming < 2s to start)
- CORS configured for frontend (http://localhost:5173)

---

## Stories

### Story 3.1: Scaffold Backend & Environment

**As a** backend engineer,
**I want** to scaffold the Express.js project with proper environment configuration,
**so that** the API is ready for endpoint implementation.

**Acceptance Criteria:**

1. Express server starts without errors on `http://localhost:3001`
2. OpenAI API key is loaded from `.env` and validated on startup
3. Error handler middleware is in place for all endpoints
4. Logging is configured (console for MVP)
5. Server responds to health check request (GET /health returns 200)

**Technical Notes:**

- Use TypeScript for type safety
- Install dependencies: express, dotenv, cors, @types/express, @types/node
- Create `.env.example` with required variables
- Add `.env` to `.gitignore`
- Setup basic folder structure: routes/, middleware/, utils/

**Estimated Effort:** 1-2 hours

---

### Story 3.2: Implement POST /api/generate-report Endpoint (Step 0)

**As a** frontend,
**I want** to submit user-configured thresholds and receive filtered performance data,
**so that** users can define what "low" and "high" performance means.

**Acceptance Criteria:**

1. POST /api/generate-report accepts request body:
   ```json
   {
     "lowPerformers": { "minOpportunities": 1000, "maxEfficiency": 60 },
     "highPerformers": { "minOpportunities": 1000, "minEfficiency": 80 }
   }
   ```
2. Returns response with filtered datasets:
   ```json
   {
     "lowPerformers": { "count": 65, "headlines": [...] },
     "highPerformers": { "count": 23, "headlines": [...] }
   }
   ```
3. Validates thresholds (opportunities > 0, efficiency 0-100%)
4. Returns 400 error for invalid inputs
5. Response latency < 200ms

**Technical Notes:**

- Load data from Epic 2 (headlines.json)
- Filter headlines based on user thresholds:
  - Low: efficiency <= maxEfficiency AND opportunities >= minOpportunities
  - High: efficiency >= minEfficiency AND opportunities >= minOpportunities
- Store thresholds in session/memory for subsequent requests (optional)
- Return proper HTTP status codes

**Estimated Effort:** 1-2 hours

---

### Story 3.3: Implement GET /api/performance-report Endpoint (Step 1)

**As a** frontend,
**I want** to retrieve both category-level aggregate data and individual asset data,
**so that** I can populate the tabbed navigation (Category View + Asset View).

**Acceptance Criteria:**

1. GET /api/performance-report?type=lowPerformers|highPerformers returns:
   ```json
   {
     "categoryData": [
       { "category": "Value Proposition", "totalAssets": 32, "avgEfficiency": 42, "lowPerformersCount": 28 },
       { "category": "Call to Action", "totalAssets": 24, "avgEfficiency": 51, "lowPerformersCount": 19 },
       ...
     ],
     "assetData": [
       { "id": "123", "category": "Value Prop", "text": "Save up to 50%...", "impressions": 2847, "opportunities": 12450, "efficiency": 27 },
       ...
     ],
     "count": 65
   }
   ```
2. Category data shows aggregate metrics per category
3. Asset data shows individual headlines sorted by efficiency (worst first)
4. Supports filtering by category: `?type=lowPerformers&category=Value+Proposition`
5. Returns < 100ms latency
6. Handles invalid parameters with 400 error

**Technical Notes:**

- Load data from Epic 2 (headlines.json or in-memory)
- Aggregate category metrics: count assets, calculate average efficiency, count low performers
- Filter based on type parameter (use thresholds from generate-report)
- Support optional category filter for Asset View
- Return both views in single response to minimize API calls

**Estimated Effort:** 2 hours

---

### Story 3.4: Implement POST /api/suggestions Endpoint

**As a** frontend (Path A),
**I want** to generate a single replacement headline,
**so that** users can quickly accept an AI suggestion.

**Acceptance Criteria:**

1. POST /api/suggestions accepts: original_headline, category, context (optional)
2. Calls OpenAI API to generate contextually relevant replacement
3. Response: `{ suggestion: "New Headline" }`
4. Latency < 5s
5. Handles OpenAI API errors with 500 response and user-friendly error message

**Technical Notes:**

- Integrate with OpenAI API (see Epic 5 for prompt details)
- Use GPT-4o model
- Request validation for required fields
- Error handling for API failures, rate limits
- Log API latency for monitoring

**Estimated Effort:** 2 hours

---

### Story 3.5: Implement POST /api/variants Endpoint

**As a** frontend (Path C),
**I want** to generate 5 alternative headlines,
**so that** users can explore different options if they don't like the first suggestion.

**Acceptance Criteria:**

1. POST /api/variants accepts: original_headline, variants_count (default 5)
2. Calls OpenAI API to generate 5 distinct alternatives
3. Response: `{ variants: ["Option 1", "Option 2", ...] }`
4. All variants are semantically related to original but distinct from each other
5. Latency < 5s

**Technical Notes:**

- Use similar OpenAI integration as suggestions endpoint
- Prompt engineering to ensure variety (see Epic 5)
- Validate variants_count is reasonable (1-10 range)
- Return array of strings

**Estimated Effort:** 1-2 hours

---

### Story 3.6: Implement POST /api/brainstorm Endpoint (Streaming)

**As a** frontend (Path D),
**I want** to engage in multi-turn conversational brainstorming,
**so that** users can iteratively refine headline ideas via dialogue.

**Acceptance Criteria:**

1. POST /api/brainstorm accepts: conversation_history (array of messages), user_message (string)
2. Streams responses from OpenAI API using Server-Sent Events (SSE) or chunked encoding
3. Stream begins within 2s; total response < 5s
4. Response includes: streamed content chunks + final JSON with suggestions array
5. Handles conversation context (multi-turn) correctly
6. See `docs/architecture/streaming-implementation.md` for detailed streaming spec

**Technical Notes:**

- Implement SSE using Express res.write() pattern
- Set headers: Content-Type: text/event-stream, Cache-Control: no-cache, Connection: keep-alive
- Use OpenAI streaming API (stream: true)
- Parse conversation_history and maintain context
- Extract suggestions from final response
- Handle stream errors gracefully

**Estimated Effort:** 3-4 hours

---

## Dependencies

**Blocks:**

- Epic 3 (Frontend Components) - needs API endpoints to fetch data
- Epic 4 (Flow Logic) - needs API for suggestion fetching
- Epic 6 (Brainstorm Feature) - needs streaming endpoint

**Blocked By:**

- Epic 1 (Mock Data) - needs data to serve via GET /api/headlines

**Works In Parallel With:**

- Epic 5 (LLM Integration) - prompt engineering can happen alongside endpoint scaffolding

---

## Risk Mitigation

**Primary Risk:** OpenAI API rate limits or errors during demo.

**Mitigation:**

- Implement retry logic with exponential backoff
- Add error handling with user-friendly messages
- Test API key validity on startup
- Monitor API usage to stay within limits
- Consider caching responses for identical requests (optional)

**Rollback Plan:**

- If OpenAI API fails, serve hardcoded suggestions as fallback
- Implement feature flag to disable LLM calls and use mock data

---

## Definition of Done

- [ ] Express server runs on port 3001 without errors
- [ ] All 5 endpoints implemented and functional
- [ ] OpenAI API key validated on startup
- [ ] CORS configured for frontend origin
- [ ] Error handling middleware in place
- [ ] Health check endpoint returns 200
- [ ] All endpoints tested manually with Postman/curl
- [ ] Latency requirements met (< 5s for API calls, < 2s for streaming start)
- [ ] Code follows TypeScript best practices
- [ ] `.env.example` documented with required variables

---

## Integration Points

**Connects To:**

- Epic 1: Loads mock data for GET /api/headlines
- Epic 3: Frontend components call these endpoints
- Epic 4: Flow logic uses suggestions/variants endpoints
- Epic 5: Uses prompts developed in LLM Integration epic
- Epic 6: Brainstorm endpoint enables conversational feature

---

## Notes

- This is a greenfield project, no existing API to integrate with
- YOLO mode: no unit tests required, manual testing with Postman sufficient
- Keep endpoints simple and focused on MVP functionality
- All "Apply" and "Create Tests" actions are simulated (no real Google Ads API)
- See `docs/architecture/validation-report.md` for Express best practices

---

**Epic Owner:** Backend Engineer
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
