# Technical Findings: Improvement-Focused Refactor

**Document Type:** Technical Analysis for Epic/Story Creation
**Date:** 2025-11-09
**Author:** James (Dev Agent)
**Status:** Ready for PM Epic Planning

---

## Purpose

This document captures all technical issues, bugs, and debt identified during the multi-agent refactor review. The PM will use these findings to create epics and stories for Phase 1 (Code Quality & Cleanup) and Phase 3 (AI Quality Improvements).

---

## 🔴 CRITICAL BUGS

### Bug #1: Suggestion Mapping Returns Different Suggestions Per Asset

**Severity:** CRITICAL
**Impact:** Replacement suggestion engine not working as designed
**Location:** `backend/src/routes/api.ts:272-401`

**Current Behavior (WRONG):**
```typescript
const usedSuggestions = new Set<string>(); // Global tracking

for (let i = 0; i < assetIds.length; i++) {
  const ragCandidates = await getRelevantCandidates(...);

  // Filter out already-used suggestions
  const unusedCandidates = ragCandidates.filter(
    c => !usedSuggestions.has(c.assetText)
  );

  const bestCandidate = unusedCandidates[0]; // Different for each asset!
  usedSuggestions.add(bestCandidate.assetText); // Mark as used
}
```

**Problem:**
- Each selected asset receives a different suggestion
- The `usedSuggestions` Set prevents the same suggestion from being returned multiple times
- This defeats the purpose of suggesting the SAME top performers for all underperformers

**Expected Behavior:**
```typescript
// All assets should get SAME top suggestions
Input: [asset1, asset2, asset3, asset4, asset5]
Output: {
  asset1: [topSuggestion1, topSuggestion2, topSuggestion3],
  asset2: [topSuggestion1, topSuggestion2, topSuggestion3], // SAME
  asset3: [topSuggestion1, topSuggestion2, topSuggestion3],
  asset4: [topSuggestion1, topSuggestion2, topSuggestion3],
  asset5: [topSuggestion1, topSuggestion2, topSuggestion3],
}
```

**Fix Required:**
1. Remove the global `usedSuggestions` Set
2. Get top N candidates ONCE (not per asset)
3. Only de-duplicate against assets already in each specific ad (via ad context)
4. Return the same top suggestions for all assets

**Testing:**
- Select 5 underperforming assets
- Request suggestions
- Verify all 5 assets receive the SAME top suggestion(s)

---

## 🟡 TECHNICAL DEBT

### Issue #1: Global Variant ID Counter (Mutable State)

**Severity:** MEDIUM
**Impact:** Breaks in distributed/serverless environments
**Location:** `backend/src/services/variants.service.ts:12`

**Current Code:**
```typescript
let variantIdCounter = 1000000000; // Mutable global state
```

**Problem:**
- Global mutable state is risky in serverless environments (Lambda, Cloud Functions)
- Multiple concurrent requests could generate conflicting IDs
- Not production-ready for distributed systems

**Fix Required:**
- Replace with UUID generator: `crypto.randomUUID()`
- Or use timestamp-based IDs: `Date.now() + Math.random()`

**Files to Update:**
- `backend/src/services/variants.service.ts:12`
- Update `Variant` interface if needed (string vs number)

---

### Issue #2: Aggregated Assets Cache Never Invalidates

**Severity:** MEDIUM
**Impact:** Stale data if assets change
**Location:** `backend/src/services/suggestions.service.ts:19`

**Current Code:**
```typescript
let aggregatedAssetsCache: AggregatedAsset[] | null = null;

function generateAggregatedAssets(): AggregatedAsset[] {
  if (aggregatedAssetsCache) {
    return aggregatedAssetsCache; // Returns stale data
  }
  // ... compute aggregation
  aggregatedAssetsCache = aggregatedAssets; // Never cleared
  return aggregatedAssetsCache;
}
```

**Problem:**
- Cache is set once and never invalidated
- If underlying assets data changes (e.g., new data loaded), suggestions use stale aggregated data
- No TTL, no manual invalidation mechanism

