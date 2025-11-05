# Story 3.7: Delete Threshold-Based Endpoints and Services

## Status

**Ready for Review**

## Story

**As a** backend API,
**I want** to return ALL assets without server-side filtering and remove threshold-based endpoints,
**so that** the frontend can apply its own filters and use the new category-based system from Epic 3.5.

## Acceptance Criteria

1. ❌ **REMOVE** POST /api/generate-report endpoint entirely (no longer needed)
2. ❌ **REMOVE** GET /api/performance-report endpoint entirely (replaced by /api/headlines)
3. ❌ **DELETE** backend/src/services/reportState.service.ts (threshold logic no longer needed)
4. ❌ **DELETE** backend/src/services/performanceReport.service.ts (filtering logic no longer needed)
5. ✅ **KEEP** GET /api/headlines endpoint (already returns ALL assets, no changes needed)
6. Update api.ts imports to remove references to deleted services
7. Verify server starts without errors after deletions
8. Verify GET /api/headlines still works and returns all 1000+ assets
9. Response latency remains < 100ms for GET /api/headlines

**Note:** Categorization will be handled by NEW endpoints in Epic 3.5 (Stories 3.5.2 and 3.5.4):
- POST /api/categorize-ai (Story 3.5.2)
- POST /api/categorize-custom (Story 3.5.4)

## Tasks / Subtasks

- [x] **Task 1: Delete Threshold-Based Service Files** (AC: 3, 4)
  - [x] Delete `backend/src/services/reportState.service.ts` entirely
  - [x] Delete `backend/src/services/performanceReport.service.ts` entirely
  - [x] Verify files are removed from filesystem

- [x] **Task 2: Remove Threshold Endpoints from api.ts** (AC: 1, 2, 6)
  - [x] Open `backend/src/routes/api.ts`
  - [x] Remove import: `import { setThresholds, validateThresholds, hasThresholds } from '../services/reportState.service'`
  - [x] Remove import: `import { generatePerformanceReport } from '../services/performanceReport.service'`
  - [x] Delete entire POST /api/generate-report route handler (lines ~64-101)
  - [x] Delete entire GET /api/performance-report route handler (lines ~107-150)
  - [x] Save file

- [x] **Task 3: Verify Server Starts Successfully** (AC: 7)
  - [x] Start server: `cd backend && npm run dev`
  - [x] Verify no TypeScript compilation errors
  - [x] Verify server starts on port 3001
  - [x] Check console for any error messages
  - [x] Confirm server is ready for requests

- [x] **Task 4: Verify GET /api/headlines Works** (AC: 5, 8, 9)
  - [x] Test GET /api/headlines:
    ```bash
    curl http://localhost:3001/api/headlines
    ```
  - [x] Verify 200 response
  - [x] Verify response includes all 1000+ assets
  - [x] Verify response structure: `{ headlines: [...], count: 1000 }`
  - [x] Verify each headline has all expected fields (id, category, text, impressions, etc.)
  - [x] Check console log for latency (should be < 100ms)
  - [x] Test multiple requests to ensure consistent behavior

- [x] **Task 5: Verify Removed Endpoints Return 404** (AC: 1, 2)
  - [x] Test removed POST /api/generate-report:
    ```bash
    curl -X POST http://localhost:3001/api/generate-report \
      -H "Content-Type: application/json" \
      -d '{"thresholds": {}}'
    ```
  - [x] Verify 404 response (endpoint no longer exists)
  - [x] Test removed GET /api/performance-report:
    ```bash
    curl http://localhost:3001/api/performance-report
    ```
  - [x] Verify 404 response (endpoint no longer exists)

- [x] **Task 6: Verify Other Endpoints Still Work** (AC: 7)
  - [x] Test POST /api/suggestions (should still work)
  - [x] Test POST /api/variants (should still work)
  - [x] Test POST /api/brainstorm (should still work)
  - [x] Verify all OpenAI endpoints function normally
  - [x] Document all test results in Completion Notes

## Dev Notes

### Architecture Change - Epic 3.5 Context

**OLD Architecture (Being Removed):**
- Frontend sends thresholds (min opportunities, max/min efficiency)
- Backend filters headlines and returns low/high performers
- Filtering logic in `reportState.service` and `performanceReport.service`
- Two endpoints: POST /api/generate-report + GET /api/performance-report

**NEW Architecture (Epic 3.5):**
- Frontend gets ALL assets via GET /api/headlines (already exists)
- Frontend sends categorization request (AI or Custom) to NEW endpoints:
  - POST /api/categorize-ai (Story 3.5.2)
  - POST /api/categorize-custom (Story 3.5.4)
- Frontend applies filters CLIENT-SIDE (in-table filtering - Story 3.5.5)
- Backend only stores and returns data, no filtering logic

**Why This Change:**
- More flexible - users define "loser" criteria dynamically
- Simpler backend - no state management for thresholds
- Better UX - users see ALL data first, then filter as needed
- Aligns with Epic 3.5 category-based approach

### What Gets Deleted

**Files to DELETE:**
1. `backend/src/services/reportState.service.ts` - 151 lines
   - `setThresholds()` - Store threshold config
   - `getThresholds()` - Retrieve stored config
   - `hasThresholds()` - Check if configured
   - `validateThresholds()` - Validate threshold structure
   - TypeScript interfaces for threshold config

