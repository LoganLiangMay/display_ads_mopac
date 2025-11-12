# Epic 6: AI Optimization & Replace Losers Logic

**Epic ID:** Epic-6
**Status:** Not Started
**Priority:** P1
**Created:** 2025-11-09
**Updated:** 2025-11-10 (Combined AI optimization + Replace Losers Logic)
**Target Phase:** Phase 3 (Core Features + AI Optimization)
**Story Points:** 21 (6.1: 1, 6.2: 3, 6.3: 2, 6.4: 2, 6.6: 5, 6.7: 2, 6.8: 3, 6.9: 2, 6.10: 1)
**Estimated Effort:** 14-18 hours dev + 5-7 hours testing
**Prerequisites:** Epic 3 (AWS Secrets Migration - OpenRouter + Pinecone) must be complete

---

## Epic Summary

Build the complete replacement suggestion system with AI-optimized prompts. This epic combines two critical capabilities:

1. **Replace Losers Logic:** Find high-performing relevant copy to replace underperforming assets using RAG pipeline
2. **AI Optimization:** Optimize AI prompts for better quality, lower cost, and faster response times

**Key Deliverables:**
- Optimization metric selection modal
- Replacement suggestions API endpoint (`/api/suggestions`)
- De-duplication logic (exclude assets already in target ad)
- Delete headlines functionality
- Optimized AI prompts (30-50% cost reduction)
- Structured output (100% JSON reliability)
- Rate limiting (no API errors)
- Integration documentation

---

## Business Value

**Problem Statement:**

Users can identify underperforming assets but have no way to:
- Find relevant high-performing replacements
- Choose which metric to optimize for (CTR, ROAS, Conversions, etc.)
- See cross-ad performance (avoid cherry-picking)

PLUS:
- Current AI prompts are verbose (waste tokens/cost)
- Character limits validated AFTER generation (waste API calls)
- No structured output (risk parsing failures)
- No rate limiting (risk API throttling)

**Impact:**
- Manual copy research is time-consuming
- Users don't know which replacements will perform well
- Risk of cherry-picking (asset performs well in ONE ad, poorly overall)
- **Cost Impact:** Verbose prompts waste 30-50% more tokens than necessary
- **Performance Impact:** Slower responses due to longer prompts
- **Quality Impact:** Character limit validated AFTER generation (wasted calls)

**Success Metrics:**
- ✅ Users can select optimization metric (12 options)
- ✅ API returns 10+ relevant suggestions in <5 seconds
- ✅ All suggestions show aggregated metrics (anti-cherry-picking)
- ✅ De-duplication prevents suggesting assets already in target ad
- ✅ Prompts reduced by 30-50% in length (lower cost, faster response)
- ✅ Character limit enforced in prompt (0% post-validation failures)
- ✅ JSON parsing never fails (100% structured output)
- ✅ No rate limit errors from OpenRouter or Google Ads APIs

---

## Architecture Overview

### **Current State (End of Epic 3):**
```
React Frontend → Express Backend → OpenRouter → OpenAI Models
  (localhost)      (localhost)        ↓
                                 Pinecone (RAG)

- OpenRouter + Pinecone using AWS Secrets Manager ✅
- Verbose AI prompts (high cost)
- No rate limiting
- No structured output
- User marks assets as underperformers → No suggestion flow
```

### **Target State (End of Epic 6):**
```
1. User marks assets as underperformers
   ↓
2. Modal: "What metric do you want to optimize for?"
   ↓ User selects: ROAS, CTR, Conversions, etc.
   ↓
3. Backend: POST /api/suggestions
   ↓ Query RAG pipeline (Pinecone + OpenRouter/OpenAI)
   ↓ Filter by aggregated metrics (clicks >= 100)
   ↓ Sort by optimization metric
   ↓ De-duplicate (exclude assets already in target ad)
   ↓
4. Return 10 suggestions with aggregated metrics
   ↓
5. User reviews suggestions
   ↓
6. User applies replacements or deletes headlines

AI Improvements:
- ✅ Optimized prompts (30-50% shorter)
- ✅ Structured output (100% JSON success rate)
- ✅ Rate limiting (no API errors)
- ✅ Character limit pre-enforcement
```