**Fix Required:**
1. Add TTL (time-to-live) with timestamp tracking
2. Expose `clearAggregatedCache()` function
3. Call cache clear when assets data reloads

**Files to Update:**
- `backend/src/services/suggestions.service.ts:19-144`
- `backend/src/services/assets.service.ts` (add cache clear on reload)

---

### Issue #3: Hardcoded Magic Numbers

**Severity:** LOW
**Impact:** Difficult to tune, lacks flexibility
**Locations:**
- `backend/src/services/suggestions.service.ts:44` - `MIN_SAMPLE_SIZE = 100`
- `backend/src/services/variants.service.ts:49` - `CONCURRENCY_LIMIT = 10`
- `backend/src/routes/api.ts:314` - candidate limit `10`

**Current Code:**
```typescript
// suggestions.service.ts:44
const minSampleSize = parseInt(process.env.MIN_SAMPLE_SIZE || '100', 10);

// variants.service.ts:49
const CONCURRENCY_LIMIT = 10; // Hardcoded

// api.ts:314
const ragCandidates = await getRelevantCandidates(..., 10); // Hardcoded
```

**Problem:**
- Magic numbers scattered across codebase
- Some use env vars, some don't (inconsistent)
- Hard to tune without code changes

**Fix Required:**
1. Create `backend/src/config.ts` with centralized configuration
2. Move all magic numbers to config
3. Support env var overrides

**Suggested Config Structure:**
```typescript
export const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: parseFloat(process.env.OPENAI_TEMP || '0'),
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '150'),
  },
  suggestions: {
    minSampleSize: parseInt(process.env.MIN_SAMPLE_SIZE || '100'),
    candidateLimit: parseInt(process.env.CANDIDATE_LIMIT || '100'),
    filterFirstEnabled: process.env.FILTER_FIRST_ENABLED === 'true',
  },
  variants: {
    concurrencyLimit: parseInt(process.env.VARIANT_CONCURRENCY || '10'),
    count: 3, // Fixed for MVP
  },
};
```

**Files to Create:**
- `backend/src/config.ts` (new file)

**Files to Update:**
- `backend/src/services/suggestions.service.ts`
- `backend/src/services/variants.service.ts`
- `backend/src/routes/api.ts`
- `backend/src/services/openai.service.ts`

---

### Issue #4: Hardcoded Metric Thresholds (Too Restrictive)

**Severity:** MEDIUM
**Impact:** Filters out potentially good suggestions
**Location:** `backend/src/services/suggestions.service.ts:53-62`

**Current Code:**
```typescript
const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
  'CTR': { ctr: 3.0 },           // >= 3% CTR (too restrictive?)
  'ROAS': { roas: 2.0 },         // >= 2x ROAS (too restrictive?)
  'CVR': { cvr: 1.0 },           // >= 1% CVR
  'CPC': { cpc: 2.0 },           // <= $2.00 CPC
  'CPA': { cpa: 50.0 },          // <= $50.00 CPA
  'Impressions': { impressions: 1000 },
  'Clicks': { clicks: Math.max(minSampleSize, 100) },
  'Conversions': { conversions: 10 },
  'Revenue': { revenue: 100.0 },
  'Spend': {},
};
```

**Problem:**
- Hardcoded thresholds are arbitrary and not tuned to real data
- CTR 3% and ROAS 2x may be too restrictive for some industries
- Filters out valid candidates that could be good suggestions
- User preference: "Just want baseline volume check + sort"

**Fix Required:**
1. Remove most metric thresholds
2. Keep ONLY baseline volume threshold (minimum clicks for statistical validity)
3. Sort all qualifying candidates by optimization metric
4. Let data quality drive rankings, not arbitrary cutoffs

**New Threshold Logic:**
```typescript
const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
  'CTR': { clicks: 100 },        // Only volume check
  'ROAS': { clicks: 100 },       // Only volume check
  'CVR': { clicks: 100 },        // Only volume check
  // ... all metrics use same baseline
};
```

