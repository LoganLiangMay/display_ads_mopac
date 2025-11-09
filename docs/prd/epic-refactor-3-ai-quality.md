# Epic: AI Quality Improvements

**Epic ID:** Refactor-3
**Status:** Not Started
**Priority:** P1 - HIGH
**Created:** 2025-11-09
**Target Phase:** Phase 3 (AI Quality Improvements - AFTER API Integration)
**Story Points:** 12
**Estimated Effort:** 6.5-9 hours dev + 2.5-3.5 hours testing

---

## Epic Summary

Optimize AI prompt engineering for better variant/suggestion quality, lower cost, and faster response times. This epic focuses on refining the **Replacement Suggestion Engine** (data-driven) and **Variant Suggestion Engine** (AI-generated) through more precise prompts, pre-generation validation, and structured output enforcement.

---

## Business Value

**Problem Statement:**
Current AI prompts are verbose (waste tokens/cost), don't enforce character limits before generation (waste API calls), and lack structured output (risk parsing failures). This results in:
- Higher OpenAI costs (unnecessary tokens)
- Slower response times (verbose prompts)
- Occasional failures (character limit violations, JSON parsing errors)
- Suboptimal variant quality (prompts not optimized)

**Impact:**
- **Cost Impact:** Verbose prompts waste 30-50% more tokens than necessary ($$$)
- **Performance Impact:** Slower OpenAI responses due to longer prompts
- **Quality Impact:** Character limit validated AFTER generation (wasted calls)
- **Reliability Impact:** JSON parsing can fail if GPT returns non-JSON

**Success Metrics:**
- ✅ Prompts reduced by 30-50% in length (lower cost, faster response)
- ✅ Character limit enforced in prompt (0% post-validation failures)
- ✅ JSON parsing never fails (100% structured output)
- ✅ Variant generation success rate >95%
- ✅ Average response time <3s per asset
- ✅ Cost per variant generation reduced by 20-30%
- ✅ No rate limit errors from OpenAI or Google Ads APIs
- ✅ Bulk operations (100+ assets) complete without hitting API limits

---

## User Stories

### Story 3.1: Optimize Prompt Templates

**Priority:** P1
**Story Points:** 5
**Effort:** 3-4 hours dev + 1-2 hours testing

**As a** product owner
**I want** AI prompts to be concise and effective
**So that** we reduce OpenAI costs, improve response times, and maintain quality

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
1. Generate 100 variants with new prompts
2. Verify success rate ≥95% (same or better than old prompts)
3. Measure average response time (should be 10-20% faster)
4. Compare token usage (should be 30-50% lower)
5. Verify variant quality is maintained (manual review of 20 samples)

**Performance Baseline (Before Optimization):**
- Average tokens per request: ~150
- Average response time: ~2-3s
- Success rate: ~92%

**Performance Target (After Optimization):**
- Average tokens per request: ~75-105 (30-50% reduction)
- Average response time: ~1.5-2.5s (10-20% faster)
- Success rate: ≥95%

---

### Story 3.2: Add Character Limit Pre-Enforcement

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
- `backend/src/services/prompts.service.ts:128` (THREE_MARGINAL_TWEAKS_PROMPT)
- `backend/src/services/prompts.service.ts:40` (VARIANTS_PROMPT)
- `backend/src/services/prompts.service.ts:102` (MARGINAL_TWEAK_VARIANT_PROMPT)
- Keep validation in `openai.service.ts:213` as fallback

**Testing:**
1. Generate 100 variants with new prompts
2. Count post-validation failures
3. Target: <1% failure rate (down from ~5-8% before)
4. Monitor console warnings for character limit violations
5. Calculate cost savings (fewer retry attempts)

---

### Story 3.3: Implement Structured Output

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

**Add structured output to variant generation:**
```typescript
// backend/src/services/openai.service.ts:492-503 (generateAssetVariants)
const response = await openai.chat.completions.create({
  model: MODELS.GPT_4O,
  temperature: 0.7,
  max_tokens: 150,
  response_format: { type: "json_object" }, // NEW
  messages: [
    {
      role: 'user',
      content: prompt,
    },
  ],
});
```

