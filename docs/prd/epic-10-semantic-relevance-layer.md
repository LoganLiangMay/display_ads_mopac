# Epic 10: Semantic Relevance Layer

**Epic Goal**: Build an OpenAI-powered semantic layer to validate replacement suggestions are contextually relevant to the target ad's product offering, using unified mock data as input.

**Integration Requirements**:

- Unified mock data representing a single coherent product type
- Simple OpenAI API integration following existing patterns
- Direct API calls for semantic analysis (no complex architecture)
- Integration with suggestion endpoint to filter/rank by relevance
- Uses existing OpenAI service patterns from variants/suggestions

**Timeline**: Post-cleanup (after Epic 9)

**Priority**: High - enables intelligent suggestion filtering

**Stories**:

## Story 10.1: Unify Mock Data to Single Product Type

As a developer,
I want all mock data to represent a single coherent product type,
so that the semantic layer can accurately assess whether suggested copy is relevant to the target ad's product offering.

**Acceptance Criteria**:

1. **Product Selection**:
   - Choose one specific product vertical (e.g., vacation rentals, hotels, real estate, SaaS, etc.)
   - All headlines must be contextually relevant to this single product type
   - Campaign names, ad group names should align with chosen product vertical

2. **Update Mock Data Generation Script**:
   - Modify `backend/scripts/generate-mock-data.ts` to generate headlines for chosen product type
   - Update `PRODUCTS`, `BENEFITS`, `OFFERS`, `CAMPAIGNS`, `AD_GROUPS` arrays to match vertical
   - Ensure multiple headlines reference same core product attributes (e.g., if vacation rentals: pool, beach, wifi, ocean view, etc.)
   - Allow smart repeats: same product feature mentioned across multiple headlines/ads

3. **Headline Cohesion Within Ad Groups**:
   - Headlines within the same `adId` should be cohesive (e.g., all about beachfront properties)
   - Multiple ads can share similar themes to create realistic test cases
   - Generate at least 10-15 distinct product features/attributes that repeat across dataset

4. **Regenerate Mock Data**:
   - Run `npm run generate-mock-data` to create new `assets.json`
   - Validate all 2,000 asset rows represent chosen product vertical
   - Ensure variety still exists (not all identical), but coherent theme

5. **Product Context Documentation**:
   - Add README or comment block documenting chosen product vertical
   - List core product features/attributes used in generation
   - Include examples of expected semantic matches (for future testing)

6. **Preserve Performance Distribution**:
   - Maintain existing Type A/B/C/D performance distribution (20%/20%/30%/30%)
   - Keep all existing metrics (CTR, CVR, ROAS, etc.) working as-is
   - No changes to API endpoints or frontend components required

**Integration Verification**:

- IV1: All generated headlines contextually relevant to chosen product vertical
- IV2: Headlines within same ad ID are thematically cohesive
- IV3: Core product features repeat across multiple ads (enables semantic testing)
- IV4: Mock data generation script runs without errors
- IV5: `assets.json` contains 2,000 rows with unified product theme
- IV6: Existing API endpoints continue to work with new mock data
- IV7: Frontend displays new headlines correctly (manual smoke test)

**Technical Notes**:

- Current mock data uses random fashion/clothing items (Shoes, Dresses, Jackets, etc.)
- Suggested product vertical: **Vacation Rentals** (enables rich semantic context: location features, amenities, property types)
- Alternative verticals: Hotels, SaaS products, Real Estate, Automotive, Education
- Priority: Keep it simple - don't over-engineer. Just make all headlines about one thing.

**Implementation Strategy**:

1. Pick product vertical (recommend: Vacation Rentals for rich semantic context)
2. Update arrays in `generate-mock-data.ts`:
   - `PRODUCTS` → Property types (Villa, Condo, Beach House, Cabin, etc.)
   - `BENEFITS` → Amenities (Pool, Beach Access, WiFi, Ocean View, etc.)
   - `OFFERS` → Booking offers (Last Minute, Early Bird, Peak Season, etc.)
   - `CAMPAIGNS` → Seasonal vacation campaigns
   - `AD_GROUPS` → Location-based or amenity-based targeting
