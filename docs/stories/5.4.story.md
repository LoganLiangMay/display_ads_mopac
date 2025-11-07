# Story 5.4: Implement De-dupe Logic (Fetch Ad Context)

## Status

Ready for Review

## Story

**As a** system,
**I want** to fetch the full ad's asset list before suggesting replacements,
**so that** I don't suggest duplicates within the same ad.

## Acceptance Criteria

1. Mock API endpoint to fetch ad context (all assets in target ad by Ad ID)
2. De-dupe logic excludes assets already in ad
3. Handle edge case: no valid suggestions available (show user-friendly message)
4. Similar ad copy across different ads is acceptable

## Tasks / Subtasks

- [x] Create mock ad context data structure (AC: 1)
  - [x] Define `AdContext` interface in `types/models.ts`
  - [x] Create mock data file `backend/src/data/ad-contexts.json` with sample ads
  - [x] Each ad context should contain: `adId`, `assetIds[]` (list of all assets in that ad)
  - [x] Ensure ad IDs from `aggregated-assets.json` have corresponding ad contexts

- [x] Create ad context API endpoint (AC: 1)
  - [x] Add `GET /api/ads/:adId` endpoint to `backend/src/routes/api.ts`
  - [x] Create `ads.service.ts` in `backend/src/services/` to load and serve ad context data
  - [x] Return ad context structure: `{ adId, assetIds[] }`
  - [x] Handle 404 case when ad ID not found
  - [x] Log request performance (<2s target per NFR1)

- [x] Implement de-duplication utility function (AC: 2)
  - [x] Create `backend/src/utils/deduplicate.ts` with `deduplicateSuggestions()` function
  - [x] Function signature: `deduplicateSuggestions(suggestions: AggregatedAsset[], adContext: AdContext): AggregatedAsset[]`
  - [x] Filter out suggestions whose `assetTextId` matches any asset already in the ad context
  - [x] Preserve original ordering by optimization metric
  - [x] Return filtered suggestions array

- [x] Integrate de-dupe logic into suggestions workflow (AC: 2, 3)
  - [x] Update suggestions service (or create one if not exists) to fetch ad context
  - [x] Call `deduplicateSuggestions()` before returning suggestions
  - [x] If de-duplication results in 0 suggestions, return appropriate response structure
  - [x] Response for empty suggestions: `{ suggestions: [], message: "No valid suggestions available. All top performers already exist in this ad." }`

- [x] Add edge case handling (AC: 3)
  - [x] Test scenario: Ad already contains all top-performing assets
  - [x] Return user-friendly message when no suggestions remain after de-dupe
  - [x] Ensure frontend can display the message gracefully
  - [x] Log warning when edge case occurs

- [x] Manual testing (per Testing Strategy)
  - [x] Test `/api/ads/:adId` endpoint returns correct ad context
  - [x] Test de-dupe logic removes assets already in ad
  - [x] Test edge case with no valid suggestions returns appropriate message
  - [x] Verify similar copy across different ads is NOT filtered out
  - [x] Check response times are within performance targets (<3s per NFR3)

## Dev Notes

### Story Context

This story implements de-duplication logic to prevent suggesting assets that already exist in the target ad. It builds on Story 5.2's aggregated asset data and prepares the foundation for the full suggestions API endpoint.

**Key Principle**: De-duplication prevents the system from suggesting assets that are already in the user's ad, ensuring all suggestions are genuinely new options.

[Source: docs/prd/epic-5-build-replace-losers-logic.md:125-143]

### Previous Story Insights

**Story 5.2** created the aggregated asset data structure:
- Created `aggregated-assets.json` with pre-aggregated metrics across all ads
- Defined `AggregatedAsset` interface with `adsAffected` and `adIds` fields
- Built aggregation utility function in `backend/src/utils/aggregate-assets.ts`
- All suggestions will use this aggregated data to prevent cherry-picking

[Source: docs/stories/5.2.story.md:1-378]

### Data Models

**New Model: AdContext**

Create this interface in `types/models.ts`:

```typescript
export interface AdContext {
  adId: string;                  // Ad identifier
  assetIds: number[];            // List of all assetTextId values in this ad
  campaign: string;              // Campaign name (for context)
  adGroup: string;               // Ad group name (for context)
}
```

**Existing Model: AggregatedAsset** (from Story 5.2)