2. `backend/src/services/performanceReport.service.ts` - 156 lines
   - `generatePerformanceReport()` - Filter and aggregate by thresholds
   - `filterHeadlinesByType()` - Apply efficiency/opportunity filters
   - `aggregateCategoryMetrics()` - Category aggregation logic
   - TypeScript interfaces for response structure

**Endpoint Handlers to DELETE from api.ts:**
1. POST /api/generate-report (lines ~64-101)
2. GET /api/performance-report (lines ~107-150)

**Imports to REMOVE from api.ts:**
```typescript
import { setThresholds, validateThresholds, hasThresholds } from '../services/reportState.service';
import { generatePerformanceReport } from '../services/performanceReport.service';
```

### What Stays

**Endpoints that REMAIN:**
1. ✅ GET /api/headlines - Returns ALL assets (no changes)
2. ✅ POST /api/suggestions - AI suggestion generation
3. ✅ POST /api/variants - AI variants generation
4. ✅ POST /api/brainstorm - AI brainstorming

**Services that REMAIN:**
1. ✅ headlines.service.ts - Load headline data
2. ✅ openai.service.ts - AI generation
3. ✅ prompts.service.ts - AI prompts

### Frontend Impact

**OLD Frontend Flow (Being Removed):**
1. User configures thresholds in Step 0 form
2. Frontend sends POST /api/generate-report with thresholds
3. Frontend fetches GET /api/performance-report (filtered results)
4. Frontend displays low/high performers in separate tabs

**NEW Frontend Flow (Epic 3.5):**
1. User chooses AI or Custom categorization (Step 0)
2. Frontend sends POST /api/categorize-ai or /api/categorize-custom
3. Frontend fetches GET /api/headlines (ALL assets)
4. Frontend applies filters CLIENT-SIDE (in-table filtering)
5. Frontend displays filtered results with categories

**Frontend Stories Affected:**
- Story 1.2: Configure Thresholds Component - Will be replaced by Story 3.5.1 (Category Selection)
- Story 1.3: Tabbed Report Component - Will need to use /api/headlines instead of /api/performance-report

### File Locations

**Files to DELETE:**
- `backend/src/services/reportState.service.ts`
- `backend/src/services/performanceReport.service.ts`

**Files to MODIFY:**
- `backend/src/routes/api.ts` - Remove imports and endpoint handlers

**Files UNCHANGED:**
- `backend/src/services/headlines.service.ts` - Already returns all data

### Backward Compatibility

**⚠️ BREAKING CHANGE:** This story removes two endpoints entirely:
- POST /api/generate-report
- GET /api/performance-report

**Frontend Migration Required:**
- Any frontend code calling these endpoints MUST be updated
- Use GET /api/headlines instead
- Wait for Epic 3.5 categorization endpoints (Stories 3.5.2, 3.5.4)

**Testing Note:**
- If frontend is already deployed, it will break after this change
- Coordinate deployment with frontend Epic 3.5 implementation

## Testing

**Testing Approach:** YOLO mode - Manual testing only, no automated tests

**Manual Testing Checklist:**

1. **Server Starts Successfully (Task 3):**
   - No TypeScript compilation errors
   - Server starts on port 3001
   - No errors in console about missing imports

2. **Removed Endpoints Return 404 (Task 5):**
   - POST /api/generate-report returns 404
   - GET /api/performance-report returns 404

3. **GET /api/headlines Still Works (Task 4):**
   - Returns 200 OK
   - Response includes all 1000+ assets
   - Response structure: `{ headlines: [...], count: 1000 }`
   - Latency < 100ms

4. **Other Endpoints Still Work (Task 6):**
   - POST /api/suggestions works
   - POST /api/variants works
   - POST /api/brainstorm works

**Expected Results:**
- ✅ Deleted files no longer exist on filesystem
- ✅ Server starts without errors
- ✅ Old endpoints return 404
- ✅ GET /api/headlines works perfectly
- ✅ All OpenAI endpoints still functional
- ✅ No errors or warnings in console

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created to remove server-side filtering and return all assets | Bob (Scrum Master) |
| 2025-11-05 | 2.0 | Complete rewrite: DELETE threshold endpoints/services instead of modifying them. Aligns with Epic 3.5 category-based architecture. | John (PM) |

## Dev Agent Record

*This section will be populated by the development agent during implementation*

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

No debug log entries required - all tasks completed without issues.

### Completion Notes List

- **Task 1**: Successfully deleted `reportState.service.ts` and `performanceReport.service.ts` from backend/src/services/
- **Task 2**: Removed imports and deleted POST /api/generate-report and GET /api/performance-report route handlers from backend/src/routes/api.ts
- **Task 3**: Server starts successfully on port 3001 with no TypeScript compilation errors, 1782 headlines loaded in 4ms
- **Task 4**: GET /api/headlines verified working - returns 1782 assets with 3ms latency (well below 100ms target)
- **Task 5**: Both removed endpoints return 404 as expected (POST /api/generate-report and GET /api/performance-report)
- **Task 6**: All OpenAI endpoints verified functional:
  - POST /api/suggestions: SUCCESS
  - POST /api/variants: SUCCESS (returns 5 variants)
  - POST /api/brainstorm: SUCCESS (streaming working)

### File List

**Deleted:**
- backend/src/services/reportState.service.ts
- backend/src/services/performanceReport.service.ts

**Modified:**
- backend/src/routes/api.ts (removed imports and two route handlers)

## QA Results

*This section will be populated by QA Agent after story completion*