**Files to Update:**
- `backend/src/services/suggestions.service.ts:43-69`

---

## 🧹 UNUSED/REDUNDANT COMPONENTS

### Potentially Unused Frontend Components

**Impact:** Code bloat, harder maintenance
**Action Required:** Audit for usage, remove if unused

| Component | File | Likely Status | Audit Method |
|-----------|------|---------------|--------------|
| `ConfigureThresholds` | `frontend/src/components/ConfigureThresholds.tsx` | Possibly v4 leftover | Grep for imports |
| `BulkActionsBar` | `frontend/src/components/BulkActionsBar.tsx` | Redundant with ActionButtons? | Check if imported |
| `EmptyFilterState` | `frontend/src/components/EmptyFilterState.tsx` | Unknown | Check usage |
| `ExpandIcon` | `frontend/src/components/ExpandIcon.tsx` | Single-purpose utility | Could move to ui/ |
| `ResultCount` | `frontend/src/components/ResultCount.tsx` | Unknown | Check usage |
| `FilterChip` | `frontend/src/components/FilterChip.tsx` | Unknown | Check usage |
| `FilterConfigModal` | `frontend/src/components/FilterConfigModal.tsx` | Unknown | Check usage |

**Audit Process:**
1. Search for imports: `grep -r "import.*ConfigureThresholds" frontend/src/`
2. If not found, safe to delete
3. Repeat for each component

**Files to Potentially Delete:**
- Up to 7 component files (pending audit)

---

## 📝 AI PROMPT QUALITY ISSUES

### Issue #1: Verbose Prompts (Wastes Tokens)

**Severity:** LOW
**Impact:** Higher costs, slower response times
**Location:** `backend/src/services/prompts.service.ts:128-153`

**Current State:**
- `THREE_MARGINAL_TWEAKS_PROMPT`: 25 lines (too verbose)
- `VARIANTS_PROMPT`: 23 lines
- `SUGGESTION_PROMPT`: 14 lines
- All prompts have unnecessary repetition and explanations

**Problem:**
- More tokens = slower response + higher cost
- GPT-4 doesn't need verbose instructions
- Can be 30-50% more concise without losing quality

**Fix Required:**
1. Reduce `THREE_MARGINAL_TWEAKS_PROMPT` from 25 lines to ~12 lines
2. Remove redundant examples and explanations
3. Use bullet points instead of full sentences
4. Keep ONLY critical constraints

**Before:**
```
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate 3 DISTINCT marginal-tweak variants that each make SMALL, INCREMENTAL changes:
- CRITICAL: Each variant MUST be different from the original headline
- CRITICAL: Never return the original headline as one of the variants
- Each variant should swap 1-2 different key words for close alternatives
...
```

**After:**
```
Generate 3 marginal-tweak variants for: "${original}"

Rules:
- Swap 1-2 words for alternatives (e.g., "Buy"→"Order", "Shop"→"Browse")
- Keep structure, tone, length (±3 chars)
- Max 30 chars
- Each must differ from original AND each other
- Return JSON array: ["variant 1", "variant 2", "variant 3"]
```

**Files to Update:**
- `backend/src/services/prompts.service.ts` (all prompt functions)

---

### Issue #2: No Character Limit Pre-Enforcement

**Severity:** MEDIUM
**Impact:** Wastes API calls when validation fails
**Location:** `backend/src/services/openai.service.ts:213-218`

**Current Code:**
```typescript
// Validation happens AFTER generation
const tooLong = cleaned.filter((v) => v.length > 30);
if (tooLong.length > 0) {
  throw new Error(
    `${tooLong.length} variant(s) exceed 30 character limit: ${tooLong.join(', ')}`
  );
}
```

**Problem:**
- Character limit is validated AFTER OpenAI API call
- If variants are too long, the entire API call is wasted
- Costs money and wastes time

**Fix Required:**
1. Add character limit enforcement TO THE PROMPT itself
2. Use more explicit instruction: "CRITICAL: Each variant MUST be ≤30 characters. Count carefully."
3. Keep post-validation as safety net, but should rarely trigger

