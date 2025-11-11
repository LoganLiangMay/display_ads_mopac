# Epic 3: AI Quality & Production Readiness

**Epic ID:** Epic 3
**Status:** Not Started
**Priority:** P1 - HIGH
**Created:** 2025-11-10 (Combined from previous Epic 3 + Epic 4)
**Updated:** 2025-11-10 (Added Story 3.7: OpenRouter Migration, standardized naming)
**Target Phase:** Phase 3 (AI Quality + Testing Infrastructure + OpenRouter)
**Story Points:** 20-21 (3.5: 5-6, 3.7: 3, 3.1: 5, 3.2: 2, 3.3: 3, 3.4: 2, 3.6: 1)
**Estimated Effort:** 12.5-18 hours dev + 5.5-7.5 hours testing
**Prerequisites:** Epic 2 (Google Ads Integration via Dispatcher) must be complete

---

## Epic Summary

Optimize AI prompt engineering for better quality, lower cost, and faster response times, migrate to OpenRouter unified API gateway, AND establish automated testing framework for production readiness. This epic combines AI optimization (prompts, rate limiting, structured output) with OpenRouter migration and testing infrastructure (Vitest, Jest) to ensure the application is production-ready and aligned with ASH integration architecture.

**Combined Value:** Improve AI quality while building safety net (tests) to catch regressions during optimization, and consolidate all AI calls through OpenRouter for centralized management.

---

## Business Value

**Problem Statement:**
Current AI prompts are verbose (waste tokens/cost), don't enforce character limits before generation (waste API calls), lack structured output (risk parsing failures), AND we have no automated tests (YOLO mode) which risks regressions and slows development.

**Impact:**
- **Cost Impact:** Verbose prompts waste 30-50% more tokens than necessary
- **Performance Impact:** Slower OpenAI responses due to longer prompts
- **Quality Impact:** Character limit validated AFTER generation (wasted calls)
- **Reliability Impact:** No tests to catch regressions during optimization
- **Velocity Impact:** Manual testing slows development cycle

**Success Metrics:**
- ✅ All AI calls migrated to OpenRouter (100% consolidation)
- ✅ Prompts reduced by 30-50% in length (lower cost, faster response)
- ✅ Character limit enforced in prompt (0% post-validation failures)
- ✅ JSON parsing never fails (100% structured output)
- ✅ Variant generation success rate >95%
- ✅ Average response time <3s per asset
- ✅ Cost per variant generation reduced by 20-30%
- ✅ No rate limit errors from OpenRouter or Google Ads APIs
- ✅ Unit test framework established (Vitest + Jest)
- ✅ Critical paths covered by tests (>50% coverage on services)
- ✅ Tests run successfully with `npm test`
- ✅ Integration documentation complete

---

## Architecture Evolution

### **Current State (End of Epic 2):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)     (read + write via batch jobs)
                      ↓
                 OpenAI API (direct)
                 - Embeddings
                 - Completions

- No automated tests (YOLO mode)
- Verbose AI prompts (high cost)
- No rate limiting
- Direct OpenAI integration
```

### **Target State (End of Epic 3):**
```
React Frontend (with tests) → Express Backend (with tests) → Dispatcher
  (localhost)                   (localhost)                     ↓
                                     ↓                    Google Ads API
                               OpenRouter Gateway
                                     ↓
                               OpenAI Models
                               - text-embedding-3-small
                               - gpt-4o-mini

Test Coverage:
- Frontend: Vitest + React Testing Library (>50% coverage)
- Backend: Jest + ts-jest (>50% coverage)
- Tests for critical paths: suggestions, variants, filters

