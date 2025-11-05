# Story 3.1: Scaffold Backend & Environment

## Status

**Ready for Review**

## Story

**As a** backend engineer,
**I want** to scaffold the Express.js project with proper environment configuration,
**so that** the API is ready for endpoint implementation.

## Acceptance Criteria

1. Express server starts without errors on `http://localhost:3001`
2. OpenAI API key is loaded from `.env` and validated on startup
3. Error handler middleware is in place for all endpoints
4. Logging is configured (console for MVP)
5. Server responds to health check request (GET /health returns 200)

## Tasks / Subtasks

**CRITICAL NOTE:** Backend scaffolding is PARTIALLY COMPLETE. Several core components already exist. This story focuses on completing the missing requirements.

### Current State Assessment

**✅ Already Implemented:**
- Express server configured and running on port 3001
- OpenAI API key validation on startup (`backend/src/server.ts`)
- Health check endpoint (GET /health)
- Console logging configured in routes
- CORS configured for frontend (localhost:5173)
- `.env` file exists in backend/
- `.gitignore` includes `.env`
- TypeScript project structure in place
- Data loading (headlines.json) working
- Basic routing structure exists

**❌ Missing Requirements (Complete These):**
1. `.env.example` file does NOT exist
2. Error handler middleware NOT implemented
3. `middleware/` directory does NOT exist

---

- [x] **Task 1: Create .env.example File** (AC: 2)
  - [x] Create `backend/.env.example` file
  - [x] Document required variables: `OPENAI_API_KEY` with placeholder value
  - [x] Add comment explaining format: `sk-...`
  - [x] Verify `.gitignore` already includes `.env` (it does)

- [x] **Task 2: Create Error Handler Middleware** (AC: 3)
  - [x] Create directory `backend/src/middleware/`
  - [x] Create file `backend/src/middleware/errorHandler.ts`
  - [x] Implement error handler middleware following Express best practices
  - [x] Handle different error types: validation errors, OpenAI API errors, general errors
  - [x] Return proper HTTP status codes (400, 500, 503)
  - [x] Include user-friendly error messages in JSON format
  - [x] Log errors to console with timestamp and error details

- [x] **Task 3: Integrate Error Handler into Server** (AC: 3)
  - [x] Open `backend/src/server.ts`
  - [x] Import error handler middleware
  - [x] Add error handler as the LAST middleware (after all routes)
  - [x] Follow Express pattern: `app.use(errorHandler)`
  - [x] Test error handling works for all routes

- [x] **Task 4: Verify All Acceptance Criteria** (AC: 1-5)
  - [x] Start server: `cd backend && npm run dev` (or equivalent)
  - [x] Verify server starts without errors on port 3001
  - [x] Verify startup console logs show OpenAI API key validation success
  - [x] Test health check: `curl http://localhost:3001/health`
  - [x] Verify response: `{"status":"ok","message":"Server is running"}`
  - [x] Test error handler by triggering an error (invalid endpoint or malformed request)
  - [x] Verify error response includes proper JSON format and status code
  - [x] Confirm all console logging works (timestamps, request logs, error logs)
  - [x] Document results in Completion Notes

## Dev Notes

### Current Backend State

**IMPORTANT:** Backend scaffolding is approximately 80% complete. The Express server, environment validation, and health check are already implemented. Focus on completing the missing `.env.example` and error handler middleware.

[Source: Manual verification of `backend/src/server.ts`, `backend/src/routes/api.ts`, and file structure]

**Existing Files:**
```
backend/
├── src/
│   ├── routes/
│   │   └── api.ts                # ✅ Exists - Basic routing implemented
│   ├── services/
│   │   ├── openai.service.ts     # ✅ Exists - OpenAI client setup
│   │   ├── headlines.service.ts  # ✅ Exists - Data loading
│   │   └── prompts.service.ts    # ✅ Exists - Prompt templates
│   ├── types/
│   │   └── index.ts              # ✅ Exists - TypeScript types
│   ├── data/
│   │   └── headlines.json        # ✅ Exists - Mock data (1000 headlines)
│   ├── utils/
│   │   └── extractSuggestions.ts # ✅ Exists
│   └── server.ts                 # ✅ Exists - Main server file
├── scripts/
│   └── generateMockData.ts       # ✅ Exists
├── package.json                  # ✅ Exists
├── tsconfig.json                 # ✅ Exists
├── .env                          # ✅ Exists (in .gitignore)
└── .env.example                  # ❌ MISSING - CREATE THIS
```

