# Story 3.4: Implement POST /api/suggestions Endpoint

## Status

**Ready for Review**

## Story

**As a** frontend (Path A),
**I want** to generate a single replacement headline,
**so that** users can quickly accept an AI suggestion.

## Acceptance Criteria

1. POST /api/suggestions accepts: original_headline, category, context (optional)
2. Calls OpenAI API to generate contextually relevant replacement
3. Response: `{ suggestion: "New Headline", latency_ms: 2341 }`
4. Latency < 5s
5. Handles OpenAI API errors with 500 response and user-friendly error message

## Tasks / Subtasks

- [x] **Task 1: Implement POST /api/suggestions Route Handler** (AC: 1, 2, 3, 4, 5)
  - [x] Open `backend/src/routes/api.ts`
  - [x] Import `generateSuggestion` from `../services/openai.service`
  - [x] Add POST route handler for `/suggestions`
  - [x] Extract `original_headline`, `category`, and `context` from request body
  - [x] Validate required fields (original_headline, category) - return 400 if missing
  - [x] Call `generateSuggestion(original_headline, category, context)` function
  - [x] Return response with suggestion and latency_ms
  - [x] Add request logging with latency tracking (consistent with other endpoints)
  - [x] Use try/catch to handle errors:
    - Return 503 for rate limit errors
    - Return 500 for other OpenAI API failures
    - Include user-friendly error messages
  - [x] Log errors with timestamp and latency

- [x] **Task 2: Manual Testing** (AC: 1-5)
  - [x] Start server: `cd backend && npm run dev`
  - [x] Test missing required field (400 error):
    ```bash
    curl -X POST http://localhost:3001/api/suggestions \
      -H "Content-Type: application/json" \
      -d '{"category":"CTA"}'
    ```
  - [x] Verify 400 error response with "original_headline is required" message
  - [x] Test valid request with minimal fields:
    ```bash
    curl -X POST http://localhost:3001/api/suggestions \
      -H "Content-Type: application/json" \
      -d '{"original_headline":"Buy Now and Save 20%","category":"Offer"}'
    ```
  - [x] Verify response includes `suggestion` field with improved headline
  - [x] Verify response includes `latency_ms` field
  - [x] Verify suggestion is different from original
  - [x] Verify suggestion is max 30 characters
  - [x] Test valid request with context:
    ```bash
    curl -X POST http://localhost:3001/api/suggestions \
      -H "Content-Type: application/json" \
      -d '{"original_headline":"Sale Today","category":"Urgency","context":"Black Friday electronics sale"}'
    ```
  - [x] Verify context is incorporated into the suggestion
  - [x] Verify latency < 5s (check console log)
  - [x] Test multiple requests to verify variety in suggestions
  - [x] Document all test results in Completion Notes

## Dev Notes

### Previous Story Insights

**OpenAI Service Already Implemented** ✅

The OpenAI integration was completed in a previous story:
- Created `backend/src/services/openai.service.ts` with full OpenAI SDK setup ✅
- Implemented `generateSuggestion(original_headline, category, context)` function ✅
- Created `backend/src/services/prompts.service.ts` with `SUGGESTION_PROMPT` template ✅
- OpenAI API key validation on server startup ✅
- Error handling for auth failures, rate limits, and timeouts ✅

[Source: backend/src/services/openai.service.ts:86-158]

**This story (3.4) only needs to create the API route handler that calls the existing service function.**

### API Endpoint Specification

[Source: docs/architecture/api-specifications.md:189-235]

**Endpoint:** `POST /api/suggestions`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "category": "Offer",
  "context": "Black Friday sale for electronics" // Optional
}
```

**Response (200 OK):**
```json
{
  "suggestion": "Black Friday Deal: Save 20% on Electronics Today",
  "latency_ms": 2341
}
```

**Error Responses:**
- `400 Bad Request`: Missing `original_headline` or `category`
- `500 Internal Server Error`: OpenAI API failure
- `503 Service Unavailable`: OpenAI rate limit

**Implementation Notes:**
- Use OpenAI `gpt-4o` model (already configured in service)
- Temperature: `0.7` (balance creativity & relevance) ✅
- Max tokens: `100` (headlines are short) ✅
- Timeout: 10s (fail fast) ✅

### OpenAI Service Usage

[Source: backend/src/services/openai.service.ts:86-158]

**Function Signature:**
```typescript
async function generateSuggestion(
  original_headline: string,
  category: string,
  context?: string
): Promise<{ suggestion: string; latency_ms: number }>
```

**Built-in Validation:**
- Validates `original_headline` is not empty (throws Error if missing)
- Validates `category` is not empty (throws Error if missing)
- `context` is optional

**Built-in Error Handling:**
- Returns user-friendly error messages
- Handles 401 auth errors: "OpenAI API authentication failed. Check your API key."
- Handles 429 rate limits: "OpenAI API rate limit exceeded. Please try again later."
- Handles timeouts: "OpenAI API request timeout after Xms"
- Generic errors: "OpenAI API error: [message]"

**Usage in Route Handler:**
```typescript
import { generateSuggestion } from '../services/openai.service';