AI Improvements:
- ✅ Consolidated through OpenRouter (unified gateway)
- Optimized prompts (30-50% shorter)
- Structured output (100% JSON success rate)
- Rate limiting (no API errors)
- Character limit pre-enforcement
```

---

## User Stories

### Execution Order

**CRITICAL:** Stories must be executed in this specific order:

| Order | Story | Why This Order | Story Points | Effort |
|-------|-------|----------------|--------------|--------|
| **1st** | Story 3.5: Implement Unit Test Framework | Foundation - establish testing before making changes | 5-6 | 4-6h dev + 2h tests |
| **2nd** | Story 3.7: Migrate to OpenRouter | Switch to unified API before optimizations | 3 | 2-3h dev + 1h test |
| **3rd** | Story 3.1: Optimize Prompt Templates | AI optimization with test safety net | 5 | 3-4h dev + 1-2h test |
| **4th** | Story 3.2: Add Character Limit Pre-Enforcement | Minor improvement, easy to test | 2 | 1h dev + 30min test |
| **5th** | Story 3.3: Implement Structured Output | JSON reliability improvement | 3 | 1-2h dev + 1h test |
| **6th** | Story 3.4: Add Rate Limiting for External APIs | Infrastructure for scale | 2 | 1.5-2h dev + 30min test |
| **7th** | Story 3.6: Add Integration Documentation | Document everything for handoff | 1 | 1h |

**Rationale for Order:**
1. **Tests first** - Safety net before making any AI changes
2. **OpenRouter migration** - Switch to final platform before optimization work
3. **Prompt optimization** - Biggest cost/performance impact
4. **Character limits** - Quick win, reduces wasted API calls
5. **Structured output** - Reliability improvement
6. **Rate limiting** - Prepare for scale
7. **Documentation** - Final handoff prep

---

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
- [ ] And tests validate prompt changes don't break functionality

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
1. Run existing tests to establish baseline (from Story 3.5)
2. Update prompts with optimized versions
3. Run tests again - verify success rate ≥95% (same or better than old prompts)
4. Measure average response time (should be 10-20% faster)
5. Compare token usage (should be 30-50% lower)
6. Manual review of 20 sample variants for quality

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
- [ ] And tests validate character limit enforcement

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
- [ ] And tests validate JSON structure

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
- [ ] And tests validate rate limiting behavior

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

**Files to Create:**
- `backend/src/services/rate-limiter.service.ts`

**Files to Update:**
- `backend/src/services/openai.service.ts` (wrap all API calls)
- `backend/package.json` (add dependencies)

**Testing:**
1. Generate variants for 100 assets (bulk operation)
2. Monitor logs for rate limit warnings
3. Verify no API errors (OpenAI 429 status codes)
4. Verify requests are queued when limits hit
5. Test concurrent requests (5 users hitting API simultaneously)
6. Verify exponential backoff works on simulated failures
7. Measure throughput: 100 assets should complete in ~2-3 minutes

---

### Story 3.5: Implement Unit Test Framework

**Priority:** P0 - CRITICAL
**Story Points:** 5-6
**Effort:** 4-6 hours dev + 2 hours writing initial tests

**As a** developer
**I want** an automated unit test framework for frontend and backend
**So that** I can catch regressions early, ship with confidence, and improve code quality

**Acceptance Criteria:**
- [ ] When I set up Vitest for frontend
- [ ] Then I can run `npm test` in frontend/ and see test results
- [ ] And I have test coverage for critical React components
- [ ] And I have test coverage for custom hooks
- [ ] When I set up Jest for backend
- [ ] Then I can run `npm test` in backend/ and see test results
- [ ] And I have test coverage for API routes
- [ ] And I have test coverage for service layer functions
- [ ] When tests are written
- [ ] Then all critical paths are covered (suggestions, variants, filters, aggregation)
- [ ] And test coverage report is generated (>50% coverage)

**Technical Implementation:**

**Frontend Testing (Vitest + React Testing Library):**

```bash
cd frontend
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**Create `frontend/vitest.config.ts`:**
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
});
```

**Backend Testing (Jest):**

```bash
cd backend
npm install -D jest @types/jest ts-jest @jest/globals
```

**Create `backend/jest.config.js`:**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/test/**',
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50,
    },
  },
};
```

**Critical Test Coverage (Minimum for Story Completion):**

**Frontend Tests (Vitest):**
- [ ] `useAssets.test.ts` - Test asset fetching, filtering, pagination hooks
- [ ] `useSuggestions.test.ts` - Test suggestion generation flow
- [ ] `useVariants.test.ts` - Test variant generation flow
- [ ] `BalanceSheetTable.test.tsx` - Test table rendering, sorting, selection
- [ ] `FilterBar.test.tsx` - Test filter interactions
- [ ] `ReplacementActionPanel.test.tsx` - Test suggestion display and actions
- [ ] `api.test.ts` - Test API wrapper functions