**Files to Create:**
```
backend/
└── src/
    └── middleware/
        └── errorHandler.ts       # ❌ MISSING - CREATE THIS
```

### Technology Stack

[Source: docs/architecture/tech-stack.md]

**Backend Technologies:**
- **Node.js:** 18+ LTS (runtime)
- **Express.js:** 4.18+ (web framework)
- **TypeScript:** 5.3+ (type safety, strict mode)
- **OpenAI SDK:** 4.70+ (LLM integration)
- **dotenv:** Latest (environment configuration)
- **cors:** Latest (cross-origin requests)
- **tsx:** Latest (TypeScript execution for development)

**Package Manager:** npm (already configured)

**Key Dependencies (Already Installed):**
```json
{
  "dependencies": {
    "express": "^4.18.x",
    "dotenv": "^16.x",
    "cors": "^2.x",
    "openai": "^4.70.x"
  },
  "devDependencies": {
    "@types/express": "^4.x",
    "@types/node": "^18.x",
    "typescript": "^5.3.x",
    "tsx": "^4.x"
  }
}
```

### Server Configuration

[Source: docs/architecture/tech-stack.md, validation-report.md]

**Port:** 3001 (to avoid conflicts with frontend on 5173)
**Base URL:** `http://localhost:3001`
**API Prefix:** `/api` (already configured in server.ts)
**CORS Origin:** `http://localhost:5173` (frontend dev server)

**Current Server Startup Flow (Already Implemented):**
1. Load environment variables from `.env` using `dotenv.config()`
2. Validate OpenAI API key format (must start with `sk-`)
3. Load headlines data from `backend/src/data/headlines.json`
4. Initialize Express app
5. Apply middleware: CORS, JSON parser
6. Register routes: `/api` (api.ts), `/health` (health check)
7. Start server on port 3001

[Source: backend/src/server.ts:36-77]

### Environment Configuration

[Source: docs/architecture/openai-integration.md, backend/src/server.ts]

**Required Environment Variables:**
```
OPENAI_API_KEY=sk-...
```

**API Key Validation (Already Implemented):**
- Function: `validateApiKey(apiKey)` in `backend/src/services/openai.service.ts`
- Format check: Key must start with `sk-`
- Called during server startup in `validateEnvironment()` function
- Server exits with error code 1 if validation fails

[Source: backend/src/server.ts:16-31]

**`.env.example` Template (To Be Created):**
```
# OpenAI API Key
# Get your API key from: https://platform.openai.com/api-keys
# Format: sk-...
OPENAI_API_KEY=sk-your-api-key-here

# Server Port (optional, defaults to 3001)
PORT=3001
```

### Error Handler Middleware Implementation

[Source: docs/architecture/validation-report.md, Express.js best practices]

**File to Create:** `backend/src/middleware/errorHandler.ts`

**Error Handler Pattern:**
```typescript
import { Request, Response, NextFunction } from 'express';

/**
 * Global error handler middleware
 * Must be the LAST middleware registered (after all routes)
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error with timestamp
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] ERROR:`, err.message);
  console.error('Stack:', err.stack);

  // Determine status code
  const statusCode = (err as any).statusCode || 500;

  // Send error response
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    code: (err as any).code || 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}
```

**Integration into server.ts:**
```typescript
import { errorHandler } from './middleware/errorHandler';

// ... existing middleware and routes ...

// Error handler MUST be last
app.use(errorHandler);

// Start server
app.listen(PORT, ...);
```

**Error Types to Handle:**
1. **Validation Errors (400):** Invalid request body, missing required fields
2. **OpenAI API Errors (500):** API key invalid, quota exceeded, model unavailable
3. **OpenAI Rate Limit (503):** Too many requests, retry later
4. **General Errors (500):** Unexpected server errors

[Source: docs/architecture/api-specifications.md, validation-report.md]

### Health Check Endpoint

[Source: backend/src/server.ts:64-66]

**Already Implemented:** ✅

**Endpoint:** `GET /health`
**Response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

**Status Code:** 200
**Purpose:** Verify server is running and responsive

### Logging Standards

[Source: docs/architecture/validation-report.md, backend/src/routes/api.ts]

**Console Logging Pattern (Already Implemented):**
```
[2025-11-05T12:34:56.789Z] GET /api/headlines 200 45ms
[2025-11-05T12:34:57.123Z] POST /api/suggestions 200 2341ms
```

**Format:** `[ISO_TIMESTAMP] METHOD PATH STATUS_CODE LATENCY_MS`

**Startup Logs (Already Implemented):**
```
🔍 Validating environment configuration...
✅ Environment validation passed
   API key format: sk-proj...