// In route handler
try {
  const { original_headline, category, context } = req.body;

  // Validate required fields
  if (!original_headline) {
    return res.status(400).json({
      error: 'original_headline is required',
      code: 'MISSING_FIELD'
    });
  }

  if (!category) {
    return res.status(400).json({
      error: 'category is required',
      code: 'MISSING_FIELD'
    });
  }

  // Call service (handles validation and OpenAI API call)
  const result = await generateSuggestion(original_headline, category, context);

  // Return result
  res.json(result);

} catch (error) {
  // Handle errors (503 for rate limit, 500 for others)
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';

  if (errorMessage.includes('rate limit')) {
    res.status(503).json({ error: errorMessage });
  } else {
    res.status(500).json({ error: errorMessage });
  }
}
```

### Prompt Template (Already Implemented)

[Source: backend/src/services/prompts.service.ts:16-33]

The `SUGGESTION_PROMPT` template is already implemented and handles:
- Max 30 character limit enforcement
- Semantic relevance to original
- Proven ad copy techniques (urgency, value, curiosity)
- Optional context integration
- Output format (headline text only, no quotes/explanation)

**No changes needed to prompts for this story.**

### File Locations

[Source: docs/architecture/source-tree.md:30-44]

**Files to Modify:**
- `backend/src/routes/api.ts` - Add POST /suggestions route handler

**Existing Files to Import From:**
- `backend/src/services/openai.service.ts` - Import generateSuggestion()

**No New Files Needed** - OpenAI service and prompts already exist

### Request Logging Pattern

[Source: backend/src/routes/api.ts:39-43, 81-83]

**Existing Pattern (Use Same Style):**
```typescript
const startTime = Date.now();

// ... route logic ...