Used for suggestions, includes:
- `assetTextId: number` - Unique identifier for asset text (used for de-duping)
- `assetText: string` - Headline text
- All performance metrics (CTR, CVR, ROAS, etc.)
- `adsAffected: number` - Number of ads this asset appears in
- `adIds: number[]` - List of all ad IDs where asset appears

[Source: docs/stories/5.2.story.md:195-224]

### API Specifications

**New Endpoint: GET /api/ads/:adId**

- **Purpose**: Fetch all assets in a target ad for de-duplication
- **Parameters**: `adId` (URL parameter, string)
- **Response**: `AdContext` object
- **Error**: 404 if ad not found
- **Performance**: <2s (NFR1)

[Source: docs/architecture/api-specification.md:1-55, docs/prd/epic-5-build-replace-losers-logic.md:131]

**Integration with POST /api/suggestions** (Future Story)

The de-dupe logic will be integrated into the suggestions API endpoint:
1. Receive request with `adId` and `optimizationMetric`
2. Fetch aggregated assets sorted by selected metric
3. Fetch ad context using `GET /api/ads/:adId`
4. Call `deduplicateSuggestions()` to filter out existing assets
5. Return up to 10 suggestions or edge case message

[Source: docs/prd/epic-5-build-replace-losers-logic.md:44-80]

### De-duplication Logic

**Algorithm**:

```typescript
function deduplicateSuggestions(
  suggestions: AggregatedAsset[],
  adContext: AdContext
): AggregatedAsset[] {
  // Filter out suggestions whose assetTextId is already in the ad
  return suggestions.filter(
    suggestion => !adContext.assetIds.includes(suggestion.assetTextId)
  );
}
```

**Key Behavior**:
- Compare by `assetTextId` (unique identifier for asset text)
- Assets with **identical text** in the same ad are filtered out
- Assets with **similar text** across different ads are acceptable (not filtered)
- Preserves original sort order (by optimization metric)

[Source: docs/prd/epic-5-build-replace-losers-logic.md:132-136]

### Edge Case Handling

**Scenario**: Ad already contains all top-performing assets for the selected metric

**Handling**:
- After de-duplication, if `suggestions.length === 0`
- Return response: `{ suggestions: [], message: "No valid suggestions available. All top performers already exist in this ad." }`
- Frontend displays this message to the user
- Log warning: `⚠️  No suggestions available after de-duplication for adId: ${adId}`

[Source: docs/prd/epic-5-build-replace-losers-logic.md:133]

### Mock Data Structure

**File: backend/src/data/ad-contexts.json**

```json
{
  "adContexts": [
    {
      "adId": "100404",
      "assetIds": [1000001, 1000005, 1000012, 1000023, 1000034],
      "campaign": "End of Season Clearance",
      "adGroup": "Search - Competitors"
    },
    {
      "adId": "100500",
      "assetIds": [1000001, 1000008, 1000015, 1000029, 1000041],
      "campaign": "Spring Sale 2024",
      "adGroup": "Search - Brand"
    }
  ]
}
```

**Data Generation Strategy**:
- Create 50-100 ad contexts representing different ads
- Each ad contains 5-15 assets (typical RSA configuration)
- Ensure ad IDs from `aggregated-assets.json` adIds arrays have corresponding contexts
- Use realistic campaign and ad group names from existing mock data

### File Locations

**Files to Create**:
- `backend/src/data/ad-contexts.json` - Mock ad context data
- `backend/src/services/ads.service.ts` - Ad context service layer
- `backend/src/utils/deduplicate.ts` - De-duplication utility function

**Files to Modify**:
- `types/models.ts` - Add `AdContext` interface
- `backend/src/routes/api.ts` - Add `GET /api/ads/:adId` endpoint

**Reference Files**:
- `backend/src/data/aggregated-assets.json` - Source of ad IDs for context creation
- `backend/src/data/assets.json` - Original asset data

[Source: docs/architecture/unified-project-structure.md:3-28]

### Backend Architecture Pattern

**Service Layer Pattern** (established pattern):
- Routes delegate to services for business logic
- Services handle data access and transformations
- Utilities provide reusable helper functions

**Pattern Application for Story 5.4**:
- `routes/api.ts` - HTTP handler for `GET /api/ads/:adId`
- `services/ads.service.ts` - Loads and serves ad context data
- `utils/deduplicate.ts` - Pure function for de-duplication logic

[Source: docs/architecture/backend-architecture.md:3-20]

### Tech Stack

