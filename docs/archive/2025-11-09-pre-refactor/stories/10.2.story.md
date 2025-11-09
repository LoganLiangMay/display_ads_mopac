# Story 10.2: Build Simple Semantic Relevance API Endpoint

## Status

Draft

## Story

**As a** system,
**I want** a dedicated API endpoint that scores semantic relevance between a target ad context and candidate suggestions,
**so that** I can filter out irrelevant suggestions before presenting them to users.

## Acceptance Criteria

1. **New API Endpoint**: `POST /api/semantic-relevance`
   - Input payload:
     ```json
     {
       "targetAdId": 123456,
       "candidateSuggestions": [
         { "assetId": 1001, "assetText": "Beach Villa with Pool" },
         { "assetId": 1002, "assetText": "Downtown Condo" }
       ]
     }
     ```
   - Output:
     ```json
     {
       "results": [
         {
           "assetId": 1001,
           "assetText": "Beach Villa with Pool",
           "relevanceScore": 95,
           "reasoning": "Highly relevant - matches beach/pool amenities",
           "redFlags": []
         },
         {
           "assetId": 1002,
           "assetText": "Downtown Condo",
           "relevanceScore": 45,
           "reasoning": "Low relevance - urban setting vs beach context",
           "redFlags": ["Location mismatch"]
         }
       ],
       "latency_ms": 1200
     }
     ```

2. **OpenAI Integration**:
   - Use existing `openai.service.ts` patterns (same as `generateSuggestion`, `generateAssetVariants`)
   - Direct OpenAI API call - no complex architecture
   - Model: `GPT_4O` (same as existing calls)
   - Temperature: `0` (deterministic scoring)
   - Max tokens: `300` (enough for analysis of multiple candidates)

3. **Semantic Analysis Logic**:
   - Fetch all headlines for `targetAdId` to understand ad context
   - Pass target ad context + candidate suggestions to OpenAI
   - Prompt: "Score each candidate suggestion (0-100) for relevance to target ad context. Consider product features, amenities, tone, and target audience."
   - Parse OpenAI response into structured relevance scores
   - Return sorted by relevance score (highest first)

4. **Red Flag Detection**:
   - Identify mismatches: specific amenities mentioned that don't match target ad
   - Flag tone mismatches (luxury vs budget, urban vs beach, etc.)
   - Return red flags as array of strings per candidate

5. **Performance Requirements**:
   - Complete in <3 seconds for 10 candidates
   - Timeout: 10 seconds (same as existing OpenAI calls)
   - Error handling: Return error if OpenAI fails, don't crash endpoint

6. **Service Layer**:
   - Create `backend/src/services/semantic.service.ts`
   - Export `scoreSemanticRelevance(targetAdId, candidates)` function
   - Follow existing service patterns (similar to `suggestions.service.ts`)

## Integration Verification

- IV1: API endpoint returns relevance scores for all candidates
- IV2: Scores are reasonable (0-100 range)
- IV3: Red flags identified correctly (test with mismatched examples)
- IV4: Endpoint completes within 3 seconds for 10 candidates
- IV5: Error handling works (test with invalid adId, empty candidates)
- IV6: OpenAI API call follows existing patterns in codebase

## Tasks / Subtasks

- [ ] **Task 1: Create semantic relevance prompt template** (AC: 2, 3, 4)
  - [ ] Add new prompt template to `backend/src/services/prompts.service.ts`
  - [ ] Name it `SEMANTIC_RELEVANCE_PROMPT`
  - [ ] Prompt should accept: target ad headlines array, candidate suggestions array
  - [ ] Prompt should request JSON output with: candidateIndex, score (0-100), reasoning, redFlags array
  - [ ] Include instructions to consider: product features, amenities, location type, tone, target audience
  - [ ] Specify score ranges: >80 highly relevant, 50-80 moderate, <50 low relevance
  - [ ] Request red flag detection for mismatches (amenities, location, tone, product type)
  - [ ] Test prompt format follows existing patterns in file (see `SUGGESTION_PROMPT`, `VARIANTS_PROMPT`)