3. Add feature pool that repeats across ads (e.g., "pool", "beach", "ocean view")
4. Run generation script and validate output
5. Test with existing frontend to ensure compatibility

---

## Story 10.2: Build Simple Semantic Relevance API Endpoint

As a system,
I want a dedicated API endpoint that scores semantic relevance between a target ad context and candidate suggestions,
so that I can filter out irrelevant suggestions before presenting them to users.

**Acceptance Criteria**:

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

**Integration Verification**:

- IV1: API endpoint returns relevance scores for all candidates
- IV2: Scores are reasonable (0-100 range)
- IV3: Red flags identified correctly (test with mismatched examples)
- IV4: Endpoint completes within 3 seconds for 10 candidates
- IV5: Error handling works (test with invalid adId, empty candidates)
- IV6: OpenAI API call follows existing patterns in codebase

**Technical Notes**:

- Reference existing OpenAI patterns:
  - `backend/src/services/openai.service.ts:generateSuggestion()` - Lines 85-152
  - `backend/src/services/openai.service.ts:generateAssetVariants()` - Lines 504-572
- Use existing `CONFIG.timeout`, `MODELS.GPT_4O` constants
- Follow existing error handling patterns for 401, 429, timeout errors
- Create new prompt in `prompts.service.ts` (e.g., `SEMANTIC_RELEVANCE_PROMPT`)

**Example Prompt Structure**:

```
You are analyzing ad copy relevance for vacation rental advertising.

TARGET AD CONTEXT:
- Ad ID: 123456
- Existing Headlines:
  1. "Beachfront Villa with Pool"
  2. "Ocean View Paradise"
  3. "Private Beach Access"

CANDIDATE SUGGESTIONS:
1. "Luxury Beach House - Pool"
2. "Downtown Condo Near Shops"
3. "Mountain Cabin Retreat"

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

---

## Story 10.3: Integrate Semantic Layer with Suggestions Endpoint

As a system,
I want the `/api/suggestions` endpoint to use semantic relevance scores to re-rank and filter suggestions,
so that users only see contextually appropriate replacement options.

**Acceptance Criteria**:

1. **Update Suggestions Endpoint**:
   - When `/api/suggestions` is called with `assetIds`, also include `targetAdId` in request
   - After generating data-driven suggestions (current logic), call semantic relevance endpoint
   - Re-rank suggestions by weighted score: `(performance * 0.6) + (relevance * 0.4)`
   - Filter out suggestions with relevance score < 50 (threshold)

2. **Request Payload Update**:
   ```json
   {
     "assetIds": [1001, 1002, 1003],
     "targetAdId": 123456,
     "metric": "ctr",
     "count": 10
   }
   ```

3. **Response Payload Update**:
   - Add `relevanceScore` and `redFlags` to each suggestion object
   - Include `semanticLatency_ms` in response metadata
   ```json
   {
     "suggestions": [
       {
         "assetId": 2001,
         "assetText": "Beach Villa with Pool",
         "ctr": 12.5,
         "relevanceScore": 95,
         "redFlags": [],
         "combinedScore": 87.5
       }
     ],
     "latency_ms": 450,
     "semanticLatency_ms": 1200
   }
   ```

4. **Frontend Display**:
   - Display relevance score in suggestion cards (optional badge or tooltip)
   - Show red flags as warning icons with tooltip
   - No major UI changes required - enhance existing suggestion display

5. **Feature Flag** (Optional):
   - Add `USE_SEMANTIC_LAYER` environment variable (default: `true`)
   - Allow disabling semantic layer for performance testing
   - If disabled, fall back to current suggestion logic

6. **Performance Tracking**:
   - Log semantic layer latency separately
   - Monitor impact on overall `/api/suggestions` response time
   - Target: Keep total response time under 5 seconds

**Integration Verification**:

- IV1: Suggestions endpoint accepts `targetAdId` parameter
- IV2: Semantic relevance scores returned for all suggestions
- IV3: Suggestions re-ranked by combined score (performance + relevance)
- IV4: Low-relevance suggestions filtered out (score < 50)
- IV5: Frontend displays relevance scores and red flags
- IV6: Total endpoint latency remains acceptable (<5s)
- IV7: Feature flag allows disabling semantic layer

**Technical Notes**:

- Current suggestions endpoint: `backend/src/routes/api.ts` - `/api/suggestions`
- Current suggestions service: `backend/src/services/suggestions.service.ts`
- Add semantic layer call between data fetching and response formatting
- Cache semantic scores to avoid redundant OpenAI calls (optional optimization)

---

## Story 10.4: Build CLI Testing Interface for Semantic Layer

As a developer,
I want a command-line testing tool for the semantic layer,
so that I can validate relevance scoring without using the full UI.

**Acceptance Criteria**:

1. **CLI Script**: `backend/scripts/test-semantic-layer.ts`
   - Accept command-line arguments: `--adId <adId> --candidateIds <id1,id2,id3>`
   - Fetch target ad context from mock data
   - Fetch candidate assets from mock data
   - Call semantic relevance API endpoint
   - Display results in formatted table

2. **Output Format**:
   ```
   🎯 Testing Semantic Layer

   TARGET AD CONTEXT (Ad ID: 123456):
   - "Beachfront Villa with Pool"
   - "Ocean View Paradise"
   - "Private Beach Access"

   CANDIDATE SUGGESTIONS:

   | Asset ID | Text                        | Score | Red Flags            |
   |----------|----------------------------|-------|----------------------|
   | 2001     | Luxury Beach House - Pool  | 95    | None                 |
   | 2002     | Downtown Condo Near Shops  | 45    | Location mismatch    |
   | 2003     | Mountain Cabin Retreat     | 30    | Product type mismatch|

   ✅ Semantic analysis completed in 1,234ms
   ```

3. **Example Usage**:
   ```bash
   npm run test-semantic -- --adId 100001 --candidateIds 1000000001,1000000002,1000000003
   ```

4. **Test Cases**:
   - Test with highly relevant candidates (expect scores >80)
   - Test with irrelevant candidates (expect scores <40)
   - Test with mixed candidates (expect range of scores)
   - Validate red flag detection works

5. **Integration**:
   - Add npm script to `package.json`: `"test-semantic": "tsx backend/scripts/test-semantic-layer.ts"`
   - Include example commands in script comments
   - Document in `backend/TESTING.md`

**Integration Verification**:

- IV1: CLI script runs without errors
- IV2: Displays target ad context correctly
- IV3: Shows semantic scores for all candidates
- IV4: Red flags display when detected
- IV5: Latency measurement accurate
- IV6: Works with real mock data

**Technical Notes**:

- Follow existing CLI script patterns (e.g., `backend/scripts/test-variants-marginal.ts`)
- Use `minimist` for argument parsing (if already in dependencies)
- Import from `services/semantic.service.ts` - don't duplicate logic

---

## Compatibility Requirements

- [ ] No breaking changes to existing API endpoints
- [ ] Frontend remains functional without semantic layer (if feature flagged off)
- [ ] Mock data regeneration doesn't break existing tests
- [ ] OpenAI service patterns remain consistent
- [ ] Performance regression testing completed

## Risk Mitigation

- **Primary Risk**: OpenAI latency could slow down suggestions endpoint significantly
- **Mitigation**: Add feature flag to disable semantic layer; optimize by batching semantic calls
- **Rollback Plan**: Feature flag allows instant disable; revert to original suggestions logic

- **Secondary Risk**: Mock data unification might reduce data variety
- **Mitigation**: Ensure 10-15 distinct features still provide variety; validate with team before finalizing

## Definition of Done

- [ ] Mock data unified to single product type (Story 10.1)
- [ ] Semantic relevance API endpoint built and tested (Story 10.2)
- [ ] Suggestions endpoint integrated with semantic layer (Story 10.3)
- [ ] CLI testing tool working (Story 10.4)
- [ ] All integration verification criteria met
- [ ] Documentation updated
- [ ] Performance acceptable (<5s total for suggestions)
- [ ] Manual testing completed with real mock data

---

## Next Steps (Post-Epic 10)

If time permits, consider:
- **Epic 11**: Add keywords data structure and integrate into semantic layer (from Epic 8, Story 8.1)
- **Epic 12**: Temperature control slider for variant generation (from Epic 8, Story 8.6)
- **Epic 13**: Step-through modal flow for adding variance (from Epic 8, Story 8.7)