---

## User Stories

### Execution Order

**CRITICAL:** Stories must be executed in this specific order:

| Order | Story | Why This Order | Story Points | Effort |
|-------|-------|----------------|--------------|--------|
| **1st** | Story 6.6: Optimize Prompt Templates | Foundation - improve AI efficiency first | 5 | 3-4h dev + 1-2h test |
| **2nd** | Story 6.7: Add Character Limit Pre-Enforcement | Quick win on top of optimized prompts | 2 | 1h dev + 30min test |
| **3rd** | Story 6.8: Implement Structured Output | JSON reliability improvement | 3 | 1-2h dev + 1h test |
| **4th** | Story 6.9: Add Rate Limiting for External APIs | Infrastructure for scale | 2 | 1.5-2h dev + 30min test |
| **5th** | Story 6.1: Build Optimization Metric Selection Modal | Start building suggestion UI | 1 | 1h dev + 30min test |
| **6th** | Story 6.2: Build Replacement Suggestions API Endpoint | Core suggestion logic | 3 | 2-3h dev + 1h test |
| **7th** | Story 6.3: Implement De-Duplication Logic | Prevent duplicate suggestions | 2 | 1-2h dev + 30min test |
| **8th** | Story 6.4: Implement Delete Headlines Functionality | Allow headline deletion | 2 | 1-2h dev + 30min test |
| **9th** | Story 6.10: Add Integration Documentation | Document everything for handoff | 1 | 1h |

**Rationale for Order:**
1. **AI optimization first** - Makes all subsequent API calls cheaper/faster
2. **Character limits** - Quick win, reduces wasted API calls
3. **Structured output** - Reliability improvement before building suggestion API
4. **Rate limiting** - Prepare for scale before heavy API usage
5. **Suggestion system** - Build on optimized AI foundation

---

## Part 1: AI Optimization Stories

### Story 6.6: Optimize Prompt Templates

**Priority:** P1
**Story Points:** 5
**Effort:** 3-4 hours dev + 1-2 hours testing

**As a** product owner
**I want** AI prompts to be concise and effective
**So that** we reduce costs, improve response times, and maintain quality

**Acceptance Criteria:**
- [ ] When I review all prompt templates
- [ ] Then each prompt is 30-50% shorter than before
- [ ] And prompts use bullet points instead of verbose explanations
- [ ] And only critical constraints are included
- [ ] And variant generation success rate remains >95%
- [ ] And response times improve by 10-20%

**Prompts to Optimize:**

| Prompt Function | Current Lines | Target Lines | Reduction |
|-----------------|---------------|--------------|-----------|
| `THREE_MARGINAL_TWEAKS_PROMPT` | 25 | ~12 | 52% |
| `VARIANTS_PROMPT` | 23 | ~12 | 48% |
| `SUGGESTION_PROMPT` | 14 | ~8 | 43% |
| `MARGINAL_TWEAK_VARIANT_PROMPT` | 18 | ~10 | 44% |
| `EMOTIONAL_VARIANT_PROMPT` | 13 | ~8 | 38% |
| `BENEFIT_FOCUSED_VARIANT_PROMPT` | 13 | ~8 | 38% |

**Optimization Strategy:**

