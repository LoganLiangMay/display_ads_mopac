# Story 3.5: Implement POST /api/variants Endpoint

## Status

**Ready for Review**

## Story

**As a** frontend (Path C),
**I want** to generate 5 alternative headlines,
**so that** users can explore different options if they don't like the first suggestion.

## Acceptance Criteria

1. POST /api/variants accepts: original_headline, variants_count (default 5)
2. Calls OpenAI API to generate 5 distinct alternatives
3. Response: `{ variants: ["Option 1", "Option 2", ...] }`
4. All variants are semantically related to original but distinct from each other
5. Latency < 5s

## Tasks / Subtasks

- [x] **Task 1: Implement POST /api/variants Route Handler** (AC: 1, 2, 3, 4, 5)
  - [x] Open `backend/src/routes/api.ts`
  - [x] Import `generateVariants` from `../services/openai.service`
  - [x] Add POST route handler for `/variants`
  - [x] Extract `original_headline` and `variants_count` from request body
  - [x] Set default value for `variants_count` to 5 if not provided
  - [x] Validate required fields (original_headline) - return 400 if missing
  - [x] Validate `variants_count` is exactly 5 - return 400 if not
  - [x] Call `generateVariants(original_headline, variants_count)` function
  - [x] Return response with variants array and latency_ms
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
    curl -X POST http://localhost:3001/api/variants \
      -H "Content-Type: application/json" \
      -d '{"variants_count":5}'
    ```
  - [x] Verify 400 error response with "original_headline is required" message
  - [x] Test invalid variants_count (400 error):
    ```bash
    curl -X POST http://localhost:3001/api/variants \
      -H "Content-Type: application/json" \
      -d '{"original_headline":"Buy Now and Save 20%","variants_count":10}'
    ```
  - [x] Verify 400 error response about invalid variants_count
  - [x] Test valid request with minimal fields:
    ```bash
    curl -X POST http://localhost:3001/api/variants \
      -H "Content-Type: application/json" \
      -d '{"original_headline":"Buy Now and Save 20%"}'
    ```
  - [x] Verify response includes `variants` array with 5 headlines
  - [x] Verify response includes `latency_ms` field
  - [x] Verify all 5 variants are different from original
  - [x] Verify all 5 variants are different from each other
  - [x] Verify all variants are max 30 characters
  - [x] Test explicit variants_count=5:
    ```bash
    curl -X POST http://localhost:3001/api/variants \
      -H "Content-Type: application/json" \
      -d '{"original_headline":"Shop Summer Sale","variants_count":5}'
    ```
  - [x] Verify 5 distinct variants returned
  - [x] Verify latency < 5s (check console log)
  - [x] Test with different original headlines to verify variety in suggestions
  - [x] Document all test results in Completion Notes

## Dev Notes

### Previous Story Insights

**OpenAI Service Already Implemented** ✅

The OpenAI integration and variants generation was completed in a previous story:
- Created `backend/src/services/openai.service.ts` with full OpenAI SDK setup ✅
- Implemented `generateVariants(original_headline, variants_count)` function ✅
- Created `backend/src/services/prompts.service.ts` with `VARIANTS_PROMPT` template ✅
- OpenAI API key validation on server startup ✅
- Error handling for auth failures, rate limits, and timeouts ✅
- Built-in retry logic (2 attempts) ✅
- Built-in parsing logic for JSON array or numbered list format ✅
- Built-in validation logic (30 char limit, duplicate detection) ✅

[Source: backend/src/services/openai.service.ts:261-365]

**This story (3.5) only needs to create the API route handler that calls the existing service function.**

### API Endpoint Specification

[Source: docs/architecture/api-specifications.md:238-286]

**Endpoint:** `POST /api/variants`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "variants_count": 5
}
```

**Response (200 OK):**
```json
{
  "variants": [
    "Save 20% Today Only – Shop Now",
    "Limited Time: 20% Off Your Order",
    "Exclusive Deal: 20% Savings Inside",
    "Shop Smart, Save 20% – Act Fast",
    "Your 20% Discount Awaits – Click Here"
  ],
  "latency_ms": 3210
}
```