**Prompt Addition:**
```typescript
Generate 3 variants for: "${original}"

CRITICAL CONSTRAINT: Each variant MUST be ≤30 characters (count before generating).
```

**Files to Update:**
- `backend/src/services/prompts.service.ts:128-153` (THREE_MARGINAL_TWEAKS_PROMPT)
- Keep existing validation in `openai.service.ts:213` as fallback

---

### Issue #3: No Structured Output Enforcement

**Severity:** LOW
**Impact:** Parsing failures possible
**Location:** All prompt functions in `prompts.service.ts`

**Current State:**
- Prompts ask for JSON but don't enforce it
- Uses string parsing: `JSON.parse(content)`
- Can fail if GPT returns markdown formatting or explanatory text

**Example Failures:**
```json
// GPT might return:
```json
["variant 1", "variant 2", "variant 3"]
```
// Or:
Here are the variants:
["variant 1", "variant 2", "variant 3"]
```

**Fix Required:**
1. Use OpenAI's `response_format: { type: "json_object" }` parameter
2. Or use function calling for guaranteed structure
3. Add retry logic if parsing fails

**Code Change:**
```typescript
const response = await openai.chat.completions.create({
  model: MODELS.GPT_4O,
  temperature: 0.7,
  max_tokens: 150,
  response_format: { type: "json_object" }, // NEW
  messages: [/* ... */],
});
```

**Files to Update:**
- `backend/src/services/openai.service.ts:492-503` (generateAssetVariants)
- `backend/src/services/openai.service.ts:272-282` (generateVariants)

---

## 🎯 PRIORITY MATRIX

### Phase 1: Code Quality & Cleanup (IMMEDIATE)

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| P0 | Fix suggestion mapping bug | MEDIUM | HIGH |
| P1 | Audit & remove unused components | LOW | MEDIUM |
| P1 | Create config.ts | LOW | MEDIUM |
| P2 | Replace variant ID counter | LOW | LOW |
| P2 | Add cache invalidation | LOW | MEDIUM |
| P2 | Remove hardcoded thresholds | LOW | MEDIUM |

### Phase 3: AI Quality Improvements (AFTER API INTEGRATION)

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| P1 | Optimize prompts (reduce verbosity) | MEDIUM | MEDIUM |
| P2 | Add character limit to prompts | LOW | MEDIUM |
| P2 | Add structured output | LOW | LOW |

---

## 📊 EFFORT ESTIMATES

### Phase 1 Tasks

| Task | Story Points | Dev Time | Testing Time |
|------|--------------|----------|--------------|
| Fix suggestion mapping bug | 3 | 2-3 hours | 1 hour |
| Audit unused components | 2 | 1-2 hours | 30 min |
| Create config.ts | 2 | 1 hour | 30 min |
| Replace variant ID counter | 1 | 30 min | 15 min |
| Add cache invalidation | 2 | 1 hour | 30 min |
| Remove hardcoded thresholds | 2 | 1 hour | 30 min |
| **Total Phase 1** | **12** | **6-8 hours** | **3 hours** |

### Phase 3 Tasks

| Task | Story Points | Dev Time | Testing Time |
|------|--------------|----------|--------------|
| Optimize all prompts | 5 | 3-4 hours | 1-2 hours |
| Add char limit to prompts | 2 | 1 hour | 30 min |
| Add structured output | 3 | 1-2 hours | 1 hour |
| **Total Phase 3** | **10** | **5-7 hours** | **2-3 hours** |

---

## 📋 EPIC STRUCTURE RECOMMENDATIONS

### Epic 1: Code Quality & Bug Fixes

**Description:** Fix critical bugs, remove technical debt, and clean up unused code