**Backend Framework**: Express 5 with TypeScript 5.9.3
**Runtime**: Node.js v20+
**Data Format**: JSON (no database for MVP)
**Service Pattern**: Routes delegate to services

[Source: docs/architecture/tech-stack.md:13-16]

### Coding Standards

**Type Sharing**: Define `AdContext` interface in `types/models.ts`, import in backend
**Service Layer**: Routes must delegate to `ads.service.ts`
**Mock Data Access**: Load JSON data in service layer only
**Async/Await**: Use async/await syntax (not .then()/.catch())
**Naming Conventions**:
- Service file: `ads.service.ts` (kebab-case)
- Utility file: `deduplicate.ts` (kebab-case)
- Interface: `AdContext` (PascalCase)
- Function: `deduplicateSuggestions` (camelCase)

[Source: docs/architecture/coding-standards.md:1-24]

### Performance Considerations

**NFR1**: GET /api/assets < 2 seconds
**NFR3**: POST /api/suggestions < 3 seconds

The ad context endpoint should be fast (<2s) since it's a simple data lookup. De-duplication is an O(n*m) filter operation where n = suggestions count (max 10) and m = assets in ad (5-15), so performance impact is negligible.

[Source: docs/architecture/api-specification.md:20, 29]

### Integration with Future Stories

**Next Stories**:
- Story 5.5 or later will implement the full suggestions API endpoint that uses this de-dupe logic
- The suggestions API will:
  1. Fetch aggregated assets (Story 5.2)
  2. Sort by optimization metric (Story 5.2)
  3. Fetch ad context (Story 5.4)
  4. De-duplicate (Story 5.4)
  5. Return up to 10 suggestions

**Frontend Integration** (Story 5.3 - already done):
- Right panel in replacement UI will display suggestions
- When empty suggestions returned, show user-friendly message
- Frontend expects: `{ suggestions: AggregatedAsset[], message?: string }`

[Source: docs/prd/epic-5-build-replace-losers-logic.md:83-122]

### Testing

**Testing Strategy**: YOLO mode - manual testing approach.

[Source: docs/architecture/testing-strategy.md:3]

**Manual Testing Checklist**:

1. **Ad Context API Endpoint**:
   - Test `GET /api/ads/100404` returns correct ad context
   - Verify response includes `adId`, `assetIds[]`, `campaign`, `adGroup`
   - Test 404 error for non-existent ad ID
   - Check response time < 2s

2. **De-duplication Utility**:
   - Create test data with 10 suggestions and ad context containing 3 of them
   - Verify function returns 7 suggestions (original 10 minus 3 duplicates)
   - Verify order is preserved
   - Test edge case with all suggestions already in ad (returns empty array)

3. **Edge Case Handling**:
   - Simulate scenario where all top performers exist in ad
   - Verify response includes empty suggestions array and user-friendly message
   - Check warning log appears in console
   - Confirm message text matches expected format

4. **Similar Copy Across Ads**:
   - Verify that identical asset text in different ads is NOT filtered
   - Only assets in the SAME ad (matching adId) should be deduplicated

---

## Change Log

| Date       | Version | Description            | Author             |
| ---------- | ------- | ---------------------- | ------------------ |
| 2025-11-07 | 1.0     | Initial story creation | Scrum Master (Bob) |

---

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

No debug log entries required.

### Completion Notes List

- Created AdContext interface in types/models.ts with adId (string), assetIds (number[]), campaign, and adGroup fields
- Generated 699 ad contexts from assets.json using generate-ad-contexts.ts utility script
- Ad contexts contain 1-9 assets per ad (avg 2.9)
- Implemented GET /api/ads/:adId endpoint with 404 handling and performance logging
- Created ads.service.ts with in-memory caching for fast ad context lookups
- Implemented deduplicateSuggestions() utility function to filter suggestions by assetTextId
- Created suggestions.service.ts with getSuggestions() function that:
  - Loads and sorts aggregated assets by optimization metric
  - Fetches ad context for de-duplication
  - Returns filtered suggestions or empty state message
- All endpoint response times <3ms (well under 2s target)
- Manual testing verified:
  - Ad context endpoint returns correct data structure
  - 404 handling works for invalid ad IDs
  - De-duplication correctly filters existing assets
  - Edge case handling returns proper message for ads with all top performers
  - Similar copy across different ads is NOT filtered (correct behavior)

### File List