**Error Responses:**
- `400 Bad Request`: Missing `original_headline` or invalid `variants_count` (must be 5)
- `500 Internal Server Error`: OpenAI API failure
- `503 Service Unavailable`: OpenAI rate limit

**Implementation Notes:**
- Generate all 5 variants in single API call (already implemented in service)
- Use OpenAI `gpt-4o` model (already configured in service)
- Temperature: `0.8` (higher for diversity) ✅
- Max tokens: `150` (enough for 5 headlines) ✅
- Timeout: 10s (fail fast) ✅

### OpenAI Service Usage

[Source: backend/src/services/openai.service.ts:261-365]

**Function Signature:**
```typescript
async function generateVariants(
  original_headline: string,
  variants_count: number = 5
): Promise<{ variants: string[]; latency_ms: number }>
```

**Built-in Validation:**
- Validates `original_headline` is not empty (throws Error if missing)
- Validates `variants_count` is exactly 5 (throws Error if not 5)
- **Note:** Currently only supports variants_count=5

**Built-in Error Handling:**
- Returns user-friendly error messages
- Handles 401 auth errors: "OpenAI API authentication failed. Check your API key."
- Handles 429 rate limits: "OpenAI API rate limit exceeded. Please try again later."
- Handles timeouts: "OpenAI API request timeout after Xms"
- Generic errors: "OpenAI API error after 2 attempts: [message]"

**Built-in Retry Logic:**
- Automatically retries once on failure (2 total attempts)
- Does not retry on auth errors or rate limits

**Built-in Parsing & Validation:**
- Parses response in multiple formats:
  - JSON array: `["headline1", "headline2", ...]`
  - Numbered list: `1. headline1\n2. headline2\n...`
  - Plain lines (fallback)
- Validates all variants are max 30 characters
- Deduplicates variants (case-insensitive)
- Ensures exactly 5 unique variants returned
- Removes quotes and numbering from variants

**Usage in Route Handler:**
```typescript
import { generateVariants } from '../services/openai.service';

// In route handler
router.post('/variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const { original_headline, variants_count = 5 } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate variants_count (service only supports 5)
    if (variants_count !== 5) {
      res.status(400).json({
        error: 'variants_count must be 5 (only 5 variants supported)',
        code: 'INVALID_VARIANTS_COUNT'
      });
      return;
    }

    // Call service (handles validation, OpenAI API call, retry, parsing, validation)
    const result = await generateVariants(original_headline, variants_count);

    // Return result
    res.json(result);

    // Log success
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/variants 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/variants ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});
```

### Prompt Template (Already Implemented)

[Source: backend/src/services/prompts.service.ts:35-56]

The `VARIANTS_PROMPT` template is already implemented and handles:
- Requesting 5 distinct alternatives
- Max 30 character limit enforcement
- Different angles/tones (urgency, value, social proof, curiosity, benefit)
- Semantic relevance to original
- JSON array output format

**No changes needed to prompts for this story.**

### File Locations

[Source: docs/architecture/source-tree.md:30-44]

**Files to Modify:**
- `backend/src/routes/api.ts` - Add POST /variants route handler

**Existing Files to Import From:**
- `backend/src/services/openai.service.ts` - Import generateVariants()

**No New Files Needed** - OpenAI service and prompts already exist

### Request Logging Pattern

[Source: backend/src/routes/api.ts:39-43, 81-83]

**Existing Pattern (Use Same Style):**
```typescript
const startTime = Date.now();

// ... route logic ...

const latency = Date.now() - startTime;
const timestamp = new Date().toISOString();
console.log(`[${timestamp}] POST /api/variants 200 ${latency}ms`);
```

**Format:** `[ISO_TIMESTAMP] METHOD PATH STATUS_CODE LATENCY_MS`

### Error Handling Pattern

[Source: backend/src/routes/api.ts:85-97, docs/architecture/api-specifications.md:264-267]