**Backend Tests (Jest):**
- [ ] `suggestions.service.test.ts` - Test aggregation, filtering, ranking logic
- [ ] `variants.service.test.ts` - Test variant generation with OpenAI mocks
- [ ] `deduplicate.service.test.ts` - Test de-duplication logic
- [ ] `api.test.ts` - Test API route handlers (suggestions endpoint, variants endpoint)
- [ ] `filters.test.ts` - Test filter utility functions
- [ ] `pagination.test.ts` - Test pagination utility functions

**Technical Debt from Story 1.1 (Fix Suggestion Mapping Bug):**

Story 1.1 was completed with comprehensive manual testing per MVP/YOLO strategy, but created technical debt that should be addressed in this story:

- [ ] **P1**: Integration test for POST /api/suggestions with multiple assets
  - **Context**: Story 1.1 fixed critical bug where suggestions weren't being reused across assets
  - **Test Coverage**: Same-suggestion distribution logic (api.ts:296-356)
  - **Why**: Prevents regression of P0 bug fix that enabled core product value

- [ ] **P1**: Automated test for per-ad de-duplication logic
  - **Context**: De-duplication uses assetText comparison against ad context
  - **Test Coverage**: Per-ad filtering logic (api.ts:345-356)
  - **Why**: Validates critical business logic that ensures suggestions aren't already in ad

- [ ] **P2**: Unit test for assetText vs assetTextId edge case
  - **Context**: Story 1.1 discovered and fixed bug where assetTextId was broken
  - **Test Coverage**: assetText-based matching logic
  - **Why**: Documents important data model quirk and prevents regression

- [ ] **P2**: Performance benchmark test (RAG pipeline latency)
  - **Context**: Story 1.1 achieved 5x performance improvement (15s → 3s for 5 assets)
  - **Test Coverage**: RAG pipeline call optimization (api.ts:296)
  - **Target**: < 5s latency for 5 assets

**Test Organization:**

```
frontend/
├── src/
│   ├── test/
│   │   ├── setup.ts           # Test setup and global mocks
│   │   └── mocks/
│   │       ├── mockAssets.ts  # Mock asset data
│   │       └── mockApi.ts     # Mock API responses
│   ├── components/
│   │   ├── balance-sheet/
│   │   │   ├── BalanceSheetTable.tsx
│   │   │   └── BalanceSheetTable.test.tsx
│   ├── hooks/
│   │   ├── useAssets.ts
│   │   └── useAssets.test.ts
│   └── lib/
│       ├── api.ts
│       └── api.test.ts

backend/
├── src/
│   ├── __tests__/
│   │   ├── routes/
│   │   │   └── api.test.ts
│   │   └── services/
│   │       ├── suggestions.service.test.ts
│   │       └── variants.service.test.ts
│   └── test/
│       ├── setup.ts
│       └── mocks/
│           └── mockData.ts
```

**NPM Scripts to Add:**

**`frontend/package.json`:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:run": "vitest run"
  }
}
```

**`backend/package.json`:**
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --ci --coverage"
  }
}
```

**Files to Create:**
- `frontend/vitest.config.ts`
- `frontend/src/test/setup.ts`
- `frontend/src/test/mocks/mockAssets.ts`
- `frontend/src/test/mocks/mockApi.ts`
- `backend/jest.config.js`
- `backend/src/test/setup.ts`
- `backend/src/test/mocks/mockData.ts`
- All test files listed above (minimum 13 test files)

**Files to Update:**
- `frontend/package.json` (add test scripts and dependencies)
- `backend/package.json` (add test scripts and dependencies)
- `docs/architecture/testing-strategy.md` (update from YOLO to documented framework)

**Example Test (Backend Service):**

