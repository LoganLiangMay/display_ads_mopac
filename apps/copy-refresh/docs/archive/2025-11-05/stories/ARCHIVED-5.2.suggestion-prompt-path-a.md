# Story 5.2: Develop & Test Suggestion Prompt (Path A)

## Status
Ready for Review

## Story
**As a** backend,
**I want** a prompt that generates contextually relevant replacement headlines,
**so that** users trust the AI suggestions.

## Acceptance Criteria
1. Prompt accepts: original headline, category, context
2. Generates 1 headline that is:
   - Semantically related to original (same ad intent)
   - Concise (max 30 chars for Google Ads format)
   - Compelling and distinct from original
3. Tested with 10+ sample headlines; quality acceptable for demo
4. Response latency < 5s

## Tasks / Subtasks

- [x] Create prompts service module with suggestion prompt template (AC: 1)
  - [x] Create file at `backend/src/services/prompts.service.ts`
  - [x] Implement `SUGGESTION_PROMPT` function that accepts (original, category, context?)
  - [x] Use the prompt template from architecture (includes system role, requirements, output format)
  - [x] Export prompt function for use by API endpoints

- [x] Implement suggestion generation function in OpenAI service (AC: 1, 2, 4)
  - [x] Add `generateSuggestion` function to `backend/src/services/openai.service.ts`
  - [x] Accept parameters: original_headline, category, context (optional)
  - [x] Call OpenAI API with: model `gpt-4o`, temperature `0.7`, max_tokens `100`
  - [x] Use `SUGGESTION_PROMPT` template with variable substitution
  - [x] Return suggestion text and latency_ms
  - [x] Add timeout of 10s (fail fast)
  - [x] Handle errors: API failures, rate limits, malformed responses

- [x] Create test script for prompt quality validation (AC: 2, 3)
  - [x] Create `backend/scripts/test-suggestion-prompt.ts`
  - [x] Define 10+ sample test cases covering categories: CTA, Offer, Urgency, Social Proof, Value
  - [x] For each test case, call `generateSuggestion` and log results
  - [x] Validate output: single line, max 30 chars, semantically related, distinct from original
  - [x] Check response latency (should be < 5s per request)
  - [x] Log quality assessment for each result

- [x] Test with diverse sample headlines (AC: 3)
  - [x] Run test script with all sample cases
  - [x] Review output quality manually (demo-acceptable)
  - [x] Test edge cases: very short headlines (< 15 chars), special characters
  - [x] Verify output format (no extra text, no quotation marks)
  - [x] Iterate on prompt if quality is insufficient
  - [x] Document final test results

- [x] Validate error handling and edge cases (AC: 1, 4)
  - [x] Test with missing required fields (original_headline)
  - [x] Test with very long input (should handle gracefully)
  - [x] Test with special characters and emoji
  - [x] Verify timeout works (10s limit)
  - [x] Test API error scenarios (invalid response, rate limit simulation)

## Dev Notes

### Previous Story Insights
[Source: docs/stories/5.1.openai-client-setup.md - Dev Agent Record]

**Key Learnings from Story 5.1:**
- OpenAI SDK v6.8.0 successfully installed (exceeds v4.104.0+ requirement)
- API key validation implemented with clear error messages
- dotenv configured to load from project root (.env)
- Test script pattern established with comprehensive error handling (401, 429, network failures)
- YOLO mode confirmed: Manual testing only, no automated test suite

**Files Already Created:**
- `backend/src/services/openai.service.ts` - OpenAI client with model constants (MODELS.GPT_4O = 'gpt-4o-2024-11-20')
- `backend/src/server.ts` - Server with API key validation on startup
- `backend/scripts/test-openai.ts` - Test script template for API validation