**Route Handler Error Handling:**
```typescript
router.post('/variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const { original_headline, variants_count = 5 } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate variants_count
    if (variants_count !== 5) {
      res.status(400).json({
        error: 'variants_count must be 5 (only 5 variants supported)',
        code: 'INVALID_VARIANTS_COUNT'
      });
      return;
    }

    // Call OpenAI service
    const result = await generateVariants(original_headline, variants_count);

    // Success response
    res.json(result);

    // Log success
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/variants 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/variants ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});
```

### Performance Requirements

[Source: docs/architecture/api-specifications.md:238, Epic 3:195]

**Latency Target:** < 5s

**Expected Performance:**
- OpenAI API typically responds in 2-4s for 5 completions
- Total request latency should be < 5s
- 10s timeout configured as fail-safe

**If latency exceeds target:**
- Log warning if latency >= 5s
- OpenAI timeout will trigger at 10s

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
   - POST /api/variants without `original_headline`
   - Verify 400 error with "original_headline is required" message

2. **Invalid variants_count Test (400 Error):**
   - POST /api/variants with `variants_count` != 5 (e.g., 3, 10)
   - Verify 400 error with "variants_count must be 5" message

3. **Valid Request Test (Default variants_count):**
   - POST /api/variants with `original_headline` only (no variants_count)
   - Verify 200 response with `variants` array containing 5 headlines
   - Verify response includes `latency_ms` field
   - Verify all variants are different from original
   - Verify all variants are different from each other
   - Verify all variants are max 30 characters

4. **Valid Request Test (Explicit variants_count=5):**
   - POST /api/variants with both fields
   - Verify 200 response with 5 variants

5. **Performance Validation:**
   - Verify latency < 5s in console logs
   - Test multiple requests to ensure consistent performance

6. **Variety Test:**
   - Send different original_headlines
   - Verify variants explore different angles (urgency, value, curiosity, etc.)

**Expected Results:**
- ✅ Missing field returns 400 with clear error message
- ✅ Invalid variants_count returns 400
- ✅ Valid request returns 200 with 5 distinct variants and latency
- ✅ All variants are distinct from original
- ✅ All variants are distinct from each other
- ✅ All variants respect 30 character limit
- ✅ Latency < 5s
- ✅ Variants show variety across different angles

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created with full technical context from architecture docs | Bob (Scrum Master) |
| 2025-11-05 | 1.1 | Implementation completed - POST /api/variants endpoint added and tested | James (Dev Agent) |

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

None - No issues encountered during implementation

### Completion Notes List

**Implementation Summary:**
- Added POST /api/variants route handler to backend/src/routes/api.ts
- Imported generateVariants from openai.service (existing service already implemented)
- Implemented request validation for required fields and variants_count
- Added error handling for rate limits (503) and API failures (500)
- Added request logging with ISO timestamp and latency tracking

**Test Results:**

**Test 1 - Missing original_headline:** PASS
- Returns 400 with error: "original_headline is required"

**Test 2 - Invalid variants_count:** PASS
- Returns 400 with error: "variants_count must be 5 (only 5 variants supported)"

**Test 3 - Valid request (default variants_count):** PASS
- Input: "Buy Now and Save 20%"
- Output: 5 distinct variants, all < 30 characters
- Latency: 2130ms (< 5s target)
- All variants different from original and each other

**Test 4 - Valid request (explicit variants_count=5):** PASS
- Input: "Shop Summer Sale"
- Output: 5 distinct variants
- Latency: 1504ms (< 5s target)

**Test 5 - Variety test:** PASS
- Input: "Free Shipping Today"
- Output: 5 variants showing different angles (urgency, value, social proof, curiosity, benefit)
- Latency: 1012ms (< 5s target)

**Performance:**
- All requests completed in < 5s (target met)
- Average latency: ~1.5s
- Server logging confirmed proper request tracking

**All Acceptance Criteria Met:**
- AC1: Endpoint accepts original_headline and variants_count (default 5) ✅
- AC2: Calls OpenAI API to generate 5 alternatives ✅
- AC3: Returns correct response format ✅
- AC4: All variants are semantically related and distinct ✅
- AC5: Latency < 5s ✅

### File List

**Modified:**
- backend/src/routes/api.ts (added POST /variants route handler)

## QA Results

*This section will be populated by QA Agent after story completion*