**Update prompts to request JSON object:**
```typescript
// Prompt must request valid JSON when using response_format
Return valid JSON object:
{
  "variants": ["variant 1", "variant 2", "variant 3"]
}
```

**Add error handling:**
```typescript
try {
  const parsed = JSON.parse(content);
  if (!parsed.variants || !Array.isArray(parsed.variants)) {
    throw new Error('Invalid JSON structure');
  }
  return parsed.variants;
} catch (parseError) {
  console.error('JSON parsing failed even with structured output:', content);
  throw new Error('Failed to parse variants response');
}
```

**Files to Update:**
- `backend/src/services/openai.service.ts:492-503` (generateAssetVariants)
- `backend/src/services/openai.service.ts:272-282` (generateVariants)
- `backend/src/services/prompts.service.ts` (update prompts to request JSON objects)

**Testing:**
1. Generate 100 variants with structured output
2. Verify 0% JSON parsing errors
3. Verify all responses are valid JSON
4. Test error handling with malformed responses (mock)
5. Compare reliability with old parsing (should be 100% vs ~98%)

**Compatibility Note:**
- OpenAI's `response_format: { type: "json_object" }` requires GPT-4o or GPT-4 Turbo
- Current model: `gpt-4o-mini` (supports structured output ✅)
- No model upgrade needed

---

### Story 3.4: Add Rate Limiting for External APIs

**Priority:** P1
**Story Points:** 2
**Effort:** 1.5-2 hours dev + 30 min testing

**As a** developer
**I want** rate limiting for OpenAI and Google Ads API calls
**So that** we don't hit rate limits, waste money, or get blocked by external APIs

**Acceptance Criteria:**
- [ ] When making bulk API requests (100+ assets)
- [ ] Then requests are automatically queued and throttled
- [ ] And no rate limit errors occur from OpenAI
- [ ] And no rate limit errors occur from Google Ads/Dispatcher
- [ ] And requests include automatic retry with exponential backoff
- [ ] And rate limit events are logged for monitoring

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

// OpenAI API Rate Limiter
// Tier 1: 3,500 requests/min, 10,000 requests/day
export const openAILimiter = new Bottleneck({
  minTime: 200,              // Min 200ms between requests (300/min max)
  maxConcurrent: 10,         // Max 10 concurrent requests
  reservoir: 3000,           // Token bucket with 3000 tokens
  reservoirRefreshAmount: 3000,  // Refill 3000 tokens
  reservoirRefreshInterval: 60 * 1000,  // Every 60 seconds
});

// Google Ads API Rate Limiter (via Dispatcher)
export const googleAdsLimiter = new Bottleneck({
  minTime: 100,              // Min 100ms between requests (600/min max)
  maxConcurrent: 5,          // Max 5 concurrent requests
  reservoir: 500,            // Token bucket with 500 tokens
  reservoirRefreshAmount: 500,   // Refill 500 tokens
  reservoirRefreshInterval: 60 * 1000,  // Every 60 seconds
});

// Retry logic with exponential backoff
openAILimiter.on('failed', async (error, jobInfo) => {
  console.error(`[RATE-LIMIT] OpenAI request failed: ${error.message}`);
  if (jobInfo.retryCount < 3) {
    console.log(`[RATE-LIMIT] Retrying in ${1000 * (jobInfo.retryCount + 1)}ms...`);
    return 1000 * (jobInfo.retryCount + 1); // Exponential backoff
  }
});

googleAdsLimiter.on('failed', async (error, jobInfo) => {
  console.error(`[RATE-LIMIT] Google Ads request failed: ${error.message}`);
  if (jobInfo.retryCount < 3) {
    return 1000 * (jobInfo.retryCount + 1);
  }
});

// Log when rate limit is hit
openAILimiter.on('depleted', () => {
  console.warn('[RATE-LIMIT] OpenAI rate limit depleted, requests will be queued');
});