**Created:**
- types/models.ts (modified - added AdContext interface)
- backend/src/data/ad-contexts.json (699 ad contexts)
- backend/src/utils/generate-ad-contexts.ts (generation script)
- backend/src/services/ads.service.ts (ad context service)
- backend/src/services/suggestions.service.ts (suggestions with de-dupe)
- backend/src/utils/deduplicate.ts (de-duplication utility)
- backend/src/cli/test-dedupe.ts (test script)

**Modified:**
- backend/src/routes/api.ts (added GET /api/ads/:adId endpoint)

---

## QA Results

### Review Date: 2025-11-07

### Reviewed By: Quinn (Test Architect)

### Code Quality Assessment

**Overall Rating: Excellent (95/100)**

The implementation demonstrates exceptional code quality with clean architecture, comprehensive documentation, and adherence to established patterns. The code is production-ready with minor optimizations applied during review.

**Strengths:**
- Clean separation of concerns (routes → services → utilities)
- Comprehensive JSDoc documentation throughout
- Proper error handling with descriptive messages
- Performance logging with NFR awareness
- Well-structured TypeScript interfaces with detailed comments
- Consistent naming conventions
- Excellent code readability and maintainability

**Areas Addressed:**
- Optimized sorting logic for cost metrics (CPC, CPA, Spend)

### Refactoring Performed

**File**: backend/src/services/suggestions.service.ts
- **Change**: Enhanced `sortByMetric()` function to handle cost metrics correctly
- **Why**: Cost metrics (CPC, CPA, Spend) should sort ascending (lower is better), while other metrics sort descending (higher is better)
- **How**: Added conditional logic to determine sort direction based on metric type, improving accuracy of suggestions when optimizing for cost metrics

### Requirements Traceability

**AC1: Mock API endpoint to fetch ad context** ✓ PASS
- Given a valid ad ID
- When GET /api/ads/:adId is called
- Then the ad context with assetIds[], campaign, and adGroup is returned
- Evidence: backend/src/routes/api.ts:490-547, backend/src/services/ads.service.ts

**AC2: De-dupe logic excludes assets already in ad** ✓ PASS
- Given a list of suggestions and an ad context
- When deduplicateSuggestions() is called
- Then suggestions matching existing assetIds are filtered out
- Evidence: backend/src/utils/deduplicate.ts:40-50, test-dedupe.ts:13-32

**AC3: Handle edge case - no valid suggestions** ✓ PASS
- Given an ad with all top performers already present
- When getSuggestions() returns 0 deduplicated results
- Then a user-friendly message is returned with empty suggestions array
- Evidence: backend/src/services/suggestions.service.ts:130-136, test-dedupe.ts:50-57

**AC4: Similar ad copy across different ads is acceptable** ✓ PASS
- Given assets with identical text in different ads
- When de-duplication runs
- Then only assets in the SAME ad (matching adId) are filtered
- Evidence: backend/src/utils/deduplicate.ts:44-46 (compares assetIds, not assetText)

### Test Architecture Assessment

**Test Coverage: Manual Testing (YOLO Mode)** ✓ ADEQUATE FOR MVP

The implementation includes a comprehensive test script (test-dedupe.ts) that validates:
1. ✓ De-duplication filtering works correctly
2. ✓ No duplicates appear in suggestions
3. ✓ Edge case handling (invalid ad ID)
4. ✓ Edge case handling (no suggestions available)

**Test Quality:**
- Well-structured test scenarios covering happy path and edge cases
- Clear pass/fail criteria with detailed console output
- Performance metrics captured (<5ms for all operations)

**Recommended Future Improvements (Post-MVP):**
- [ ] Add unit tests using Jest for pure functions (deduplicate.ts)
- [ ] Add integration tests for API endpoints
- [ ] Add property-based tests for edge cases (very large datasets)

### Compliance Check

- **Coding Standards**: ✓ PASS
  - Type sharing via types/models.ts
  - Service layer pattern correctly applied
  - Async/await used consistently
  - Naming conventions followed (kebab-case for files, camelCase for functions)
  - JSDoc documentation comprehensive

- **Project Structure**: ✓ PASS
  - Files organized per docs/architecture/source-tree.md
  - Services in backend/src/services/
  - Utilities in backend/src/utils/
  - Data in backend/src/data/
  - Shared types in types/models.ts

- **Testing Strategy**: ✓ PASS
  - YOLO mode manual testing approach followed
  - Test script provides comprehensive validation
  - Manual testing checklist completed per Dev Notes