```typescript
// backend/src/__tests__/services/suggestions.service.test.ts
import { describe, it, expect, beforeEach } from '@jest/globals';
import { getSuggestions, aggregateAssets } from '../../services/suggestions.service';
import { mockAssets } from '../../test/mocks/mockData';

describe('suggestions.service', () => {
  describe('aggregateAssets', () => {
    it('should aggregate assets by text', () => {
      const result = aggregateAssets(mockAssets);

      expect(result).toHaveLength(500); // 2000 assets → 500 unique texts
      expect(result[0]).toHaveProperty('assetText');
      expect(result[0]).toHaveProperty('totalImpressions');
      expect(result[0]).toHaveProperty('totalClicks');
    });

    it('should calculate correct aggregated metrics', () => {
      const result = aggregateAssets(mockAssets);
      const firstAsset = result[0];

      expect(firstAsset.avgCtr).toBeGreaterThan(0);
      expect(firstAsset.totalRoas).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getSuggestions', () => {
    it('should return top suggestions sorted by metric', () => {
      const result = getSuggestions(mockAssets, 'ROAS', 5);

      expect(result).toHaveLength(5);
      expect(result[0].totalRoas).toBeGreaterThanOrEqual(result[1].totalRoas);
    });

    it('should filter by minimum clicks threshold', () => {
      const result = getSuggestions(mockAssets, 'ROAS', 10);

      result.forEach(suggestion => {
        expect(suggestion.totalClicks).toBeGreaterThanOrEqual(100);
      });
    });
  });
});
```

**Testing:**
1. Run `npm test` in frontend/ - verify Vitest runs and tests pass
2. Run `npm test` in backend/ - verify Jest runs and tests pass
3. Run `npm run test:coverage` in both - verify coverage reports generated
4. Verify critical paths are covered (check coverage report - >50% target)
5. Add a bug to suggestions logic, verify tests catch it

**Success Definition:**
- ✅ All test frameworks installed and configured
- ✅ Minimum 13 test files created
- ✅ Critical paths covered (suggestions, variants, filters)
- ✅ Tests pass with >50% coverage
- ✅ Test scripts work in both frontend and backend
- ✅ Documentation updated (testing-strategy.md)

---

### Story 3.7: Migrate to OpenRouter

**Priority:** P0 - CRITICAL
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** developer
**I want** to migrate AI calls from OpenAI direct to OpenRouter unified API
**So that** we consolidate AI calls through a single gateway, reduce vendor lock-in, and align with ASH integration architecture

**Acceptance Criteria:**
- [ ] When making embedding requests
- [ ] Then requests go through OpenRouter API gateway
- [ ] And OpenAI embeddings are accessed via OpenRouter
- [ ] When generating completions (variants, suggestions)
- [ ] Then requests go through OpenRouter API gateway
- [ ] And responses are identical to direct OpenAI calls
- [ ] When tests run
- [ ] Then all AI tests pass with OpenRouter
- [ ] And no regressions in quality or latency

**Technical Changes:**

**1. Update API Configuration:**

```typescript
// backend/src/services/openai.service.ts
import OpenAI from 'openai';

// Before
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// After
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.OPENROUTER_REFERER || 'https://copy-refresh.app',
    'X-Title': 'Copy Refresh - Asset Optimization'
  }
});
```

**2. Update Model Names (OpenRouter Prefix):**

```typescript
// backend/src/services/openai.service.ts
// Completions - Before
model: 'gpt-4o-mini'

// Completions - After
model: 'openai/gpt-4o-mini'

// backend/src/services/embedding.service.ts
// Embeddings - Before
model: 'text-embedding-3-small'

// Embeddings - After
model: 'openai/text-embedding-3-small'
```

**3. Update Environment Variables:**

```bash
# .env - Remove
OPENAI_API_KEY=sk-...

# .env - Add (for local development)
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_REFERER=https://copy-refresh.app  # Optional - for OpenRouter dashboard stats

# .env - For AWS deployment (Lambda, ECS)
# Use AWS Secrets Manager path (see env.allServicesAWS.env.md)
# Path: /sam/dev/openrouter/api-key
# Access via AWS SDK in production
```

**4. Update Config File:**

```typescript
// backend/src/config.ts
export const config = {
  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY || '',
    referer: process.env.OPENROUTER_REFERER || 'https://copy-refresh.app'
  },
  // Remove openai section
};
```

**Files to Update:**
- `backend/src/services/openai.service.ts` - Update client init + model names
- `backend/src/services/embedding.service.ts` - Update client init + model name
- `backend/src/config.ts` - Replace openai config with openrouter config
- `backend/.env` - Replace OPENAI_API_KEY with OPENROUTER_API_KEY (local dev only)
- `backend/.env.example` - Update example with OpenRouter key
- `docs/integration-guide.md` - Update environment variables documentation