googleAdsLimiter.on('depleted', () => {
  console.warn('[RATE-LIMIT] Google Ads rate limit depleted, requests will be queued');
});
```

**Wrap OpenAI Calls:**
```typescript
// backend/src/services/openai.service.ts
import { openAILimiter } from './rate-limiter.service';

// Wrap all OpenAI API calls
async function generateVariants(original: string): Promise<string[]> {
  return openAILimiter.schedule(async () => {
    const response = await openai.chat.completions.create({...});
    // ... rest of logic
    return variants;
  });
}

// Apply to all OpenAI functions:
// - generateAssetVariants
// - generateVariants
// - generateReplacementSuggestion (if exists)
```

**Add Express Endpoint Rate Limiting (Optional):**
```bash
npm install express-rate-limit
```

```typescript
// backend/src/server.ts
import rateLimit from 'express-rate-limit';

// General API rate limiter (per IP)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // Max 100 requests per 15 min per IP
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for expensive endpoints
const strictLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,   // 1 minute
  max: 10,                    // Max 10 requests per minute
  message: 'Too many requests, please slow down.',
});

// Apply to routes
app.use('/api/', apiLimiter);
app.post('/api/suggestions', strictLimiter, async (req, res) => {...});
app.post('/api/variants', strictLimiter, async (req, res) => {...});
```

**Files to Create:**
- `backend/src/services/rate-limiter.service.ts`

**Files to Update:**
- `backend/src/services/openai.service.ts` (wrap all API calls)
- `backend/src/server.ts` (add express-rate-limit middleware - optional)
- `backend/package.json` (add dependencies)

**Configuration (in config.ts from Story 1.3):**
```typescript
// backend/src/config.ts
export const config = {
  rateLimits: {
    openai: {
      minTime: parseInt(process.env.OPENAI_MIN_TIME || '200'),
      maxConcurrent: parseInt(process.env.OPENAI_MAX_CONCURRENT || '10'),
      reservoir: parseInt(process.env.OPENAI_RESERVOIR || '3000'),
    },
    googleAds: {
      minTime: parseInt(process.env.GOOGLE_ADS_MIN_TIME || '100'),
      maxConcurrent: parseInt(process.env.GOOGLE_ADS_MAX_CONCURRENT || '5'),
      reservoir: parseInt(process.env.GOOGLE_ADS_RESERVOIR || '500'),
    },
  },
};
```

**Testing:**
1. Generate variants for 100 assets (bulk operation)
2. Monitor logs for rate limit warnings
3. Verify no API errors (OpenAI 429 status codes)
4. Verify requests are queued when limits hit
5. Test concurrent requests (5 users hitting API simultaneously)
6. Verify exponential backoff works on simulated failures
7. Measure throughput: 100 assets should complete in ~2-3 minutes

**Rate Limit Monitoring:**
```typescript
// Add to rate-limiter.service.ts
export function getRateLimitStats() {
  return {
    openai: {
      queued: openAILimiter.counts().QUEUED,
      running: openAILimiter.counts().RUNNING,
      done: openAILimiter.counts().DONE,
    },
    googleAds: {
      queued: googleAdsLimiter.counts().QUEUED,
      running: googleAdsLimiter.counts().RUNNING,
      done: googleAdsLimiter.counts().DONE,
    },
  };
}