- [ ] **Task 2: Create semantic.service.ts with core scoring function** (AC: 2, 3, 6)
  - [ ] Create new file: `backend/src/services/semantic.service.ts`
  - [ ] Import dependencies: OpenAI client from `openai.service.ts`, `MODELS`, `CONFIG`
  - [ ] Import `SEMANTIC_RELEVANCE_PROMPT` from `prompts.service.ts`
  - [ ] Import `getAssets` from `assets.service.ts` to fetch target ad headlines
  - [ ] Create interface `CandidateSuggestion` with fields: assetId (number), assetText (string)
  - [ ] Create interface `SemanticRelevanceResult` with fields: assetId, assetText, relevanceScore, reasoning, redFlags
  - [ ] Implement `scoreSemanticRelevance(targetAdId: number, candidates: CandidateSuggestion[]): Promise<{ results: SemanticRelevanceResult[], latency_ms: number }>`
  - [ ] Function logic:
    - Fetch all assets from mock data
    - Filter assets by targetAdId to get target ad headlines
    - If no headlines found, throw error "Target ad not found"
    - Build prompt using target headlines and candidates
    - Call OpenAI API with: model GPT_4O, temperature 0, max_tokens 300, timeout 10s
    - Parse JSON response from OpenAI
    - Map response to SemanticRelevanceResult array
    - Sort by relevanceScore descending
    - Return results with latency_ms
  - [ ] Error handling: wrap in try/catch, handle 401, 429, timeout errors (same pattern as `generateSuggestion`)
  - [ ] Add JSDoc comments for all functions and interfaces

- [ ] **Task 3: Create API endpoint POST /api/semantic-relevance** (AC: 1, 5)
  - [ ] Open `backend/src/routes/api.ts`
  - [ ] Import `scoreSemanticRelevance` from `semantic.service.ts`
  - [ ] Add new route: `router.post('/semantic-relevance', async (req, res) => { ... })`
  - [ ] Extract `targetAdId` and `candidateSuggestions` from request body
  - [ ] Validate inputs:
    - `targetAdId` must be a number
    - `candidateSuggestions` must be a non-empty array
    - Each candidate must have `assetId` (number) and `assetText` (string)
    - Return 400 error if validation fails
  - [ ] Call `scoreSemanticRelevance(targetAdId, candidateSuggestions)`
  - [ ] Return JSON response with results and latency_ms
  - [ ] Error handling: catch errors, return 500 with error message
  - [ ] Add request logging: log timestamp, latency, status code (follow existing pattern)

- [ ] **Task 4: Implement JSON response parsing** (AC: 3)
  - [ ] In `semantic.service.ts`, add helper function `parseOpenAIResponse(content: string): SemanticRelevanceResult[]`
  - [ ] Parse JSON from OpenAI response content
  - [ ] Validate response structure:
    - Should be array of objects
    - Each object should have: candidateIndex, score, reasoning, redFlags
  - [ ] Map candidateIndex to original candidate assetId and assetText
  - [ ] Convert score to relevanceScore (ensure 0-100 range)
  - [ ] Default redFlags to empty array if not provided
  - [ ] Handle parsing errors gracefully (throw with helpful message)

- [ ] **Task 5: Test endpoint with sample data** (AC: IV1, IV2, IV3, IV4, IV5)
  - [ ] Start backend server: `cd backend && npm start`
  - [ ] Use curl or Postman to test endpoint
  - [ ] Test 1: Valid request with 5 candidates from mock data
    - Pick a target adId with sneaker headlines (e.g., 100001)
    - Include 3 highly relevant candidates (same sneaker type)
    - Include 2 irrelevant candidates (different sneaker type)
    - Verify relevance scores reflect semantic similarity
    - Verify red flags detected for mismatches
  - [ ] Test 2: Invalid targetAdId
    - Send request with non-existent adId (e.g., 999999)
    - Verify 500 error with "Target ad not found" message
  - [ ] Test 3: Empty candidates array
    - Send request with empty candidateSuggestions array
    - Verify 400 error with validation message
  - [ ] Test 4: Invalid candidate structure
    - Send candidate missing assetText field
    - Verify 400 error with validation message
  - [ ] Test 5: Performance check
    - Send request with 10 candidates
    - Verify response completes in <3 seconds
    - Check latency_ms in response
  - [ ] Document test results in debug log or completion notes