**AWS Secrets Manager Integration (for production):**
- Reference: `env.allServicesAWS.env.md` for Secrets Manager path: `/sam/dev/openrouter/api-key`
- Lambda functions will retrieve API key from Secrets Manager at runtime
- No hardcoded keys in environment variables for production deployments

**Testing:**

**1. Embedding API Test:**
```typescript
// Test that embeddings still return 1536-dim vectors
const embedding = await generateEmbedding("Test headline");
expect(embedding).toHaveLength(1536);
expect(typeof embedding[0]).toBe('number');
```

**2. Completion API Test:**
```typescript
// Test that completions work and return valid JSON
const variants = await generateVariants("Buy Now");
expect(variants).toHaveLength(3);
expect(variants[0]).toBeTruthy();
expect(variants[0].length).toBeLessThanOrEqual(30);
```

**3. Integration Test:**
- Generate suggestions for 5 assets
- Verify RAG pipeline works end-to-end (embedding → Pinecone → ranking)
- Verify response time <5s (same as OpenAI direct)
- Verify suggestion quality is identical

**4. Cost Comparison:**
- Run 100 variant requests through OpenRouter
- Compare costs: OpenAI direct vs OpenRouter
- Log usage data for 1 week to validate pricing

**Rollback Plan:**
```typescript
// If issues, revert to OpenAI direct:
// 1. Change baseURL back to default (remove line)
// 2. Change OPENROUTER_API_KEY → OPENAI_API_KEY in .env
// 3. Remove 'openai/' prefix from model names
// 4. Deploy rollback (< 5 minutes)
```

**Known Considerations:**
- OpenRouter adds ~50-100ms latency (routing overhead)
- OpenRouter pricing may differ slightly from OpenAI direct
- OpenRouter provides unified dashboard for all AI usage
- Maintains OpenAI SDK compatibility (no code changes needed besides config)

**Success Metrics:**
- ✅ All embedding requests route through OpenRouter
- ✅ All completion requests route through OpenRouter
- ✅ All existing tests pass with OpenRouter
- ✅ Response latency within 10% of OpenAI direct (<5.5s for 10 assets)
- ✅ Suggestion quality unchanged (manual review of 20 samples)
- ✅ Environment variables updated in .env and .env.example

**Integration Alignment:**
This story implements Section 5 of `docs/architecture/integration-summary-plan.md` - "OpenRouter Migration: Consolidate AI Calls"

---

### Story 3.6: Add Integration Documentation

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

**Content Outline:**
```markdown
# Copy Refresh Integration Guide

## Integration Options

### Option 1: Direct Frontend/Backend Integration
[Document existing approach - frontend components into ReactVT, backend routes into Express]

### Option 2: Lambda Service Architecture (Epic 4)
[Document future Lambda deployment approach]

## Frontend Components
[List exportable components, props, usage examples]

## Backend API Endpoints
[Document all endpoints with request/response formats]

## Environment Variables
[List all required env vars with descriptions]

## Troubleshooting
[Common issues and solutions]
```

---

## Dependencies