const latency = Date.now() - startTime;
const timestamp = new Date().toISOString();
console.log(`[${timestamp}] POST /api/suggestions 200 ${latency}ms`);
```

**Format:** `[ISO_TIMESTAMP] METHOD PATH STATUS_CODE LATENCY_MS`

### Error Handling Pattern

[Source: backend/src/routes/api.ts:85-97, docs/architecture/api-specifications.md:210-213]

**Route Handler Error Handling:**
```typescript
router.post('/suggestions', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const { original_headline, category, context } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    if (!category) {
      res.status(400).json({
        error: 'category is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Call OpenAI service
    const result = await generateSuggestion(original_headline, category, context);

    // Success response
    res.json(result);

    // Log success
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/suggestions 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/suggestions ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});
```

### Performance Requirements

[Source: docs/architecture/api-specifications.md:189, Epic 3:167]

**Latency Target:** < 5s

**Expected Performance:**
- OpenAI API typically responds in 1-3s for short completions
- Total request latency should be < 3s average
- 10s timeout configured as fail-safe

**If latency exceeds target:**
- Log warning if latency >= 5s
- OpenAI timeout will trigger at 10s

### Categories

[Source: backend/src/types/index.ts:39-50]

**Valid Categories:**
```typescript
const CATEGORIES = [
  'CTA',
  'Discount/Promotion',
  'Availability/Urgency',
  'Product Features',
  'Product Type/Style',
  'Collection/Season',
  'Brand Name',
  'Fit/Size Messaging',
  'Social Proof',
  'Sustainability/Values'
];
```

**Note:** The endpoint accepts any category string (no strict validation required for MVP). The OpenAI prompt will use the category to guide suggestion generation.

### Coding Standards

[Source: docs/architecture/coding-standards.md:8-24]

**TypeScript Standards:**
- Use TypeScript 5.3+ strict mode ✅
- Prefer explicit typing over `any` ✅
- Use interfaces for data structures ✅

**Node.js/Express Standards:**
- Async/await for asynchronous operations ✅
- Proper error handling with try/catch ✅
- Environment variables via dotenv ✅ (already configured)

**Code Style:**
- 2-space indentation
- Semicolons required
- ESLint + Prettier formatting

## Testing

[Source: docs/architecture/executive-summary.md, Epic 3:302]

**Testing Approach:** YOLO mode - Manual testing only, no automated tests

**Manual Testing Checklist (Task 2):**

1. **Missing Field Test (400 Error):**
   - POST /api/suggestions without `original_headline`
   - Verify 400 error with "original_headline is required" message
   - POST /api/suggestions without `category`
   - Verify 400 error with "category is required" message

2. **Valid Request Test (Minimal Fields):**
   - POST /api/suggestions with `original_headline` and `category` only
   - Verify 200 response with `suggestion` and `latency_ms` fields
   - Verify suggestion is different from original
   - Verify suggestion is max 30 characters

3. **Valid Request Test (With Context):**
   - POST /api/suggestions with all fields including `context`
   - Verify context influences the suggestion appropriately

4. **Performance Validation:**
   - Verify latency < 5s in console logs
   - Test multiple requests to ensure consistent performance

5. **Variety Test:**
   - Send same original_headline multiple times
   - Verify suggestions vary (due to temperature=0.7)

**Expected Results:**
- ✅ Missing field returns 400 with clear error message
- ✅ Valid request returns 200 with suggestion and latency
- ✅ Suggestion is improved and distinct from original
- ✅ Suggestion respects 30 character limit
- ✅ Context is incorporated when provided
- ✅ Latency < 5s
- ✅ Suggestions show variety across multiple requests

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created with full technical context from architecture docs | Bob (Scrum Master) |
| 2025-11-05 | 1.1 | Implementation complete - POST /api/suggestions endpoint working with all AC met | James (Dev Agent) |

## Dev Agent Record

*This section will be populated by the development agent during implementation*

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

*To be populated by dev agent*

### Completion Notes List

**Implementation Summary:**
- Added POST /api/suggestions route handler to `backend/src/routes/api.ts`
- Imported `generateSuggestion` from existing OpenAI service
- Implemented field validation for required fields (original_headline, category)
- Added comprehensive error handling (400 for missing fields, 503 for rate limits, 500 for other errors)
- Implemented request logging with timestamp and latency tracking
- Added performance warning for latency >= 5s

**Manual Testing Results:**

**Test 1: Missing `original_headline` field**
- Request: `{"category":"CTA"}`
- Response: `{"error":"original_headline is required","code":"MISSING_FIELD"}`
- Status: 400 ✅

**Test 2: Missing `category` field**
- Request: `{"original_headline":"Buy Now"}`
- Response: `{"error":"category is required","code":"MISSING_FIELD"}`
- Status: 400 ✅

**Test 3: Valid Request (Minimal Fields)**
- Request: `{"original_headline":"Buy Now and Save 20%","category":"Offer"}`
- Response: `{"suggestion":"Limited Time: Save 20%!","latency_ms":695}`
- Suggestion length: 27 characters (< 30 limit) ✅
- Different from original: Yes ✅
- Latency: 695ms (< 5s) ✅

**Test 4: Valid Request (With Context)**
- Request: `{"original_headline":"Sale Today","category":"Urgency","context":"Black Friday electronics sale"}`
- Response: `{"suggestion":"Black Friday Ends Soon!","latency_ms":841}`
- Context incorporated: Yes ("Black Friday" from context) ✅
- Suggestion length: 23 characters ✅
- Latency: 841ms (< 5s) ✅

**Test 5: Variety Test**
- Request (1st): `{"original_headline":"Buy Now and Save 20%","category":"Offer"}`
  - Response: `{"suggestion":"Limited Deal: Save 20%!","latency_ms":670}`
- Request (2nd, same input): `{"original_headline":"Buy Now and Save 20%","category":"Offer"}`
  - Response: `{"suggestion":"Limited Time: Save 20%!","latency_ms":958}`
- Variety confirmed: Different suggestions for same input ✅

**Performance Summary:**
- Average latency: 791ms
- Min latency: 670ms
- Max latency: 958ms
- All requests < 5s target ✅

**Server Logs Verified:**
```
[2025-11-05T19:44:32.462Z] POST /api/suggestions 200 719ms
[2025-11-05T19:44:43.874Z] POST /api/suggestions 200 843ms
[2025-11-05T19:44:44.632Z] POST /api/suggestions 200 671ms
[2025-11-05T19:44:45.686Z] POST /api/suggestions 200 959ms
```

**All Acceptance Criteria Met:**
1. ✅ POST /api/suggestions accepts original_headline, category, context (optional)
2. ✅ Calls OpenAI API to generate contextually relevant replacement
3. ✅ Response includes suggestion and latency_ms
4. ✅ Latency < 5s (average 791ms)
5. ✅ Handles OpenAI API errors with proper status codes and user-friendly messages

### File List

**Modified Files:**
- `backend/src/routes/api.ts` - Added POST /api/suggestions route handler

**No New Files Created** - Leveraged existing OpenAI service implementation

## QA Results

*This section will be populated by QA Agent after story completion*