- [ ] **Task 6: Add TypeScript type definitions** (AC: 1, 6)
  - [ ] Open `types/models.ts`
  - [ ] Add interface `SemanticRelevanceRequest`:
    ```typescript
    export interface SemanticRelevanceRequest {
      targetAdId: number;
      candidateSuggestions: {
        assetId: number;
        assetText: string;
      }[];
    }
    ```
  - [ ] Add interface `SemanticRelevanceResponse`:
    ```typescript
    export interface SemanticRelevanceResponse {
      results: {
        assetId: number;
        assetText: string;
        relevanceScore: number;
        reasoning: string;
        redFlags: string[];
      }[];
      latency_ms: number;
    }
    ```
  - [ ] Import and use these types in `semantic.service.ts` and `api.ts`
  - [ ] Verify TypeScript compilation passes: `npx tsc --noEmit` in backend directory

## Dev Notes

### Previous Story Insights

**From Story 10.1** (Unify Mock Data to Single Product Type):
- Story 10.1 is currently in Draft status (not Done)
- Mock data is being unified to sneakers product vertical
- Headlines will be contextually coherent within same adId (e.g., all about running shoes)
- 10-15 distinct product features will repeat across dataset to enable semantic testing
- Expected semantic match examples documented in Story 10.1:
  - High relevance: "Running Shoes - Lightweight" ↔ "Cushioned Running Sneakers" (>80 score)
  - Medium relevance: "Running Shoes - Lightweight" ↔ "Athletic Training Shoes" (50-80 score)
  - Low relevance: "Running Shoes - Lightweight" ↔ "Casual Lifestyle Sneakers" (<50 score)
- This story assumes Story 10.1 is complete (mock data is sneaker-themed)

**From Story 9.6** (Ad Variation Modal):
- No relevant insights for semantic API implementation

### Current OpenAI Service Implementation

**Location**: `backend/src/services/openai.service.ts` [Source: backend/src/services/openai.service.ts:1-84]

**Existing Patterns to Follow**:

1. **OpenAI Client Initialization** (lines 59-75):
   - Client is already initialized and exported as `openai`
   - API key validation handled by `validateApiKey()` function
   - No need to re-initialize client in semantic.service.ts - just import it

2. **Configuration Constants** (lines 11-23):
   - `MODELS.GPT_4O = 'gpt-4o-2024-11-20'` - Use this model
   - `CONFIG.temperature = 0` - Use for deterministic results
   - `CONFIG.max_tokens = 100` - Default, override to 300 for semantic analysis
   - `CONFIG.timeout = 10000` - 10 second timeout

3. **Error Handling Pattern** (lines 133-151):
   ```typescript
   try {
     const response = await openai.chat.completions.create({ ... }, { timeout: CONFIG.timeout });
     const latency_ms = Date.now() - startTime;
     return { result, latency_ms };
   } catch (error: any) {
     if (error?.status === 401) throw new Error('OpenAI API authentication failed...');
     if (error?.status === 429) throw new Error('OpenAI API rate limit exceeded...');
     if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout'))
       throw new Error(`OpenAI API request timeout after ${latency_ms}ms`);
     throw new Error(`OpenAI API error: ${error?.message || 'Unknown error'}`);
   }
   ```