**Before (Verbose):**
```typescript
export const THREE_MARGINAL_TWEAKS_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate 3 DISTINCT marginal-tweak variants that each make SMALL, INCREMENTAL changes:
- CRITICAL: Each variant MUST be different from the original headline
- CRITICAL: Never return the original headline as one of the variants
- Each variant should swap 1-2 different key words for close alternatives
- Keep the same structure, tone, and character count (±3 characters)
- Maintain the exact same intent and message
- Make each feel like a subtle test variant, not a major rewrite
- All under 30 characters (strict Google Ads limit)
- Each variant must be different from the others AND from the original

Examples of marginal tweaks:
- "Buy Now" → "Order Now", "Reserve Now", "Get it Today"
- "Shop Sale" → "Shop Deals", "Browse Sale", "View Offers"
- "Free Shipping" → "Free Delivery", "Fast & Free", "Quick Ship Free"

IMPORTANT: Every variant must have at least one word changed from the original.

Return the headlines as a JSON array of 3 strings, like this:
["headline 1", "headline 2", "headline 3"]

Output only the JSON array. No explanation, no extra text.
`.trim();
```

**After (Concise):**
```typescript
export const THREE_MARGINAL_TWEAKS_PROMPT = (original: string): string => `
Generate 3 marginal-tweak variants for: "${original}"

Rules:
- Swap 1-2 words (e.g., "Buy"→"Order", "Shop"→"Browse")
- Keep structure, tone, length (±3 chars)
- Max 30 chars (CRITICAL - count carefully)
- Each differs from original AND each other
- No duplicate of original

Return JSON: ["variant 1", "variant 2", "variant 3"]
`.trim();
```

**Files to Update:**
- `backend/src/services/prompts.service.ts` (all 6 prompt functions)

**Testing:**
1. Update prompts with optimized versions
2. Run manual tests - verify success rate ≥95% (same or better than old prompts)
3. Measure average response time (should be 10-20% faster)
4. Compare token usage (should be 30-50% lower)
5. Manual review of 20 sample variants for quality

**Performance Target:**
- Average tokens per request: ~75-105 (30-50% reduction from ~150)
- Average response time: ~1.5-2.5s (10-20% faster from ~2-3s)
- Success rate: ≥95%

---

### Story 6.7: Add Character Limit Pre-Enforcement

**Priority:** P2
**Story Points:** 2
**Effort:** 1 hour dev + 30 min testing

**As a** developer
**I want** character limits enforced in the prompt (before generation)
**So that** we don't waste API calls on variants that will fail post-validation

**Acceptance Criteria:**
- [ ] When AI generates variants
- [ ] Then the prompt explicitly states: "CRITICAL: Each variant MUST be ≤30 characters. Count carefully."
- [ ] And post-validation failures drop to near 0%
- [ ] And cost savings from fewer wasted calls

**Technical Changes:**

**Add to all variant prompts:**
```typescript
CRITICAL CONSTRAINT: Each variant MUST be ≤30 characters (count before generating).
Verify each variant's character count BEFORE returning.
```

**Keep post-validation as safety net:**
```typescript
// backend/src/services/openai.service.ts:213
const tooLong = cleaned.filter((v) => v.length > 30);
if (tooLong.length > 0) {
  // This should RARELY trigger with new prompts
  console.warn(`⚠️ Post-validation caught ${tooLong.length} variants exceeding 30 chars`);
  throw new Error(...);
}
```

**Files to Update:**
- `backend/src/services/prompts.service.ts` (THREE_MARGINAL_TWEAKS_PROMPT, VARIANTS_PROMPT, MARGINAL_TWEAK_VARIANT_PROMPT)

**Testing:**
1. Generate 100 variants with new prompts
2. Target: <1% failure rate (down from ~5-8% before)
3. Monitor console warnings for character limit violations

---

### Story 6.8: Implement Structured Output

**Priority:** P2
**Story Points:** 3
**Effort:** 1-2 hours dev + 1 hour testing

**As a** developer
**I want** OpenAI to return structured JSON output
**So that** JSON parsing never fails and reliability is improved

**Acceptance Criteria:**
- [ ] When generating variants or suggestions
- [ ] Then OpenAI returns JSON using `response_format: { type: "json_object" }`
- [ ] And JSON parsing never fails (100% success rate)
- [ ] And all responses are valid JSON

**Technical Changes:**

```typescript
// backend/src/services/openai.service.ts:492-503 (generateAssetVariants)
const openai = await getOpenAIClient(); // From Epic 3
const response = await openai.chat.completions.create({
  model: 'openai/gpt-4o-mini', // OpenRouter prefix
  temperature: 0.7,
  max_tokens: 150,
  response_format: { type: "json_object" }, // NEW
  messages: [{ role: 'user', content: prompt }],
});
```

**Update prompts to request JSON object:**
```typescript
Return valid JSON object:
{
  "variants": ["variant 1", "variant 2", "variant 3"]
}
```

**Files to Update:**
- `backend/src/services/openai.service.ts` (generateAssetVariants, generateVariants)
- `backend/src/services/prompts.service.ts` (update prompts to request JSON objects)

**Testing:**
1. Generate 100 variants with structured output
2. Verify 0% JSON parsing errors

---

### Story 6.9: Add Rate Limiting for External APIs

**Priority:** P1
**Story Points:** 2
**Effort:** 1.5-2 hours dev + 30 min testing

**As a** developer
**I want** rate limiting for OpenRouter and Google Ads API calls
**So that** we don't hit rate limits, waste money, or get blocked

**Acceptance Criteria:**
- [ ] When making bulk API requests (100+ assets)
- [ ] Then requests are automatically queued and throttled
- [ ] And no rate limit errors occur from OpenRouter
- [ ] And no rate limit errors occur from Google Ads/Dispatcher
- [ ] And requests include automatic retry with exponential backoff

**Technical Changes:**

**Install Bottleneck:**
```bash
npm install bottleneck
npm install --save-dev @types/bottleneck
```

**Create Rate Limiter Service:**
```typescript
// backend/src/services/rate-limiter.service.ts (NEW FILE)
import Bottleneck from 'bottleneck';