✅ Headlines data loaded successfully
   Loaded 1000 headlines
🚀 Server running on http://localhost:3001
```

**Error Logs (To Be Implemented in errorHandler.ts):**
```
[2025-11-05T12:35:00.456Z] ERROR: OpenAI API key is invalid
Stack: Error: Invalid API key format...
```

### TypeScript Configuration

[Source: docs/architecture/coding-standards.md]

**TypeScript Standards:**
- **Strict Mode:** Enabled (`"strict": true` in tsconfig.json)
- **Explicit Typing:** Prefer explicit types over `any`
- **Interfaces:** Use interfaces for data structures (Request, Response types)
- **Async/Await:** Use async/await for asynchronous operations (no callbacks or raw Promises)

**Existing tsconfig.json:** ✅ Already configured at `backend/tsconfig.json`

### CORS Configuration

[Source: backend/src/server.ts:57, docs/architecture/validation-report.md]

**Already Implemented:** ✅

```typescript
import cors from 'cors';
app.use(cors()); // Allows all origins (acceptable for local development)
```

**Production Note:** For production, configure specific origin:
```typescript
app.use(cors({ origin: 'http://localhost:5173' }));
```

### Testing

[Source: docs/architecture/executive-summary.md]

**Testing Approach:** YOLO mode - Manual testing only, no automated tests

**Manual Testing Checklist:**
1. **Server Startup:**
   - Run: `cd backend && npm run dev` (or `npx tsx src/server.ts`)
   - Verify console shows: environment validation, data loading, server running on port 3001
   - Confirm no errors in console

2. **Environment Validation:**
   - Test with missing API key: Remove `OPENAI_API_KEY` from `.env`
   - Verify server exits with error message: "OpenAI API key is missing or invalid"
   - Restore API key, verify startup succeeds

3. **Health Check Endpoint:**
   - Test: `curl http://localhost:3001/health`
   - Expected: `{"status":"ok","message":"Server is running"}`
   - Status code: 200

4. **Error Handler:**
   - Test invalid endpoint: `curl http://localhost:3001/api/invalid`
   - Verify error response in JSON format with proper status code (404)
   - Test malformed request: `curl -X POST http://localhost:3001/api/suggestions -H "Content-Type: application/json" -d "invalid json"`
   - Verify error response includes error message and code

5. **Logging:**
   - Verify all requests log to console with timestamp, method, path, status, latency
   - Verify startup logs include all expected messages
   - Verify errors log with timestamp and stack trace

**Expected Results:**
- ✅ Server starts without errors on port 3001
- ✅ OpenAI API key validated on startup
- ✅ Health check returns 200
- ✅ Error handler catches and formats errors properly
- ✅ All logs appear in console with proper formatting

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created with full technical context and current state assessment | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

None required - implementation straightforward with no blocking issues.

### Completion Notes List

- Created `.env.example` at project root (consolidated from backend-specific location per user preference)
- Created `backend/src/middleware/` directory
- Created `backend/src/middleware/errorHandler.ts` with comprehensive error handling (400, 500, 503 status codes)
- Integrated error handler into `backend/src/server.ts` as final middleware
- Fixed pre-existing TypeScript errors in `openai.service.ts` (changed `lastError` type to `any` for OpenAI error properties)
- All acceptance criteria verified:
  - AC1: Server starts on port 3001 without errors ✅
  - AC2: OpenAI API key validated on startup (format: sk-proj...) ✅
  - AC3: Error handler middleware handles malformed JSON and returns proper JSON responses ✅
  - AC4: Console logging working (startup logs, timestamps, validation messages) ✅
  - AC5: Health check endpoint returns 200 with `{"status":"ok","message":"Server is running"}` ✅

### File List

**Created:**
- `.env.example` - Root environment variable template
- `backend/src/middleware/errorHandler.ts` - Global error handler middleware

**Modified:**
- `backend/src/server.ts` - Added error handler import and middleware registration
- `backend/src/services/openai.service.ts` - Fixed TypeScript error: Changed `lastError` type from `Error | null` to `any` to support OpenAI error properties (`status`, `code`)

## QA Results

*This section will be populated by QA Agent after story completion*