4. **Example: generateSuggestion() Function** (lines 85-152):
   - Imports prompt template from `prompts.service.ts`
   - Validates input parameters
   - Tracks latency with startTime/endTime
   - Calls `openai.chat.completions.create()` with model, temperature, max_tokens, messages
   - Extracts response: `response.choices[0]?.message?.content?.trim()`
   - Returns object with result and latency_ms
   - Follow this exact pattern for semantic.service.ts

### Semantic Relevance Prompt Design

**Prompt Requirements** [Source: docs/prd/epic-10-semantic-relevance-layer.md:179-209]:

```
You are analyzing ad copy relevance for sneaker advertising.

TARGET AD CONTEXT:
- Ad ID: {adId}
- Existing Headlines:
  1. "{headline1}"
  2. "{headline2}"
  3. "{headline3}"

CANDIDATE SUGGESTIONS:
1. "{candidate1Text}"
2. "{candidate2Text}"
3. "{candidate3Text}"

TASK: Score each candidate (0-100) for relevance to target ad context.
Consider: product features, amenities, location type, tone, target audience.

Return JSON array:
[
  {
    "candidateIndex": 1,
    "score": 95,
    "reasoning": "Highly relevant - matches beach, luxury, pool amenities",
    "redFlags": []
  },
  ...
]
```

**Implementation in prompts.service.ts**:
- Create function `SEMANTIC_RELEVANCE_PROMPT(targetAdId, targetHeadlines, candidates)`
- Format target headlines as numbered list
- Format candidates as numbered list
- Request JSON output with specific structure
- Include scoring guidance: >80 highly relevant, 50-80 moderate, <50 low
- Specify red flag categories: amenity mismatch, location mismatch, tone mismatch, product type mismatch

### Data Models

**Asset Interface** [Source: types/models.ts, docs/architecture/data-models.md:20-48]
```typescript
export interface Asset {
  id: string;                    // UUID
  assetText: string;             // Headline text (max 30 chars)
  assetType: 'Headline' | 'Description';
  adId: string;                  // Primary Ad ID
  // ... performance metrics omitted for brevity
}
```

**New Interfaces for Semantic Service** (to be added to types/models.ts):
```typescript
export interface SemanticRelevanceRequest {
  targetAdId: number;
  candidateSuggestions: {
    assetId: number;
    assetText: string;
  }[];
}

export interface SemanticRelevanceResponse {
  results: {
    assetId: number;
    assetText: string;
    relevanceScore: number;
    reasoning: string;
    redFlags: string[];
  }[];
  latency_ms: number;
}
```

### API Endpoint Specification

**Endpoint**: `POST /api/semantic-relevance` [Source: docs/prd/epic-10-semantic-relevance-layer.md:98-130]

**Request Body**:
```json
{
  "targetAdId": 123456,
  "candidateSuggestions": [
    { "assetId": 1001, "assetText": "Beach Villa with Pool" },
    { "assetId": 1002, "assetText": "Downtown Condo" }
  ]
}
```

**Response Body**:
```json
{
  "results": [
    {
      "assetId": 1001,
      "assetText": "Beach Villa with Pool",
      "relevanceScore": 95,
      "reasoning": "Highly relevant - matches beach/pool amenities",
      "redFlags": []
    }
  ],
  "latency_ms": 1200
}
```

**Validation Rules**:
- targetAdId: required, must be number
- candidateSuggestions: required, must be non-empty array
- Each candidate: must have assetId (number) and assetText (string)

**Error Responses**:
- 400: Invalid request (missing fields, wrong types, empty array)
- 500: OpenAI API error, target ad not found, parsing error

### File Locations

[Source: docs/architecture/unified-project-structure.md]
- **New service file**: `backend/src/services/semantic.service.ts` (create new)
- **Prompt template**: `backend/src/services/prompts.service.ts` (add new prompt)
- **API route**: `backend/src/routes/api.ts` (add new endpoint)
- **Type definitions**: `types/models.ts` (add new interfaces)
- **OpenAI service**: `backend/src/services/openai.service.ts` (import from, no changes)
- **Assets service**: `backend/src/services/assets.service.ts` (import getAssets function)