// OpenRouter API Rate Limiter
export const openRouterLimiter = new Bottleneck({
  minTime: 200,              // Min 200ms between requests (300/min max)
  maxConcurrent: 10,         // Max 10 concurrent requests
  reservoir: 3000,           // Token bucket with 3000 tokens
  reservoirRefreshAmount: 3000,
  reservoirRefreshInterval: 60 * 1000,  // Every 60 seconds
});

// Google Ads API Rate Limiter (via Dispatcher)
export const googleAdsLimiter = new Bottleneck({
  minTime: 100,              // Min 100ms between requests
  maxConcurrent: 5,
  reservoir: 500,
  reservoirRefreshAmount: 500,
  reservoirRefreshInterval: 60 * 1000,
});

// Retry logic with exponential backoff
openRouterLimiter.on('failed', async (error, jobInfo) => {
  if (jobInfo.retryCount < 3) {
    return 1000 * (jobInfo.retryCount + 1); // Exponential backoff
  }
});
```

**Wrap OpenRouter Calls:**
```typescript
// backend/src/services/openai.service.ts
import { openRouterLimiter } from './rate-limiter.service';

export async function generateVariants(original: string): Promise<string[]> {
  return openRouterLimiter.schedule(async () => {
    const openai = await getOpenAIClient();
    const response = await openai.chat.completions.create({...});
    return variants;
  });
}
```

**Files to Create:**
- `backend/src/services/rate-limiter.service.ts`

**Files to Update:**
- `backend/src/services/openai.service.ts` (wrap all API calls)
- `backend/package.json` (add dependencies)

**Testing:**
1. Generate variants for 100 assets (bulk operation)
2. Verify no API errors (429 status codes)
3. Verify requests are queued when limits hit

---

## Part 2: Replace Losers Logic Stories

### Story 6.1: Build Optimization Metric Selection Modal

**Priority:** P1
**Story Points:** 1
**Effort:** 1 hour dev + 30 min testing

**As a** user,
**I want** to choose which metric to optimize for when replacing underperformers,
**So that** suggestions align with my campaign goals.

**Acceptance Criteria:**
- [ ] Modal appears when user clicks "Mark as Under Performers"
- [ ] Modal displays title "Finding Replacements"
- [ ] Modal displays subtitle "What metric do you want us to optimize for?"
- [ ] Dropdown contains all 12 numerical metrics:
  - **Volume Metrics**: Impressions, Clicks, Conversions
  - **Rate Metrics**: Click Through Rate (CTR), Conversion Rate (CVR)
  - **Cost Metrics**: Total Cost, Cost Per Click (CPC), Cost Per Acquisition (CPA), Cost Per Conversion
  - **Revenue Metrics**: Total Revenue, Revenue Per Conversion, Return on Ad Spend (ROAS)
- [ ] Default selection: ROAS
- [ ] "Continue" button triggers navigation to Screen 2A (replacement panel)
- [ ] Pass selected metric to suggestion API
- [ ] Use shadcn/ui Dialog and Select components
- [ ] ESC key or overlay click closes modal

**Files to Create:**
- `frontend/src/components/OptimizationMetricModal.tsx`

**Files to Update:**
- `frontend/src/contexts/AppContext.tsx` (add selectedMetric state)
- `frontend/src/components/BalanceSheetTable.tsx` (trigger modal on button click)

**Testing:**
1. Click "Mark as Under Performers" → verify modal opens
2. Select different metrics → verify dropdown updates
3. Click "Continue" → verify navigation to replacement panel

---

### Story 6.2: Build Replacement Suggestions API Endpoint

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** developer,
**I want** to create `/api/suggestions` endpoint that returns 10 relevant replacement suggestions,
**So that** users can select the best replacement for underperformers.

**Acceptance Criteria:**
- [ ] Accept input: `{ assetIds: string[], optimizationMetric: string }`
- [ ] For each asset, query RAG pipeline (Pinecone semantic search)
- [ ] Filter by minimum sample size: clicks >= 100
- [ ] Filter by aggregated metrics (from Redis cache)
- [ ] Sort by selected optimization metric
- [ ] De-duplicate: exclude assets already in target ad (Story 6.3)
- [ ] Calculate `adsAffected` count for each suggestion
- [ ] Return up to 10 suggestions per asset with all 12 metrics
- [ ] Complete in <5 seconds per request

**API Request:**
```typescript
POST /api/suggestions
{
  "assetIds": ["1000000123"],
  "optimizationMetric": "ROAS"
}
```

**API Response:**
```typescript
{
  "suggestions": [
    {
      "assetId": "1000000456",
      "assetText": "Premium Quality Dive Watches",
      "adsAffected": 12,
      "vectorScore": 85.3,
      "impressions": 50000,
      "clicks": 2500,
      "ctr": 5.0,
      "conversions": 125,
      "roas": 4.0,
      // ... all 12 metrics
    }
  ],
  "metadata": {
    "originalAsset": "Durable Dive Watches Await",
    "optimizationMetric": "ROAS",
    "totalCandidates": 50,
    "filteredCount": 10
  }
}
```

**Files to Create:**
- `backend/src/routes/suggestions.ts` (or add to existing `api.ts`)

**Files to Update:**
- `backend/src/services/rag.service.ts` (use existing `getRelevantCandidates`)
- `backend/src/routes/api.ts` (add `/api/suggestions` endpoint)

---

### Story 6.3: Implement De-Duplication Logic

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** system,
**I want** to fetch the target ad's asset list before suggesting replacements,
**So that** I don't suggest assets already in the same ad.

**Acceptance Criteria:**
- [ ] Create endpoint or service to fetch ad context (all assets in target ad)
- [ ] Integrate with Story 6.2 suggestion API
- [ ] De-dupe logic excludes assets already in target ad
- [ ] Handle edge case: no valid suggestions after deduplication

**De-Duplication Logic:**
```typescript
const adContext = await getAdContext(targetAdId);
const existingAssetTexts = new Set(adContext.assets.map(a => a.assetText));
const deduplicated = suggestions.filter(s => !existingAssetTexts.has(s.assetText));
```

**Files to Create:**
- `backend/src/services/ads.service.ts` (if not exists) - `getAdContext(adId)`

**Files to Update:**
- `backend/src/routes/api.ts` (integrate deduplication in `/api/suggestions`)

---

### Story 6.4: Implement Delete Headlines Functionality

**Priority:** P2
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** user,
**I want** to delete underperforming headlines from my campaigns,
**So that** I can remove poor performers without replacing them.

**Acceptance Criteria:**
- [ ] Create endpoint: `DELETE /api/assets`
- [ ] Accept input: `{ assetIds: string[] }`
- [ ] For MVP: Mark assets as "deleted" in mock data
- [ ] For production: Call Google Ads API to remove asset
- [ ] Return success/failure status per asset
- [ ] Update frontend to remove deleted assets from UI
- [ ] Show confirmation modal before deleting

**Files to Create:**
- `backend/src/routes/delete-assets.ts` (or add to existing `api.ts`)

**Files to Update:**
- `frontend/src/components/SelectedHeadlinesPanel.tsx` (add delete button handler)
- `frontend/src/contexts/AppContext.tsx` (remove deleted assets from state)

---

### Story 6.10: Add Integration Documentation

**Priority:** P2
**Story Points:** 1
**Effort:** 1 hour

**As a** developer
**I want** integration documentation
**So that** I can integrate Copy Refresh components into the main application OR deploy as Lambda service

**Acceptance Criteria:**
- [ ] Create `docs/integration-guide.md`
- [ ] Document frontend component integration
- [ ] Document backend API integration
- [ ] Document Lambda deployment approach (for future Epic 4)
- [ ] Document environment variables
- [ ] Add troubleshooting section

**Files to Create:**
- `docs/integration-guide.md`

---

## Dependencies

**Blocks:**
- Epic 7: Suggestion Quality & Trust Indicators (needs optimized AI + suggestion API)
- Epic 8: Technical Debt & Testing Infrastructure

**Blocked By:**
- Epic 3: AWS Secrets Migration (needs OpenRouter + Pinecone setup)
- Epic 5: Redis Caching Infrastructure (needs aggregated assets in cache)

**External Dependencies:**
- Pinecone API (RAG semantic search)
- OpenRouter API (embeddings + completions)
- Redis (aggregated assets cache)

---

## Success Criteria

**Epic 6 Complete When:**
- ✅ All prompts optimized (30-50% cost reduction)
- ✅ Character limit pre-enforced (0% post-validation failures)
- ✅ Structured output implemented (100% JSON success rate)
- ✅ Rate limiting implemented (no API errors)
- ✅ Optimization metric modal working (12 metrics)
- ✅ Suggestions API returns 10+ relevant suggestions in <5s
- ✅ All suggestions show aggregated metrics
- ✅ De-duplication prevents duplicate suggestions
- ✅ Delete headlines functionality working
- ✅ Integration documentation complete

---

## Performance Benchmarks

| Metric | Before Epic 6 | After Epic 6 | Improvement |
|--------|---------------|--------------|-------------|
| Avg tokens per request | 150 | 75-105 | 30-50% ↓ |
| Avg response time | 2-3s | 1.5-2.5s | 10-20% ↓ |
| Success rate | 92% | ≥95% | 3%+ ↑ |
| Char limit failures | 5-8% | <1% | 85%+ ↓ |
| JSON parse failures | ~2% | 0% | 100% ↓ |
| Cost per 100 variants | $X | $0.7-0.8X | 20-30% ↓ |

---

## Out of Scope (Epic 6)

**NOT doing in this epic:**
- ❌ Replacement panel UI (Story 6.5 - deferred to separate epic)
- ❌ Apply replacements functionality (Epic 8)
- ❌ A/B testing setup (Epic 7)
- ❌ Unit test framework (Epic 8)

---

## Related Documentation

- **Epic 3:** AWS Secrets Migration (OpenRouter + Pinecone)
- **Epic 5:** Redis Caching Infrastructure
- **Epic 7:** Suggestion Quality & Trust Indicators
- **Epic 8:** Technical Debt & Testing Infrastructure
- **Architecture:** `docs/architecture/rag-embedding-strategy.md`
- **RAG Service:** `backend/src/services/rag.service.ts`

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-10 | 2.0 | Combined AI Optimization (old Epic 3 stories) + Replace Losers Logic | John (PM) |
| 2025-11-09 | 1.0 | Initial Replace Losers Logic epic | Product Team |

---

**END OF EPIC 6 - AI OPTIMIZATION & REPLACE LOSERS LOGIC**