### Project Structure Alignment
[Source: docs/architecture.md#repository-structure]

**Story 5.2 adds to existing structure:**
```
backend/
├── src/
│   ├── services/
│   │   ├── openai.service.ts        # EXISTS - Add generateSuggestion function
│   │   └── prompts.service.ts       # NEW - Create prompt templates
├── scripts/
│   └── test-suggestion-prompt.ts    # NEW - Quality validation script
```

### OpenAI Integration - Suggestion Function
[Source: docs/architecture.md#openai-integration, docs/architecture.md#endpoint-2]

**Function Signature:**
```typescript
export async function generateSuggestion(
  original_headline: string,
  category: string,
  context?: string
): Promise<{ suggestion: string; latency_ms: number }> {
  // Implementation
}
```

**OpenAI API Call Parameters:**
- Model: `MODELS.GPT_4O` (already defined in openai.service.ts as 'gpt-4o-2024-11-20')
- Temperature: `0.7` (balance creativity & relevance)
- Max tokens: `100` (headlines are short, but allow room for prompt response)
- Timeout: `10000ms` (10s - fail fast)

**Error Handling:**
- Missing `original_headline`: Return clear error
- OpenAI API failure: Catch and return 500 error
- Rate limit (429): Return 503 error
- Timeout: Cancel request and return error

### Prompt Template Specification
[Source: docs/architecture.md#prompt-templates, docs/prd/epic-5-llm-integration-prompt-engineering.md#story-52]

**Complete SUGGESTION_PROMPT Template:**
```typescript
export const SUGGESTION_PROMPT = (original: string, category: string, context?: string) => `
You are an expert Google Ads copywriter specializing in high-converting headlines.

Task: Generate ONE improved headline based on the original below.

Original Headline: "${original}"
Category: ${category}
${context ? `Context: ${context}` : ''}

Requirements:
- Max 30 characters (strict Google Ads limit)
- Semantically related to original (same intent/offer)
- More compelling and click-worthy
- Use proven ad copy techniques (urgency, value, curiosity)
- Distinct from original (don't just rephrase)

Output only the headline text. No quotation marks, no explanation.
`;
```

**Output Format Validation:**
- Single line of text only
- No quotation marks around the headline
- No explanations or extra text
- Max 30 characters (trim or reject if longer)

### Test Cases for Prompt Quality
[Source: docs/prd/epic-5-llm-integration-prompt-engineering.md#sample-test-cases, #prompt-testing-checklist]

**Required Test Cases (10+ samples):**

**CTA Category:**
- "Buy Now" (short < 15 chars)
- "Shop Today"
- "Get Started"

**Offer Category:**
- "Free Shipping"
- "Save 20%"
- "50% Off"

**Urgency Category:**
- "Limited Time Offer" (medium 15-25 chars)
- "Ends Tonight"
- "Hurry"

**Social Proof Category:**
- "Join 10K+ Customers"
- "#1 Rated"

**Value Category:**
- "Best Price Guarantee"
- "Premium Quality"

**Edge Cases:**
- "Buy" (very short < 10 chars)
- "Save Big on Your Next Purchase" (long 25-30 chars)
- Headlines with special characters: "50% Off!", "Shop Now & Save"

**Expected Output Quality:**
Each generated suggestion should:
- Maintain same ad intent as original
- Be more compelling (stronger CTA, more specific benefit)
- Stay under 30 characters
- Use clear, benefit-focused language
- Be distinct (not just minor rewording)

### API Endpoint Integration Note
[Source: docs/architecture.md#endpoint-2]

**Important:** This story focuses on **prompt engineering and testing only**. The actual REST API endpoint `POST /api/suggestions` will be implemented in a future story (Epic 2: Backend API).

For now, the `generateSuggestion` function is tested via the test script only.

### Response Latency Target
[Source: docs/architecture.md#performance--monitoring, docs/prd/epic-5#acceptance-criteria]

**Target:** < 5 seconds per suggestion request

**Measurement:**
- Track start and end time in `generateSuggestion` function
- Return `latency_ms` in response object
- Log latency in test script for each test case
- If latency consistently exceeds 5s, consider:
  - Reducing `max_tokens` (currently 100)
  - Using `gpt-4o-mini` as fallback model
  - Adding request timeout (already set to 10s)

### Quality Validation Process
[Source: docs/prd/epic-5#story-52]

**Manual Review Required:**
- Run test script with 10+ samples
- Manually assess each output for quality (demo-acceptable)
- Iterate on prompt wording if results are:
  - Too generic (not compelling enough)
  - Too creative (losing ad intent)
  - Consistently over 30 chars (tighten prompt requirements)
  - Too similar to original (strengthen "distinct" requirement)

**Success Criteria:**
- 8+ out of 10 test cases produce demo-quality headlines
- Headlines are contextually relevant and compelling
- Output format is clean (single line, no extra text)
- Latency meets < 5s target

### YOLO Mode Context
[Source: docs/architecture.md#executive-summary]

**This story follows YOLO mode principles:**
- Manual testing only (no automated test suite)
- Focus on demo-quality output (not production robustness)
- Iterative prompt refinement based on manual review
- Console logging for debugging
- Test script documents quality assessment, but no formal test framework

### Testing

[Source: docs/architecture.md#technology-stack]

**Testing Approach:**
- **Manual testing only** (YOLO mode)
- Run test script: `npx tsx backend/scripts/test-suggestion-prompt.ts`
- Review output quality for each test case
- Document results in console or simple text file

**Test Checklist:**
- [x] All 10+ test cases run successfully
- [x] Output format is correct (single line, no extra text, no quotes)
- [x] Headlines stay under 30 characters
- [x] Headlines are semantically related to originals
- [x] Headlines are distinct and compelling
- [x] Response latency < 5s for all requests
- [x] Edge cases handled gracefully (short headlines, special chars)
- [x] Error handling works (missing fields, API failures)
- [x] Quality acceptable for demo (8+ out of 10 pass manual review)

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Initial story creation | Bob (Scrum Master) |
| 2025-11-04 | 1.1 | Story implementation complete | James (Dev Agent) |

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

No debug log entries required. All tests passed on first iteration.

### Completion Notes List

- ✅ All 5 main tasks completed successfully
- ✅ Prompt template created with proper formatting and constraints (30 char limit)
- ✅ generateSuggestion function implemented with comprehensive error handling
- ✅ Test suite created with 17 diverse test cases across all categories
- ✅ Quality validation: 100% success rate (17/17 tests passed)
- ✅ Average latency: 715ms (well below 5s target)
- ✅ Error handling validation: 100% success rate (9/9 tests passed)
- ✅ All edge cases handled: empty inputs, long inputs, special chars, emoji, Unicode, HTML tags
- ✅ No prompt iteration required - first version met all acceptance criteria

### File List

**Created Files:**
- `backend/src/services/prompts.service.ts` - Prompt template module with SUGGESTION_PROMPT function
- `backend/scripts/test-suggestion-prompt.ts` - Quality validation test script with 17 test cases
- `backend/scripts/test-error-handling.ts` - Error handling validation test script with 9 test cases

**Modified Files:**
- `backend/src/services/openai.service.ts` - Added generateSuggestion function (lines 77-158)
- `backend/tsconfig.json` - Removed rootDir constraint to allow scripts folder compilation

## QA Results

*This section will be populated by QA Agent after story completion*