**Blocks:**
- Epic 4: Lambda Deployment (can't deploy without tests and optimization)

**Blocked By:**
- Epic 2 (Google Ads Integration via Dispatcher) - must complete first

**Related:**
- Epic 1: Code Quality & Bug Fixes (Phase 1)
- Epic 5: Redis Caching Infrastructure (Phase 2)
- ADR-001: Improvement-Focused Refactor

---

## Technical Notes

**Architecture Impact:**
- No major architecture changes
- Improves AI prompt quality and reliability
- Reduces cost and improves performance
- Establishes testing safety net

**Performance Impact:**
- Positive: 10-20% faster response times (shorter prompts)
- Positive: 20-30% cost reduction (fewer tokens)
- Positive: Near-zero parsing failures (structured output)
- Neutral: Test suite adds ~30s to development cycle

**Breaking Changes:**
- None (internal prompt changes only)

---

## Testing Strategy

**Unit Tests:**
- Prompt length verification (ensure reduction targets met)
- Character limit enforcement in prompts
- Structured output JSON parsing
- Rate limiting behavior
- All service layer functions

**Integration Tests:**
- Full variant generation flow with new prompts
- Structured output end-to-end
- Cost/performance benchmarking
- Suggestion generation with multiple assets (Story 1.1 technical debt)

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
| Test coverage | 0% | >50% | NEW |

---

## Rollout Plan

**Phase 3.1:** Deploy test framework (Story 3.5) to establish baseline
**Phase 3.2:** Deploy optimized prompts (Story 3.1) to staging, A/B test for 1 week
**Phase 3.3:** Deploy character limit + structured output (Stories 3.2-3.3)
**Phase 3.4:** Deploy rate limiting (Story 3.4)
**Phase 3.5:** Create integration documentation (Story 3.6)
**Phase 3.6:** Monitor production metrics for 1 week

**Rollback Plan:**
- Revert prompts to old version in `prompts.service.ts`
- Remove `response_format` parameter
- Deploy rollback within 5 minutes if issues detected
- Tests should catch issues before production

---

## Success Criteria

**Epic 3 Complete When:**
- ✅ All 6 stories marked "Done"
- ✅ Test framework established (Vitest + Jest)
- ✅ Critical paths covered by tests (>50% coverage)
- ✅ Performance benchmarks met or exceeded
- ✅ A/B test shows equal or better quality
- ✅ Cost reduced by 20-30%
- ✅ Zero JSON parsing failures in production (1 week)
- ✅ Zero rate limit errors in production (1 week)
- ✅ Integration documentation complete
- ✅ Deployed to production and stable

---

## Cost-Benefit Analysis

**Investment:**
- Dev time: 10.5-15 hours
- Testing time: 4.5-6.5 hours
- Total: ~15-21.5 hours

**Savings (Annual):**
- Assume 10,000 variant requests/month
- Current cost: ~$15/month (10K × 150 tokens × $0.01/1K tokens)
- Optimized cost: ~$10.50/month (10K × 105 tokens × $0.01/1K tokens)
- Savings: $4.50/month = $54/year

**ROI:**
- Payback period: ~1.5 months
- 1-year ROI: 540% ($54 saved / $10 invested)
- Plus: Improved reliability, faster responses, better UX, test safety net

**Non-Financial Benefits:**
- Faster response times (better UX)
- Higher reliability (fewer failures)
- Test coverage (catch regressions early)
- Easier to maintain (cleaner prompts)
- Confidence to ship (automated tests)

---

## Out of Scope (Phase 3)

**NOT doing in this phase:**
- ❌ Lambda deployment (Epic 4)
- ❌ Cloud deployment (staying on localhost)
- ❌ Cognito authentication (still using hardcoded customer ID)
- ❌ Multi-tenant support (single customer for now)
- ❌ CI/CD pipelines (manual test running for MVP)
- ❌ Monitoring/alerting (basic logging only)
- ❌ E2E tests with Playwright (unit/integration tests sufficient)
- ❌ Alternative AI models beyond OpenAI (using OpenRouter but only for OpenAI models)

**DOING in this phase:**
- ✅ Migrate to OpenRouter gateway (for centralized AI management)
- ✅ Continue using OpenAI models (via OpenRouter, not direct)

---

## Next Steps (After Phase 3)

1. **Epic 4: Lambda Deployment** - Deploy as Lambda service behind API Gateway
2. **Cloud Deployment** (if needed): Deploy to AWS/Vercel
3. **Add CI/CD:** Automated test runs on commits
4. **Add Monitoring:** Sentry for error tracking
5. **Add Authentication:** Cognito or Auth0 for multi-user
6. **Expand Test Coverage:** Aim for >75% coverage

---

## Related Documentation

- **Epic 2:** Google Ads Integration via Dispatcher
- **ADR-001:** Improvement-Focused Refactor
- **ADR-003:** Lambda Service Boundary
- **Vitest Docs:** https://vitest.dev/
- **Jest Docs:** https://jestjs.io/
- **React Testing Library:** https://testing-library.com/react

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-10 | 1.1 | Added Story 3.7: Migrate to OpenRouter (unified API gateway) | Bob (Scrum Master) |
| 2025-11-10 | 1.0 | Combined Epic 3 (AI Quality) + Epic 4 (Testing) | Winston (Architect) |

---

**END OF EPIC 3 - AI QUALITY & PRODUCTION READINESS**