**Stories:**
1. **Story 1.1:** Fix suggestion mapping to return same top suggestions for all assets
2. **Story 1.2:** Audit and remove unused frontend components (7 candidates)
3. **Story 1.3:** Create centralized config.ts for all configuration
4. **Story 1.4:** Replace global variant ID counter with UUID generator
5. **Story 1.5:** Add cache invalidation for aggregated assets
6. **Story 1.6:** Remove hardcoded metric thresholds, use volume-only filtering

**Acceptance Criteria:**
- All critical bugs fixed
- No unused components in codebase
- All config values in one place
- No global mutable state
- Cache invalidates properly
- Suggestions use volume + sort (no metric thresholds)

---

### Epic 3: AI Quality Improvements

**Description:** Optimize AI prompts for better quality, lower cost, and faster response

**Stories:**
1. **Story 3.1:** Optimize prompt templates (reduce verbosity by 30-50%)
2. **Story 3.2:** Add character limit enforcement to prompts (pre-generation)
3. **Story 3.3:** Implement structured output with `response_format` parameter

**Acceptance Criteria:**
- Prompts are concise and effective
- Character limit enforced in prompt (not just post-validation)
- JSON parsing never fails (structured output guaranteed)
- Variant generation success rate >95%

---

## 📁 FILES AFFECTED (Reference for Stories)

### Backend Files to Modify

**Phase 1:**
- `backend/src/routes/api.ts` (suggestion mapping bug)
- `backend/src/services/variants.service.ts` (ID counter)
- `backend/src/services/suggestions.service.ts` (cache, thresholds)
- `backend/src/config.ts` (NEW FILE)

**Phase 3:**
- `backend/src/services/prompts.service.ts` (all prompts)
- `backend/src/services/openai.service.ts` (structured output)

### Frontend Files to Audit/Delete

**Phase 1:**
- `frontend/src/components/ConfigureThresholds.tsx`
- `frontend/src/components/BulkActionsBar.tsx`
- `frontend/src/components/EmptyFilterState.tsx`
- `frontend/src/components/ExpandIcon.tsx`
- `frontend/src/components/ResultCount.tsx`
- `frontend/src/components/FilterChip.tsx`
- `frontend/src/components/FilterConfigModal.tsx`

---

## ✅ TESTING REQUIREMENTS

### Critical Bug Testing

**Test Case: Suggestion Mapping**
1. Select 5 underperforming assets
2. Request suggestions with optimization metric (ROAS)
3. Verify all 5 assets receive the SAME top suggestion text
4. Verify suggestions are de-duplicated against each asset's ad context
5. Verify metrics are correctly aggregated

### Technical Debt Testing

**Test Case: Variant ID Generation**
1. Generate variants for 10 assets concurrently
2. Verify all variant IDs are unique (no collisions)
3. Verify IDs are valid UUIDs or timestamp-based

**Test Case: Cache Invalidation**
1. Load assets data
2. Generate suggestions (cache populated)
3. Reload assets data with changes
4. Generate suggestions again
5. Verify new data is reflected (not stale cached data)

**Test Case: Configuration**
1. Set env vars for all config values
2. Start server
3. Verify config values are loaded correctly
4. Override with different env vars
5. Verify overrides work

### AI Quality Testing

**Test Case: Prompt Optimization**
1. Generate 100 variants with new prompts
2. Verify success rate >95%
3. Verify average response time <3s per asset
4. Compare costs with old prompts (should be lower)

**Test Case: Character Limit**
1. Generate 100 variants
2. Verify 0% exceed 30 characters
3. Verify no post-validation failures

**Test Case: Structured Output**
1. Generate 100 variants
2. Verify 0% JSON parsing errors
3. Verify all responses are valid JSON arrays

---

## 🔗 RELATED DOCUMENTATION

- **ADR:** `docs/architecture/adr-001-improvement-refactor.md`
- **Archive:** `docs/archive/2025-11-09-pre-refactor/`
- **Tech Stack:** `docs/architecture/tech-stack.md`
- **Coding Standards:** `docs/architecture/coding-standards.md`

---

**END OF TECHNICAL FINDINGS DOCUMENT**

This document is now ready for PM to create epics and stories.