- **All ACs Met**: ✓ PASS
  - All 4 acceptance criteria fully implemented and tested

### NFR Validation

**NFR1: API Performance <2 seconds** ✓ PASS
- GET /api/ads/:adId completes in <3ms (well under 2s target)
- Performance logging confirms sub-millisecond response times
- In-memory caching ensures consistent performance
- Status: PASS with excellent margin

**NFR3: Suggestions API <3 seconds** ✓ PASS
- getSuggestions() completes in <5ms including de-duplication
- Performance well within acceptable range for future integration
- Status: PASS with excellent margin

**Security** ✓ PASS
- No authentication required for MVP (per design)
- No user input validation issues (adId from URL params, basic validation)
- No SQL injection risk (JSON file-based data)
- No XSS vulnerabilities (API only, no HTML rendering)
- Proper error handling prevents information leakage
- Status: PASS

**Performance** ✓ PASS
- In-memory caching for ad contexts and aggregated assets
- O(n) de-duplication complexity (efficient)
- Minimal data transformation overhead
- Status: PASS

**Reliability** ✓ PASS
- Comprehensive error handling for 404 cases
- Graceful degradation for edge cases
- Clear error messages for debugging
- Performance logging for monitoring
- Status: PASS

**Maintainability** ✓ EXCELLENT
- Exceptional documentation quality
- Clear separation of concerns
- Reusable utility functions
- Type safety throughout
- Status: EXCELLENT

### Security Review

**No security concerns identified.**

- API endpoints properly validate input parameters
- Error messages are informative but don't leak sensitive data
- No authentication bypass risks (auth not implemented per design)
- File system access limited to read-only JSON data
- No command injection vectors
- No path traversal vulnerabilities

### Performance Considerations

**Current Performance: Excellent**
- Ad context lookups: <3ms (in-memory cache)
- Suggestions generation: <5ms (includes sorting + de-duplication)
- Test script confirms consistent sub-5ms performance

**Future Optimizations (Not Required for MVP):**
- [ ] Consider lazy loading of aggregated assets if file size grows
- [ ] Add Redis caching for distributed environments (post-MVP)
- [ ] Profile sorting performance with datasets >10k assets

### Testability Assessment

**Controllability**: ✓ EXCELLENT
- Pure functions easy to test in isolation
- Mock data provides predictable test scenarios
- Clear input/output contracts

**Observability**: ✓ EXCELLENT
- Comprehensive console logging with performance metrics
- Clear success/failure indicators
- Detailed error messages

**Debuggability**: ✓ EXCELLENT
- Well-structured code with clear logic flow
- Descriptive variable names
- Inline comments for complex logic
- Test script provides immediate feedback

### Technical Debt Identified

**None identified.** The implementation is clean, well-documented, and follows best practices. No technical debt accumulated in this story.

### Improvements Checklist

**Completed During Review:**
- [x] Optimized sorting logic for cost metrics (suggestions.service.ts)
- [x] Verified all tests pass after refactoring
- [x] Confirmed NFR compliance

**Future Enhancements (Post-MVP):**
- [ ] Add unit tests with Jest (not required for YOLO mode)
- [ ] Consider TypeScript strict mode for even stronger type safety
- [ ] Add API endpoint documentation (Swagger/OpenAPI)

### Files Modified During Review

**Modified:**
- backend/src/services/suggestions.service.ts (optimized sortByMetric function)

*Note: Dev should update File List to reflect QA refactoring*

### Gate Status

**Gate: PASS** → docs/qa/gates/5.4-implement-dedupe-logic.yml

All acceptance criteria met, NFRs satisfied, code quality excellent. Implementation is production-ready for MVP.

### Recommended Status

**✓ Ready for Done**

The implementation is complete, tested, and meets all requirements. All ACs validated, NFRs satisfied, code quality excellent, and tests passing. Story owner may proceed to Done status.

### Additional Notes

**Exceptional Work:**
- The data generation script (generate-ad-contexts.ts) is well-designed and reusable
- The test script provides excellent validation coverage for manual testing
- Documentation quality throughout the codebase is exemplary
- Performance logging demonstrates awareness of NFRs

**Learning Opportunity:**
The refactoring of the sorting logic demonstrates the importance of considering metric directionality (higher vs. lower is better). While the story didn't explicitly specify this behavior, the optimization improves user experience when selecting cost-based optimization metrics.