### Testing

**Manual Testing Checklist** [Source: docs/architecture/testing-strategy.md]
- Start backend server: `cd backend && npm start`
- Test with valid request (10 candidates)
- Test with invalid targetAdId
- Test with empty candidates array
- Test with invalid candidate structure
- Verify response times <3 seconds
- Check relevance scores are reasonable (0-100)
- Verify red flags detected correctly
- Test error handling for OpenAI API failures

**Test Data Requirements**:
- Use mock data from `backend/src/data/assets.json`
- Assumes Story 10.1 complete (sneaker-themed headlines)
- Pick target adId with cohesive sneaker headlines
- Include highly relevant candidates (same sneaker type)
- Include irrelevant candidates (different sneaker type)

### Technical Constraints

[Source: docs/architecture/tech-stack.md, docs/architecture/coding-standards.md]
- **TypeScript**: 5.9.3
- **Node.js**: v20+ recommended
- **OpenAI SDK**: ^6.8.0
- **Express**: ^5.1.0
- **Async/Await**: Use async/await, not .then()/.catch()
- **Service Layer**: Routes delegate to services (no business logic in routes)
- **Type Sharing**: Define types in `types/models.ts`, import everywhere
- **Error Handling**: Use standard Express error handler middleware
- **API Error Handling**: Catch errors, return 400/500 with JSON error messages

### Performance Requirements

[Source: docs/prd/epic-10-semantic-relevance-layer.md:153-154]
- Complete in <3 seconds for 10 candidates
- Timeout: 10 seconds (same as existing OpenAI calls)
- Track and return latency_ms in response

### Integration Notes

**Story Dependencies**:
- Story 10.1 (Unify Mock Data) should be complete before implementation
- If Story 10.1 is incomplete, this story can still be implemented but testing will be harder without cohesive sneaker data

**Future Integration** (Story 10.3):
- This endpoint will be called from `/api/suggestions` endpoint to re-rank suggestions
- Response format designed for easy integration with suggestions service
- Latency tracking enables performance monitoring when integrated

### Example Semantic Match Testing

[Source: docs/stories/10.1.story.md:356-371]

**High Relevance Examples** (expected scores >80):
- Target: "Running Shoes - Lightweight" → Suggestion: "Cushioned Running Sneakers"
- Target: "Basketball High-Tops" → Suggestion: "Performance Basketball Shoes"
- Target: "Trail Runners - Durable" → Suggestion: "Waterproof Trail Running Shoes"

**Medium Relevance Examples** (expected scores 50-80):
- Target: "Running Shoes - Lightweight" → Suggestion: "Athletic Training Shoes"
- Target: "Basketball High-Tops" → Suggestion: "High-Top Sneakers"
- Target: "Casual Sneakers" → Suggestion: "Lifestyle Shoes"

**Low Relevance Examples** (expected scores <50):
- Target: "Running Shoes - Lightweight" → Suggestion: "Casual Lifestyle Sneakers"
- Target: "Basketball High-Tops" → Suggestion: "Slip-On Casual Shoes"
- Target: "Trail Runners - Durable" → Suggestion: "Retro Fashion Sneakers"

**Red Flag Examples**:
- Product type mismatch: Running shoes ↔ Casual sneakers
- Feature mismatch: Lightweight ↔ Heavy-duty
- Activity mismatch: Performance sports ↔ Lifestyle casual
- Tone mismatch: Technical/performance ↔ Fashion/style

## Change Log

| Date       | Version | Description              | Author            |
|------------|---------|--------------------------|-------------------|
| 2025-11-07 | 1.0     | Initial story creation   | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

_To be populated by Dev Agent_

### Debug Log References

_To be populated by Dev Agent_

### Completion Notes List

_To be populated by Dev Agent_

### File List

_To be populated by Dev Agent_

## QA Results

_To be populated by QA Agent_