// Expose via API endpoint for monitoring
app.get('/api/rate-limit-stats', (req, res) => {
  res.json(getRateLimitStats());
});
```

**Why Bottleneck?**
- ✅ Handles both rate limiting AND concurrency control
- ✅ Token bucket algorithm (handles burst traffic)
- ✅ Built-in retry with exponential backoff
- ✅ In-memory (no Redis needed for single instance)
- ✅ Battle-tested (thousands of projects use it)
- ✅ Observable (event handlers for monitoring)
- ✅ Easy to upgrade to distributed limiter (Redis) if needed

**Alternative Considered:**
- `p-queue`: Simpler but no rate limiting, only concurrency
- `express-rate-limit`: Good for Express endpoints, not for external APIs
- Custom solution: More work, less reliable

---

## Dependencies

**Blocks:**
- None

**Blocked By:**
- Epic 2: Google Ads API Integration (Phase 2 must complete first)

**Related:**
- Epic 1: Code Quality & Bug Fixes (Phase 1)
- ADR-001: Improvement-Focused Refactor

---

## Technical Notes

**Architecture Impact:**
- No major architecture changes
- Improves AI prompt quality and reliability
- Reduces cost and improves performance

**Performance Impact:**
- Positive: 10-20% faster response times (shorter prompts)
- Positive: 20-30% cost reduction (fewer tokens)
- Positive: Near-zero parsing failures (structured output)

**Breaking Changes:**
- None (internal prompt changes only)

---

## Testing Strategy

**Unit Tests:**
- Prompt length verification (ensure reduction targets met)
- Character limit enforcement in prompts
- Structured output JSON parsing

**Integration Tests:**
- Full variant generation flow with new prompts
- Structured output end-to-end
- Cost/performance benchmarking

**A/B Testing:**
- Run old prompts vs new prompts side-by-side
- Compare quality (manual review)
- Compare cost and performance metrics
- Choose winner based on data

**Manual Testing:**
- Generate 100 variants, review 20 randomly
- Verify quality maintained or improved
- Check for edge cases (very short/long original headlines)

---

## Performance Benchmarks

**Baseline (Before Optimization):**
| Metric | Current | Target | Improvement |
|--------|---------|--------|-------------|
| Avg tokens per request | 150 | 75-105 | 30-50% ↓ |
| Avg response time | 2-3s | 1.5-2.5s | 10-20% ↓ |
| Success rate | 92% | ≥95% | 3%+ ↑ |
| Char limit failures | 5-8% | <1% | 85%+ ↓ |
| JSON parse failures | ~2% | 0% | 100% ↓ |
| Cost per 100 variants | $X | $0.7-0.8X | 20-30% ↓ |

**Measurement Plan:**
1. Collect baseline metrics before changes
2. Deploy optimized prompts to dev/staging
3. Run 500 variant generation requests
4. Compare metrics with baseline
5. If targets met, deploy to production

---

## Rollout Plan

**Phase 3.1:** Deploy optimized prompts (Story 3.1) to staging
**Phase 3.2:** A/B test for 1 week, compare quality/cost
**Phase 3.3:** Deploy character limit + structured output (Stories 3.2-3.3)
**Phase 3.4:** Monitor production metrics for 1 week

**Rollback Plan:**
- Revert prompts to old version in `prompts.service.ts`
- Remove `response_format` parameter
- Deploy rollback within 5 minutes if issues detected

---

## Success Criteria

**Epic Complete When:**
- ✅ All 4 stories marked "Done"
- ✅ Performance benchmarks met or exceeded
- ✅ A/B test shows equal or better quality
- ✅ Cost reduced by 20-30%
- ✅ Zero JSON parsing failures in production (1 week)
- ✅ Zero rate limit errors in production (1 week)
- ✅ Deployed to production and stable

---

## Cost-Benefit Analysis

**Investment:**
- Dev time: 6.5-9 hours
- Testing time: 2.5-3.5 hours
- Total: ~9-12.5 hours

**Savings (Annual):**
- Assume 10,000 variant requests/month
- Current cost: ~$15/month (10K * 150 tokens * $0.01/1K tokens)
- Optimized cost: ~$10.50/month (10K * 105 tokens * $0.01/1K tokens)
- Savings: $4.50/month = $54/year

**ROI:**
- Payback period: ~1.5 months
- 1-year ROI: 540% ($54 saved / $10 invested)
- Plus: Improved reliability, faster responses, better UX

**Non-Financial Benefits:**
- Faster response times (better UX)
- Higher reliability (fewer failures)
- Easier to maintain (cleaner prompts)

---

## Related Documentation

- **ADR:** `docs/architecture/adr-001-improvement-refactor.md`
- **Technical Findings:** `docs/prd/technical-findings-refactor.md`
- **Architecture:** `docs/architecture/prompt-engineering-strategy.md` (to be created in Phase 4)
- **Coding Standards:** `docs/architecture/coding-standards.md`
